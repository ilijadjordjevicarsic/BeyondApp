// Warehouse (Magacin) helpers. Pure functions, used by the screens and state.
//
// Izlazni magacin = finished products from Prerada and Pakovanje.
// Each product's stock is ONE number in the product's own unit: pieces for
// almost all of them, kg for the few that are weighed. The other unit is
// calculated with kgPoKomadu, so the two can never disagree.
//
// Local state: state.magacin = { stanje: { [id]: stavka }, popisMs, azuriranoMs }
//   stavka = { id, ime, jedinica: "kom" | "kg", kgPoKomadu, kolicina }
//   popisMs = when the last stock count (Novi popis magacina) was made
import tasks from "./tasks";
import sirovineMagacin from "./sirovineMagacin";
import { prikaziBroj } from "./kolicina";

export const prazanMagacin = { stanje: {}, popisMs: 0, azuriranoMs: 0 };

const poAbecedi = (a, b) => a.ime.localeCompare(b.ime, "sr-Latn");

// Products that can be in the Izlazni magacin, sorted by name
export const proizvodiIzlaznog = [...tasks.prerada, ...tasks.pakovanje].sort(
  poAbecedi,
);
const poId = new Map(proizvodiIzlaznog.map((p) => [String(p.id), p]));
const poImenu = new Map(proizvodiIzlaznog.map((p) => [p.ime, p]));

export const nadjiProizvod = (id) => poId.get(String(id));

// Unit the stock is kept in
export const jedinicaProizvoda = (p) =>
  p?.mernaJedinica === "kg" ? "kg" : "kom";

// Pieces are whole numbers, kg go down to grams
export const zaokruzi = (n, jedinica) =>
  jedinica === "kg"
    ? Math.round((Number(n) || 0) * 1000) / 1000
    : Math.round(Number(n) || 0);

// Stock item for a product
export const stavkaIzProizvoda = (p, kolicina = 0) => {
  const jedinica = jedinicaProizvoda(p);
  return {
    id: String(p.id),
    ime: p.ime,
    jedinica,
    kgPoKomadu: Number(p.kgPoKomadu) || 0,
    kolicina: zaokruzi(kolicina, jedinica),
  };
};

// Both amounts: { komada, kg } (null when it can't be calculated)
export const obeKolicine = (jedinica, kolicina, kgPoKomadu) => {
  const k = Number(kgPoKomadu) || 0;
  const n = Number(kolicina) || 0;
  if (jedinica === "kg")
    return {
      kg: zaokruzi(n, "kg"),
      komada: k > 0 ? Math.round((n / k) * 100) / 100 : null,
    };
  return { komada: n, kg: k > 0 ? zaokruzi(n * k, "kg") : null };
};

// "12 kom" / "1,5 kg"
export const tekstKolicine = (n, jedinica) =>
  `${prikaziBroj(n)} ${jedinica === "kg" ? "kg" : "kom"}`;

// "12 kom (3 kg)" / "1,5 kg (1,5 kom)": the amount in both units
export const tekstObeKolicine = (n, jedinica, kgPoKomadu) => {
  const { komada, kg } = obeKolicine(jedinica, n, kgPoKomadu);
  const glavno = tekstKolicine(n, jedinica);
  const drugo = jedinica === "kg" ? komada : kg;
  if (drugo === null) return glavno;
  return `${glavno} (${tekstKolicine(drugo, jedinica === "kg" ? "kom" : "kg")})`;
};

// Products always in the Izlazni magacin list, also with 0 (uvekUMagacinu
// in tasks.jsx), so their amount can always be added / changed by hand
export const uvekPrikazani = proizvodiIzlaznog.filter((p) => p.uvekUMagacinu);

// Stock as a list sorted by name (with the always-listed products, 0 if none)
export const listaStanja = (magacin) => {
  const stanje = { ...(magacin?.stanje || {}) };
  uvekPrikazani.forEach((p) => {
    if (!stanje[String(p.id)]) stanje[String(p.id)] = stavkaIzProizvoda(p, 0);
  });
  return Object.values(stanje).sort(poAbecedi);
};

// Adds a change ({ proizvodId, ime, jedinica, kgPoKomadu, promena }) to the
// stock. Never goes below 0; an item that reaches 0 leaves the list.
export const primeniPromenu = (magacin, promena, sadaMs = Date.now()) => {
  const stanje = { ...(magacin?.stanje || {}) };
  const id = String(promena.proizvodId);
  const staro = stanje[id];
  const jedinica = staro?.jedinica ?? promena.jedinica ?? "kom";
  const kolicina = zaokruzi(
    Math.max(0, (staro?.kolicina || 0) + (Number(promena.promena) || 0)),
    jedinica,
  );
  if (kolicina > 0)
    stanje[id] = {
      id,
      ime: promena.ime ?? staro?.ime ?? "",
      jedinica,
      kgPoKomadu: Number(promena.kgPoKomadu ?? staro?.kgPoKomadu) || 0,
      kolicina,
    };
  else delete stanje[id];
  return { ...prazanMagacin, ...magacin, stanje, azuriranoMs: sadaMs };
};

// Novi popis magacina: the counted items replace the whole stock
// popis = { stavke: [{ proizvodId, ime, jedinica, kgPoKomadu, kolicina }] }
export const primeniPopis = (magacin, popis, sadaMs = Date.now()) => {
  const stanje = {};
  (popis.stavke || []).forEach((s) => {
    const kolicina = zaokruzi(s.kolicina, s.jedinica);
    if (kolicina > 0)
      stanje[String(s.proizvodId)] = {
        id: String(s.proizvodId),
        ime: s.ime,
        jedinica: s.jedinica === "kg" ? "kg" : "kom",
        kgPoKomadu: Number(s.kgPoKomadu) || 0,
        kolicina,
      };
  });
  return { ...prazanMagacin, ...magacin, stanje, popisMs: sadaMs, azuriranoMs: sadaMs };
};

// The ONE process of each product whose finished amount goes into the
// Izlazni magacin, so the same items aren't added again for every process
// they go through (Punjenje, Etiketiranje, Pakovanje...):
//  - a product can name it itself: zavrsniProces in tasks.jsx (process name
//    or id), e.g. "Pakovanje transportno" for Musli bar / Kokos kocke
//  - goods with Zavarivanje / Varenje (bags, lids): that process (the last
//    one, if there are several), since Etiketiranje is often done first there
//  - everything else: Etiketiranje
// Products with neither are never added automatically (popis / change by hand).
const jeVarenje = (ime) => /zavarivanj|varenj/i.test(String(ime ?? ""));
const jeEtiketiranje = (ime) => /etiketiranj/i.test(String(ime ?? ""));

export const procesZaMagacin = (proizvod) => {
  const procesi = proizvod?.procesi || [];
  if (proizvod?.zavrsniProces) {
    const trazeni = String(proizvod.zavrsniProces).trim().toLowerCase();
    return (
      procesi.find(
        (x) =>
          String(x.id).toLowerCase() === trazeni ||
          String(x.ime).trim().toLowerCase() === trazeni,
      ) ?? null
    );
  }
  const varenje = procesi.filter((x) => jeVarenje(x.ime));
  if (varenje.length) return varenje[varenje.length - 1];
  const etiketiranje = procesi.filter((x) => jeEtiketiranje(x.ime));
  return etiketiranje.length ? etiketiranje[etiketiranje.length - 1] : null;
};

// Change for the Izlazni magacin from a finished task (zavrsen comes from
// napraviZavrsenTask), or null when the task isn't from Prerada / Pakovanje,
// doesn't include the product's procesZaMagacin, or has no quantity.
// Added once per task, also when several processes were done together.
export const promenaIzTaska = (task, zavrsen) => {
  const p =
    (task?.proizvodId !== undefined && nadjiProizvod(task.proizvodId)) ||
    // Tasks started before proizvodId was saved: find the product by name
    poImenu.get(task?.sirovinaIme);
  if (!p || !zavrsen) return null;
  const zaMagacin = procesZaMagacin(p);
  if (!zaMagacin) return null;
  const ukljucen = (zavrsen.procesi || []).some((x) =>
    x.id !== undefined && x.id !== null
      ? String(x.id) === String(zaMagacin.id)
      : x.ime === zaMagacin.ime,
  );
  if (!ukljucen) return null;
  const jedinica = jedinicaProizvoda(p);
  const kolicina = zaokruzi(
    jedinica === "kg" ? zavrsen.kolicinaKg : zavrsen.kolicina,
    jedinica,
  );
  if (!(kolicina > 0)) return null;
  return {
    izvor: "proces",
    proizvodId: String(p.id),
    ime: p.ime,
    jedinica,
    kgPoKomadu: Number(p.kgPoKomadu) || 0,
    promena: kolicina,
    razlog: `Završen proces: ${(zavrsen.procesi || []).map((x) => x.ime).join(" + ")}`,
    radnikId: String(zavrsen.radnikId ?? ""),
    radnikIme: String(zavrsen.radnikIme ?? ""),
    grupaId: zavrsen.grupaId ?? "",
  };
};

// Workers on shift for the "who did it" dropdown, sorted by name
export const opcijeRadnika = (radnici) =>
  [...(radnici || [])]
    .sort((a, b) => String(a.ime).localeCompare(String(b.ime), "sr-Latn"))
    .map((r) => ({ label: r.ime, value: r.id }));

// --- Rok trajanja (expiry date) ---

// While typing: dots are added automatically ("01122026" -> "01.12.2026").
// A typed separator (. , / - space) ends the day / month early, so "1.5.26"
// also works. Day and month have max 2 digits, the year max 4.
export const formatirajRok = (tekst) => {
  const delovi = [""];
  for (const z of String(tekst ?? "")) {
    const i = delovi.length - 1;
    if (z >= "0" && z <= "9") {
      if (delovi[i].length < (i < 2 ? 2 : 4)) delovi[i] += z;
      else if (i < 2) delovi.push(z); // day / month full: on to the next part
    } else if (/[.,/\- ]/.test(z) && i < 2 && delovi[i].length > 0) {
      delovi.push("");
    }
  }
  return delovi.join(".");
};

const dvaMesta = (n) => String(n).padStart(2, "0");

// Checks the date: "dd.mm.gggg." or "dd.mm.gg." (final dot optional).
// Returns it as "dd.mm.gggg." or null if it isn't a real date.
export const proveriRok = (tekst) => {
  const m = String(tekst ?? "")
    .trim()
    .match(/^(\d{1,2})\.(\d{1,2})\.(\d{2}|\d{4})\.?$/);
  if (!m) return null;
  const dan = Number(m[1]);
  const mesec = Number(m[2]);
  const godina = m[3].length === 2 ? 2000 + Number(m[3]) : Number(m[3]);
  const d = new Date(godina, mesec - 1, dan);
  if (
    d.getFullYear() !== godina ||
    d.getMonth() !== mesec - 1 ||
    d.getDate() !== dan
  )
    return null;
  return `${dvaMesta(dan)}.${dvaMesta(mesec)}.${godina}.`;
};

// --- Sirovine (Ulazni magacin): Unos u magacin and Popis magacina ---

// "Unesi drugu sirovinu": a raw material that isn't on the list (name typed)
export const DRUGA_SIROVINA = "__druga_sirovina__";

export const opcijeSirovina = [
  { label: "Unesi drugu sirovinu", value: DRUGA_SIROVINA },
  ...[...sirovineMagacin]
    .sort(poAbecedi)
    .map((s) => ({ label: s.ime, value: s.id })),
];

// Name of the chosen raw material ({ sirovina, drugaNaziv })
export const imeSirovine = (s) =>
  s.sirovina === DRUGA_SIROVINA
    ? String(s.drugaNaziv ?? "").trim()
    : (sirovineMagacin.find((x) => x.id === s.sirovina)?.ime ?? "");

// Errors of the raw material / LOT / expiry fields ({} = all good)
export const greskeSirovineILota = (s) => {
  const g = {};
  if (!s.sirovina) g.sirovina = "Molimo izaberite sirovinu";
  else if (s.sirovina === DRUGA_SIROVINA && !String(s.drugaNaziv ?? "").trim())
    g.drugaNaziv = "Molimo unesite naziv sirovine";
  if (!String(s.lot ?? "").trim()) g.lot = "Molimo unesite LOT";
  if (!String(s.rok ?? "").trim()) g.rok = "Molimo unesite rok trajanja";
  else if (!proveriRok(s.rok))
    g.rok = "Rok trajanja mora biti u formatu dd.mm.gggg. ili dd.mm.gg.";
  return g;
};

// "2 sirovine", "5 sirovina", "21 sirovina"
export const sirovinaRec = (n) => {
  const d = n % 10;
  const s = n % 100;
  return d >= 2 && d <= 4 && (s < 12 || s > 14) ? "sirovine" : "sirovina";
};
