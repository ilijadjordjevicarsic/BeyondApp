// Helpers for running/finished processes: time formatting, time split and efficiency.

const dvaMesta = (n) => String(n).padStart(2, "0");

// Time of day as "hh:mm:ss"
export const vremeHMS = (d = new Date()) =>
  `${dvaMesta(d.getHours())}:${dvaMesta(d.getMinutes())}:${dvaMesta(d.getSeconds())}`;

// Duration in seconds as "hh:mm:ss"
export const formatTrajanje = (sekunde) => {
  const s = Math.max(0, Math.floor(sekunde || 0));
  return `${dvaMesta(Math.floor(s / 3600))}:${dvaMesta(
    Math.floor((s % 3600) / 60),
  )}:${dvaMesta(s % 60)}`;
};

// Start of something in ms. Older entries only stored "hh:mm" / "hh:mm:ss" of today.
export const pocetakUMs = (stavka) => {
  if (stavka?.pocetakMs) return stavka.pocetakMs;
  const d = new Date();
  if (stavka?.pocetakSat !== undefined) {
    d.setHours(Number(stavka.pocetakSat) || 0, Number(stavka.pocetakMinut) || 0, 0, 0);
  } else {
    const [h, m, s] = String(stavka?.pocetak ?? "0:0:0").split(":").map(Number);
    d.setHours(h || 0, m || 0, s || 0, 0);
  }
  return d.getTime();
};

/**
 * Turns a running task (one or more processes started together) into a
 * finished record.
 *
 * The real work time is split between the processes, so adding them up never
 * counts the same time twice:
 *  - if every process has a normativ: proportionally to its expected time
 *  - otherwise: evenly
 *
 * Efficiency (%) = expected time by normativ / time spent on it.
 * normativ is units per hour in the process's unit (kom or kg); the quantity
 * is entered in pieces, kg = pieces * kgPoKomadu. No normativ (0) -> null.
 */
// dodatno: extra fields from the stop popup, e.g. { prostor: "Magacin" }
export function napraviZavrsenTask(task, kolicina, kraj = new Date(), dodatno = {}) {
  // Net work time: pauses taken during the task don't count
  const trajanjeSekundi = Math.max(
    0,
    Math.round(netoMs(task, kraj.getTime()) / 1000),
  );
  const pauzaSekundi = Math.max(
    0,
    Math.round(
      (kraj.getTime() - pocetakUMs(task) - netoMs(task, kraj.getTime())) /
        1000,
    ),
  );
  // Quantity as entered: in pieces ("kom", whole numbers) or in kg (decimals)
  const jedinica = dodatno.jedinica === "kg" ? "kg" : "kom";
  const uneto = Math.max(0, Number(kolicina) || 0);
  const kgPoKomadu = Number(task.kgPoKomadu) || 0;
  // Pieces: always a whole number (the Windows app reads `kolicina` as int).
  // From kg it is converted with the product's kg per piece.
  const kol =
    jedinica === "kom"
      ? Math.floor(uneto)
      : kgPoKomadu > 0
        ? Math.round(uneto / kgPoKomadu)
        : Math.round(uneto);
  // The same amount in kg (null when it can't be converted)
  const kolicinaKg =
    jedinica === "kg"
      ? uneto
      : kgPoKomadu > 0
        ? Math.round(uneto * kgPoKomadu * 1000) / 1000
        : null;
  // The same amount in pieces, unrounded (for efficiency), null if unknown
  const komadaTacno =
    jedinica === "kom" ? uneto : kgPoKomadu > 0 ? uneto / kgPoKomadu : null;
  const procesi = task.procesi?.length
    ? task.procesi
    : [
        {
          id: String(task.taskId),
          ime: task.taskIme,
          normativ: 0,
          mernaJedinica: "kom",
        },
      ];

  // Amount in the process's own unit (normativ is per hour in that unit)
  const kolicinaZa = (p) => (p.mernaJedinica === "kg" ? kolicinaKg : komadaTacno);
  // Expected seconds by normativ; null when there is no normativ or the
  // amount can't be converted to the process's unit
  const ocekivano = procesi.map((p) =>
    p.normativ > 0 && kolicinaZa(p) !== null
      ? (kolicinaZa(p) / p.normativ) * 3600
      : null,
  );
  const ukupnoOcekivano = ocekivano.reduce((a, x) => a + (x || 0), 0);
  const proporcionalno = ocekivano.every((x) => x > 0);

  let raspodeljeno = 0;
  const rezultat = procesi.map((p, i) => {
    const poslednji = i === procesi.length - 1;
    // The last process gets the remainder, so the shares add up exactly
    const udeo = poslednji
      ? Math.max(0, trajanjeSekundi - raspodeljeno)
      : Math.round(
          proporcionalno
            ? (trajanjeSekundi * ocekivano[i]) / ukupnoOcekivano
            : trajanjeSekundi / procesi.length,
        );
    raspodeljeno += udeo;
    const efikasnost =
      ocekivano[i] !== null && udeo > 0
        ? Math.round((ocekivano[i] / udeo) * 100)
        : null;
    return { ...p, udeoSekundi: udeo, efikasnost };
  });

  return {
    grupaId: task.grupaId ?? `${task.radnikId}-${pocetakUMs(task)}`,
    radnikId: task.radnikId,
    radnikIme: task.radnikIme,
    sirovinaIme: task.sirovinaIme,
    pocetak: task.pocetakTaska,
    kraj: vremeHMS(kraj),
    trajanjeSekundi,
    pauzaSekundi,
    kolicina: kol, // whole pieces
    kolicinaUneta: uneto, // as entered (can be decimal when in kg)
    jedinica, // "kg" | "kom"
    kolicinaKg, // in kg, or null
    nacinUnosa: task.nacinUnosa || "kolicina",
    ...(dodatno.prostor ? { prostor: dodatno.prostor } : {}),
    // Package task: { id, primalac, stavke } (what this worker put in)
    ...(dodatno.paket ? { paket: dodatno.paket } : {}),
    // Running stretches (for the shift overview), when they were tracked
    ...(Array.isArray(task.intervali)
      ? { intervali: intervaliDo(task, kraj.getTime()) }
      : {}),
    procesi: rezultat,
  };
}

// --- Running stretches (for counting overlapping processes only once) ---
// A task keeps the stretches of time it really ran: intervali = finished
// [od, do] pairs (ms), aktivnoOdMs = start of the stretch running now (null
// while stopped: paused by hand or the worker's break). Two processes can run
// at the same time (Nastavi held for 2s); each keeps its full time, but the
// shift overview counts time when at least one ran only once.
// Tasks started before this existed have no `intervali` (old counting).

// Stops the running stretch (pause, worker's break)
export const zaustaviInterval = (t, ms) =>
  Array.isArray(t.intervali) && t.aktivnoOdMs
    ? { ...t, intervali: [...t.intervali, [t.aktivnoOdMs, ms]], aktivnoOdMs: null }
    : t;

// Starts a new running stretch (continue)
export const pokreniInterval = (t, ms) =>
  Array.isArray(t.intervali) && !t.aktivnoOdMs ? { ...t, aktivnoOdMs: ms } : t;

// All stretches up to sadaMs (the one running now ends at sadaMs)
const intervaliDo = (t, sadaMs) => [
  ...(t.intervali || []),
  ...(t.aktivnoOdMs ? [[t.aktivnoOdMs, sadaMs]] : []),
];

// Total length in ms, time covered by several stretches counted once
export const ukupnoBezPreklapanja = (intervali) => {
  const redom = intervali
    .filter(([od, d]) => d > od)
    .sort((a, b) => a[0] - b[0]);
  let ukupno = 0;
  let od = null;
  let doMs = null;
  redom.forEach(([a, b]) => {
    if (od === null || a > doMs) {
      if (od !== null) ukupno += doMs - od;
      od = a;
      doMs = b;
    } else if (b > doMs) doMs = b;
  });
  if (od !== null) ukupno += doMs - od;
  return ukupno;
};

// Net running time of a task in ms: time since start minus the pauses taken
// during it (pauzeMs = finished pauses, pauzaOdMs = pause in progress)
export function netoMs(task, sadaMs = Date.now()) {
  const ukupno = sadaMs - pocetakUMs(task);
  const pauze =
    (task.pauzeMs || 0) + (task.pauzaOdMs ? sadaMs - task.pauzaOdMs : 0);
  return Math.max(0, ukupno - pauze);
}

/**
 * Overview of a worker's shift up to `sadaMs` (for the report and the shift
 * record). Processes and pauses never overlap (a task's timer stops during a
 * pause), so: ukupno = naProcesima + naPauzi + van.
 *  - ukupno: shift length so far
 *  - naProcesima: finished tasks + the running one (net)
 *  - pauze: [{ od, do, trajanjeSekundi, uToku }], naPauzi: their total
 *  - van: time outside of processes and pauses
 */
export function pregledSmene(radnik, zavrseni, uToku, sadaMs = Date.now()) {
  const ukupno = Math.max(0, Math.round((sadaMs - pocetakUMs(radnik)) / 1000));

  const pauze = (radnik.pauze || []).map((p) => ({ ...p, uToku: false }));
  if (radnik.pauza)
    pauze.push({
      odMs: radnik.pauza.odMs,
      doMs: sadaMs,
      od: radnik.pauza.od,
      do: vremeHMS(new Date(sadaMs)),
      uToku: true,
    });
  const pauzeSaTrajanjem = pauze.map((p) => ({
    ...p,
    trajanjeSekundi: Math.max(0, Math.round((p.doMs - p.odMs) / 1000)),
  }));
  const naPauzi = pauzeSaTrajanjem.reduce((a, p) => a + p.trajanjeSekundi, 0);

  // uToku: the worker's unfinished tasks (one task, or a list: the running
  // ones and the paused ones). Paused time isn't counted.
  const nezavrseni = (Array.isArray(uToku) ? uToku : [uToku]).filter(Boolean);
  // Tasks with tracked stretches: time when at least one ran, counted once
  // (two processes running at the same time don't count double)
  const saIntervalima = [...zavrseni, ...nezavrseni].filter((t) =>
    Array.isArray(t.intervali),
  );
  const sekundeSaIntervalima = Math.round(
    ukupnoBezPreklapanja(saIntervalima.flatMap((t) => intervaliDo(t, sadaMs))) /
      1000,
  );
  // Older tasks without stretches: their own times added up (as before)
  const sekundeBez =
    zavrseni
      .filter((z) => !Array.isArray(z.intervali))
      .reduce((a, z) => a + (z.trajanjeSekundi || 0), 0) +
    nezavrseni
      .filter((t) => !Array.isArray(t.intervali))
      .reduce((a, t) => a + Math.round(netoMs(t, sadaMs) / 1000), 0);
  // Never more than the shift without its pauses
  const naProcesima = Math.min(
    sekundeSaIntervalima + sekundeBez,
    Math.max(0, ukupno - naPauzi),
  );

  return {
    ukupno,
    naProcesima,
    pauze: pauzeSaTrajanjem,
    naPauzi,
    van: Math.max(0, ukupno - naProcesima - naPauzi),
  };
}
