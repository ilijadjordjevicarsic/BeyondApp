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
  const kol = Math.max(0, parseInt(kolicina, 10) || 0);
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

  const kolicinaZa = (p) =>
    p.mernaJedinica === "kg" ? kol * (task.kgPoKomadu || 0) : kol;
  // Expected seconds by normativ, null when there is no normativ
  const ocekivano = procesi.map((p) =>
    p.normativ > 0 ? (kolicinaZa(p) / p.normativ) * 3600 : null,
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
    kolicina: kol,
    nacinUnosa: task.nacinUnosa || "kolicina",
    ...(dodatno.prostor ? { prostor: dodatno.prostor } : {}),
    procesi: rezultat,
  };
}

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

  // uToku: the worker's unfinished tasks (one task, or a list: the active one
  // and the paused ones). Paused time isn't counted (netoMs).
  const nezavrseni = (Array.isArray(uToku) ? uToku : [uToku]).filter(Boolean);
  const naProcesima =
    zavrseni.reduce((a, z) => a + (z.trajanjeSekundi || 0), 0) +
    nezavrseni.reduce(
      (a, t) => a + Math.round(netoMs(t, sadaMs) / 1000),
      0,
    );

  return {
    ukupno,
    naProcesima,
    pauze: pauzeSaTrajanjem,
    naPauzi,
    van: Math.max(0, ukupno - naProcesima - naPauzi),
  };
}
