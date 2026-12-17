// Packages ("Pakovanje paketa" in Ostalo). Pure helpers, used by the state
// and the screens.
//
// A package is global (all workers on the tablet see it, state.paketi):
//   { id, primalac, primalacId, drugiPrimalac, pocetakMs, pocetak,
//     unosi: [{ stavke: [{ proizvodId, ime, kolicina }], radnici: [{ id, ime }],
//               ms, vreme }] }
// Every worker who packs it has their OWN running task (process "Pakovanje
// paketa", nacinUnosa "paket", paketId) with what they put in (uPaketu).
// "Finalno završi paket" ends all those tasks, saves the package and takes its
// contents out of the Izlazni magacin (db/paketiAkcije.js).
import { napraviZavrsenTask, vremeHMS } from "./izvestaj";
import { nadjiProizvod, jedinicaProizvoda, zaokruzi } from "./magacin";
import primaoci from "./primaoci";

// The process every packer gets (same id as the item in Ostalo)
export const PROCES_PAKOVANJA = {
  id: "4004",
  ime: "Pakovanje paketa",
  normativ: 0,
  mernaJedinica: "kom",
};

export const DRUGI_PRIMALAC = "__drugi_primalac__";

export const noviPaketId = () =>
  `paket-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

// Data for a worker's package task (see napraviTask in state.jsx)
export const paketniTask = (paket, radnik) => ({
  radnikId: radnik.id,
  radnikIme: radnik.ime,
  sirovinaIme: `Paket za: ${paket.primalac}`,
  proizvodId: PROCES_PAKOVANJA.id,
  kgPoKomadu: 0,
  nacinUnosa: "paket",
  procesi: [PROCES_PAKOVANJA],
  paketId: paket.id,
  primalac: paket.primalac,
});

// Items added up per product, sorted by name: [{ proizvodId, ime, kolicina }]
export const zbirStavki = (stavke) => {
  const po = {};
  (stavke || []).forEach((s) => {
    const id = String(s.proizvodId);
    po[id] = po[id] || { proizvodId: id, ime: s.ime, kolicina: 0 };
    po[id].kolicina += Number(s.kolicina) || 0;
  });
  return Object.values(po).sort((a, b) =>
    a.ime.localeCompare(b.ime, "sr-Latn"),
  );
};

export const ukupnoKomada = (stavke) =>
  (stavke || []).reduce((a, s) => a + (Number(s.kolicina) || 0), 0);

// Everything in a package, per product
export const sadrzajPaketa = (paket) =>
  zbirStavki((paket?.unosi || []).flatMap((u) => u.stavke));

// Names of the workers packing it now (a running or paused task for it)
export const radniciNaPaketu = (trenutniTaskovi, paketId) => [
  ...new Set(
    (trenutniTaskovi || [])
      .filter((t) => t.paketId === paketId)
      .map((t) => t.radnikIme),
  ),
];

// Open packages, oldest first
export const listaPaketa = (paketi) =>
  Object.values(paketi || {}).sort((a, b) => a.pocetakMs - b.pocetakMs);

// Open package for a recipient name (any letter case), if there is one
export const paketZaPrimaoca = (paketi, ime) => {
  const trazeno = String(ime ?? "").trim().toLowerCase();
  return listaPaketa(paketi).find(
    (p) => p.primalac.trim().toLowerCase() === trazeno,
  );
};

// Recipients without an open package (those are shown separately, first)
export const slobodniPrimaoci = (paketi) =>
  primaoci.filter((p) => !paketZaPrimaoca(paketi, p.ime));

// A worker's finished package task: quantity = everything they put in
export const zavrsenPaketnogTaska = (task, kraj = new Date()) => {
  const stavke = zbirStavki(task.uPaketu);
  return napraviZavrsenTask(task, ukupnoKomada(stavke), kraj, {
    jedinica: "kom",
    paket: { id: task.paketId, primalac: task.primalac ?? "", stavke },
  });
};

// The finished package, as saved in the database
export const zapisPaketa = (paket, kraj = new Date()) => {
  const stavke = sadrzajPaketa(paket);
  const radnici = {};
  (paket.unosi || []).forEach((u) =>
    (u.radnici || []).forEach((r) => (radnici[r.id] = r.ime)),
  );
  return {
    paketId: paket.id,
    primalac: paket.primalac,
    primalacId: paket.primalacId ?? "",
    drugiPrimalac: !!paket.drugiPrimalac,
    pocetak: paket.pocetak ?? "",
    kraj: vremeHMS(kraj),
    stavke,
    ukupnoKomada: ukupnoKomada(stavke),
    unosi: (paket.unosi || []).map((u) => ({
      vreme: u.vreme,
      radnici: u.radnici,
      stavke: u.stavke,
    })),
    radnici: Object.entries(radnici).map(([id, ime]) => ({ id, ime })),
  };
};

// Stock changes: everything in the package leaves the Izlazni magacin
// (in the product's own unit: pieces, or kg for the weighed ones)
export const promeneMagacinaZaPaket = (paket) => {
  const radnici = zapisPaketa(paket).radnici.map((r) => r.ime).join(", ");
  return sadrzajPaketa(paket)
    .map((s) => {
      const p = nadjiProizvod(s.proizvodId);
      if (!p || !(s.kolicina > 0)) return null;
      const jedinica = jedinicaProizvoda(p);
      const kgPoKomadu = Number(p.kgPoKomadu) || 0;
      const iznos =
        jedinica === "kg" ? zaokruzi(s.kolicina * kgPoKomadu, "kg") : s.kolicina;
      return {
        izvor: "paket",
        proizvodId: String(p.id),
        ime: p.ime,
        jedinica,
        kgPoKomadu,
        promena: -iznos,
        razlog: `Paket za: ${paket.primalac}`,
        radnikId: "",
        radnikIme: radnici,
        grupaId: paket.id,
      };
    })
    .filter(Boolean);
};
