import db from "../config/firebaseConfig";
import {
  collection,
  query,
  where,
  getDocs,
  setDoc,
  doc,
  writeBatch,
  getDoc,
  runTransaction,
  deleteField,
} from "firebase/firestore";
import tasks from "./tasks";
import { vremeHMS } from "./izvestaj";

export async function fetchRadnici() {
  try {
    const fetch = query(collection(db, "radnici"), where("flagI", "==", true));
    return new Promise((resolve, reject) => {
      getDocs(fetch)
        .then((snapshot) => {
          let radnici = [];
          snapshot.docs.forEach((pod, i) => {
            let data = pod.data();

            radnici.push({
              id: pod.id,
              ime: data.ime,
            });
          });
          resolve(radnici);
        })
        .catch((err) => {
          console.log(err);
          resolve(err);
        });
    });
    // const q = query(collection(db, "radnici"), where("flagI", "==", true));
  } catch (err) {
    console.log(err);
    reject(err);
  }
}

// Month ("11.2026") and full date ("11.11.2026") of when a record was CREATED,
// so a record sent later (no internet) still lands on the right day.
const datumi = (kreiranoMs) => {
  const d = kreiranoMs ? new Date(kreiranoMs) : new Date();
  return {
    mesec: `${d.getMonth() + 1}.${d.getFullYear()}`,
    dan: `${d.getDate()}.${d.getMonth() + 1}.${d.getFullYear()}`,
  };
};

// Document with a fixed id (from the sending queue, db/redSlanja.js), so
// sending the same record again overwrites it instead of creating a duplicate
const dokument = (putanja, id) =>
  id ? doc(collection(db, ...putanja), id) : doc(collection(db, ...putanja));

// Writes one record (+ makes sure the month document exists) in one batch
const upisi = async (mesec, zapisi) => {
  const batch = writeBatch(db);
  batch.set(doc(db, "reports", mesec), {}, { merge: true });
  zapisi.forEach(([ref, podaci]) => batch.set(ref, podaci));
  await batch.commit();
  return true;
};

// The functions below are called by the sending queue (db/redSlanja.js) with
// (data, id, kreiranoMs) and return true when the database confirmed the write.

export async function dodajNoviTransport(data, id, kreiranoMs) {
  try {
    const { mesec } = datumi(kreiranoMs);
    // Firestore rejects undefined values, so every field falls back to ""
    return await upisi(mesec, [
      [
        dokument(["reports", mesec, "transport"], id),
        {
          radnik_id: data.trenutniRadnik?.id ?? "",
          radnik_ime: data.trenutniRadnik?.ime ?? "",
          auto: data.transport?.auto ?? "",
          komentar: data.transport?.komentar ?? "",
          pocetak_km_na_kolima: data.transport?.kmPocetak ?? "",
          kraj_km_na_kolima: data.transport?.kmKraj ?? "",
          napomena: data.transport?.napomena ?? "",
          odabranaLokacija: data.transport?.odabranaLokacija ?? "",
          pocetak_adresa: data.transport?.pocetnaAdresa ?? "",
          kraj_adresa: data.transport?.zavrsnaLokacija ?? "",
          pocetak_transporta: data.transport?.pocetak_transporta ?? "",
          kraj_transporta: data.transport?.kraj_transporta ?? "",
        },
      ],
    ]);
  } catch (err) {
    console.warn("dodajNoviTransport error: ", err);
    return false;
  }
}

export async function dodajNovuAktivnosti(data, id, kreiranoMs) {
  try {
    const { mesec } = datumi(kreiranoMs);
    return await upisi(mesec, [
      [
        dokument(["reports", mesec, "com_activities"], id),
        {
          radnik_id: data.trenutniRadnik?.id ?? "",
          radnik_ime: data.trenutniRadnik?.ime ?? "",
          pocetak_km_na_kolima: data.komAktivnosti?.kmPocetak ?? "",
          kraj_km_na_kolima: data.komAktivnosti?.kmKraj ?? "",
          napomena: data.komAktivnosti?.napomena ?? "",
          odabranaLokacija: data.komAktivnosti?.odabranaLokacija ?? "",
          pocetak_adresa: data.komAktivnosti?.pocetnaAdresa ?? "",
          kraj_adresa: data.komAktivnosti?.zavrsnaLokacija ?? "",
          pocetak_aktivnosti: data.komAktivnosti?.pocetak_aktivnosti ?? "",
          kraj_aktivnosti: data.komAktivnosti?.kraj_aktivnosti ?? "",
        },
      ],
    ]);
  } catch (err) {
    console.warn("dodajNovuAktivnost error: ", err);
    return false;
  }
}

// Saves a finished task (from napraviZavrsenTask in db/izvestaj.js).
//
// One document per process, with the same fields as before (the Windows app
// groups tasks by proces_id). Processes done at the same time share grupa_id,
// and trajanje_sekundi is that process's SHARE of the time, so summing
// trajanje_sekundi never counts the same time twice. pocetak/kraj are the
// real start/end of the whole group.
export async function dodajZavrsenTask(zavrsen, id, kreiranoMs) {
  try {
    const { mesec, dan } = datumi(kreiranoMs);
    const procesiUGrupi = zavrsen.procesi.map((p) => p.ime).join(" + ");
    const zapisi = zavrsen.procesi.map((p, i) => {
      const podaci = {
        datum: dan,
        radnik_id: String(zavrsen.radnikId),
        radnik_ime: String(zavrsen.radnikIme),
        proces_id: String(p.id),
        proces_ime: String(p.ime),
        proizvod_ime: String(zavrsen.sirovinaIme),
        pocetak: zavrsen.pocetak ?? "",
        kraj: zavrsen.kraj ?? "",
        // Whole pieces (the Windows app reads it as int). From kg it is
        // converted with the product's kg per piece.
        kolicina: Math.round(Number(zavrsen.kolicina) || 0),
        // What the worker entered: value (decimals allowed in kg) and unit
        kolicina_uneta: zavrsen.kolicinaUneta ?? zavrsen.kolicina ?? 0,
        jedinica: zavrsen.jedinica ?? "kom",
        grupa_id: zavrsen.grupaId ?? "",
        broj_procesa_u_grupi: zavrsen.procesi.length,
        procesi_u_grupi: procesiUGrupi,
        trajanje_grupe_sekundi: zavrsen.trajanjeSekundi ?? 0, // net, without pauses
        pauza_sekundi: zavrsen.pauzaSekundi ?? 0, // pauses taken during the task
        nacin_unosa: zavrsen.nacinUnosa ?? "kolicina",
        trajanje_sekundi: p.udeoSekundi ?? 0,
        normativ: p.normativ ?? 0,
        merna_jedinica: p.mernaJedinica ?? "kom",
      };
      if (p.efikasnost !== null && p.efikasnost !== undefined)
        podaci.efikasnost_procenat = p.efikasnost;
      // The amount in kg, when it is known (entered in kg, or kg per piece set)
      if (zavrsen.kolicinaKg !== null && zavrsen.kolicinaKg !== undefined)
        podaci.kolicina_kg = zavrsen.kolicinaKg;
      // Čišćenje etc.: which area was cleaned (kolicina is 0)
      if (zavrsen.prostor) podaci.prostor = String(zavrsen.prostor);
      // Pakovanje paketa: which package and what this worker put in it
      if (zavrsen.paket) {
        podaci.paket_id = String(zavrsen.paket.id ?? "");
        podaci.primalac = String(zavrsen.paket.primalac ?? "");
        podaci.paket_stavke = (zavrsen.paket.stavke || []).map((s) => ({
          proizvod_id: String(s.proizvodId),
          proizvod_ime: String(s.ime ?? ""),
          kolicina: Number(s.kolicina) || 0,
        }));
      }
      // One fixed id per process: "<queue id>-0", "<queue id>-1", ...
      return [
        dokument(["reports", mesec, "tasks"], id ? `${id}-${i}` : undefined),
        podaci,
      ];
    });
    return await upisi(mesec, zapisi);
  } catch (err) {
    console.warn("dodajZavrsenTask error: ", err);
    return false;
  }
}

export async function dodajRadnoVreme(radnik, id, kreiranoMs) {
  try {
    const { mesec, dan } = datumi(kreiranoMs);
    // Firestore rejects undefined values, so every field falls back to ""
    let podaci = {
      datum: dan,
      radnik_id: radnik.id ?? "",
      radnik_ime: radnik.ime ?? "",
      kraj: radnik.kraj ?? "",
      pocetak: radnik.pocetak ?? "",
    };
    if (radnik.komercijalista) {
      podaci = {
        ...podaci,
        zavrsna_lokacija: radnik.zavrsna_lokacija ?? "",
        pocetna_lokacija: radnik.pocetna_lokacija ?? "",
      };
    }
    if (radnik.haccp_dokumentacija) {
      podaci = {
        ...podaci,
        haccp_dokumentacija: radnik.haccp_dokumentacija,
        haccp_komentar: radnik.haccp_komentar ?? "",
      };
    }
    // Time overview (napraviZavrsenuSmenu): trajanje = procesi + pauze + van
    if (radnik.trajanjeSekundi !== undefined) {
      podaci = {
        ...podaci,
        trajanje_sekundi: radnik.trajanjeSekundi ?? 0,
        na_procesima_sekundi: radnik.naProcesimaSekundi ?? 0,
        pauze_ukupno_sekundi: radnik.naPauziSekundi ?? 0,
        van_procesa_i_pauza_sekundi: radnik.vanSekundi ?? 0,
        broj_pauza: (radnik.pauze || []).length,
        pauze: (radnik.pauze || []).map((p) => ({
          od: p.od ?? "",
          do: p.do ?? "",
          trajanje_sekundi: p.trajanjeSekundi ?? 0,
        })),
      };
    }
    return await upisi(mesec, [
      [dokument(["reports", mesec, "shifts"], id), podaci],
    ]);
  } catch (err) {
    console.warn("dodajRadnoVreme error: ", err);
    return false;
  }
}

// ---------------------------------------------------------------------------
// MAGACIN (warehouse)
//
// Firestore:
//   magacin/izlazni                 current stock of the Izlazni magacin:
//     { stanje: { [proizvod_id]: { ime, jedinica, kg_po_komadu, kolicina,
//                                  komada, kg } },
//       popis_ms, popis_datum, popis_vreme, azurirano_ms }
//   magacin/izlazni/promene/{id}    every change (finished task / by hand)
//   magacin/izlazni/popisi/{id}     every stock count (Novi popis magacina)
//   reports/{mesec}/magacin_ulaz/{id}-{n}   Ulazni magacin: one doc per LOT
//   magacin/ulazni                  Sirovina (Ulazni) magacin as of the last
//     Popis magacina: { stavke: [{ sirovina_id, sirovina_ime, druga_sirovina,
//       lot, rok_trajanja, kolicina, jedinica }], popis_ms, popis_datum,
//       popis_vreme, radnik_id, radnik_ime }
//   magacin/ulazni/popisi/{id}      every Popis magacina of raw materials
//
// Changes are applied in a transaction that first checks whether that change
// (by its fixed id) was already applied, so a change sent twice by the queue
// is never counted twice. A change made BEFORE the last stock count is only
// recorded (primenjeno: false), because the count already includes it.
// ---------------------------------------------------------------------------

const magacinIzlazni = () => doc(db, "magacin", "izlazni");

// Stock item in the database format (both units, for the Windows app too)
const stavkaZaBazu = (s, kolicina) => {
  const jedinica = s.jedinica === "kg" ? "kg" : "kom";
  const k = Number(s.kgPoKomadu ?? s.kg_po_komadu) || 0;
  const zaokruzi3 = (n) => Math.round(n * 1000) / 1000;
  return {
    ime: String(s.ime ?? ""),
    jedinica,
    kg_po_komadu: k,
    kolicina,
    komada:
      jedinica === "kom" ? kolicina : k > 0 ? zaokruzi3(kolicina / k) : null,
    kg: jedinica === "kg" ? kolicina : k > 0 ? zaokruzi3(kolicina * k) : null,
  };
};

// Changes to the stock are sent one at a time, in the order they were made
// (the sending queue keeps that order), so a stock count and the changes
// around it always land in the right order.
let magacinLanac = Promise.resolve();
const redomUMagacin = (posao) => {
  const rezultat = magacinLanac
    .then(() => saRokom(posao(), 60000))
    .then((r) => r === true);
  magacinLanac = rezultat.catch(() => {});
  return rezultat;
};

// Reads the current Izlazni magacin. Returns { stanje, popisMs } in the app's
// format (see db/magacin.js), or null if it couldn't be read (no internet).
export async function procitajIzlazniMagacin() {
  try {
    const snimak = await getDoc(magacinIzlazni());
    if (!snimak.exists()) return { stanje: {}, popisMs: 0 };
    const podaci = snimak.data();
    const stanje = {};
    Object.entries(podaci.stanje || {}).forEach(([id, s]) => {
      const kolicina = Number(s?.kolicina) || 0;
      if (kolicina > 0)
        stanje[id] = {
          id,
          ime: String(s.ime ?? ""),
          jedinica: s.jedinica === "kg" ? "kg" : "kom",
          kgPoKomadu: Number(s.kg_po_komadu) || 0,
          kolicina,
        };
    });
    return { stanje, popisMs: Number(podaci.popis_ms) || 0 };
  } catch (err) {
    console.warn("procitajIzlazniMagacin error: ", err);
    return null;
  }
}

// One change of the Izlazni magacin (from the sending queue).
// promena: { izvor: "proces" | "korekcija", proizvodId, ime, jedinica,
//            kgPoKomadu, promena (+ added / - taken away), razlog,
//            radnikId, radnikIme, grupaId?, staroStanje?, novoStanje? }
export async function dodajPromenuMagacina(promena, id, kreiranoMs) {
  return redomUMagacin(async () => {
    try {
      const kreirano = kreiranoMs || Date.now();
      const { dan } = datumi(kreirano);
      const zapisRef = doc(db, "magacin", "izlazni", "promene", id);
      const magacinRef = magacinIzlazni();
      const proizvodId = String(promena.proizvodId);
      const kolicinaPromene = Number(promena.promena) || 0;
      await runTransaction(db, async (t) => {
        const zapis = await t.get(zapisRef);
        if (zapis.exists()) return; // already applied (sent twice)
        const magacin = await t.get(magacinRef);
        const podaci = magacin.exists() ? magacin.data() : {};
        const primeni = kreirano >= (Number(podaci.popis_ms) || 0);
        let staro = null;
        let novo = null;
        if (primeni) {
          staro = Number(podaci.stanje?.[proizvodId]?.kolicina) || 0;
          const jedinica = promena.jedinica === "kg" ? "kg" : "kom";
          novo = Math.max(0, staro + kolicinaPromene);
          novo =
            jedinica === "kg"
              ? Math.round(novo * 1000) / 1000
              : Math.round(novo);
          t.set(
            magacinRef,
            {
              stanje: {
                [proizvodId]:
                  novo > 0 ? stavkaZaBazu(promena, novo) : deleteField(),
              },
              azurirano_ms: Date.now(),
            },
            { merge: true },
          );
        }
        t.set(zapisRef, {
          datum: dan,
          vreme: vremeHMS(new Date(kreirano)),
          kreirano_ms: kreirano,
          izvor: promena.izvor ?? "",
          proizvod_id: proizvodId,
          proizvod_ime: String(promena.ime ?? ""),
          jedinica: promena.jedinica === "kg" ? "kg" : "kom",
          promena: kolicinaPromene,
          razlog: String(promena.razlog ?? ""),
          radnik_id: String(promena.radnikId ?? ""),
          radnik_ime: String(promena.radnikIme ?? ""),
          grupa_id: String(promena.grupaId ?? ""),
          // What the worker saw on the tablet (changes made by hand)
          stanje_pre_na_tabletu: promena.staroStanje ?? null,
          stanje_posle_na_tabletu: promena.novoStanje ?? null,
          // Stock in the database before / after this change
          stanje_pre: staro,
          stanje_posle: novo,
          primenjeno: primeni,
        });
      });
      return true;
    } catch (err) {
      console.warn("dodajPromenuMagacina error: ", err);
      return false;
    }
  });
}

// Novi popis magacina (from the sending queue): the counted items replace
// the whole Izlazni magacin.
// popis: { stavke: [{ proizvodId, ime, jedinica, kgPoKomadu, kolicina }] }
export async function dodajPopisMagacina(popis, id, kreiranoMs) {
  return redomUMagacin(async () => {
    try {
      const kreirano = kreiranoMs || Date.now();
      const { dan } = datumi(kreirano);
      const vreme = vremeHMS(new Date(kreirano));
      const zapisRef = doc(db, "magacin", "izlazni", "popisi", id);
      const magacinRef = magacinIzlazni();
      const stavke = (popis.stavke || []).filter(
        (s) => Number(s.kolicina) > 0,
      );
      await runTransaction(db, async (t) => {
        const zapis = await t.get(zapisRef);
        if (zapis.exists()) return; // already applied (sent twice)
        const magacin = await t.get(magacinRef);
        const podaci = magacin.exists() ? magacin.data() : {};
        // An older count that arrives late doesn't replace a newer one
        const primeni = kreirano >= (Number(podaci.popis_ms) || 0);
        if (primeni) {
          const stanje = {};
          stavke.forEach((s) => {
            stanje[String(s.proizvodId)] = stavkaZaBazu(s, Number(s.kolicina));
          });
          // No merge: everything that was there before is replaced
          t.set(magacinRef, {
            stanje,
            popis_ms: kreirano,
            popis_datum: dan,
            popis_vreme: vreme,
            popis_id: id,
            azurirano_ms: Date.now(),
          });
        }
        t.set(zapisRef, {
          datum: dan,
          vreme,
          kreirano_ms: kreirano,
          broj_stavki: stavke.length,
          stavke: stavke.map((s) => ({
            proizvod_id: String(s.proizvodId),
            ...stavkaZaBazu(s, Number(s.kolicina)),
          })),
          primenjeno: primeni,
        });
      });
      return true;
    } catch (err) {
      console.warn("dodajPopisMagacina error: ", err);
      return false;
    }
  });
}

// Popis magacina sirovina (Ulazni / Sirovina magacin), from the sending
// queue: the counted LOTs replace the whole raw material stock.
// popis: { radnikId, radnikIme, stavke: [{ sirovinaId, sirovinaIme,
//          drugaSirovina, lot, rokTrajanja, kolicina, jedinica }] }
export async function dodajPopisSirovina(popis, id, kreiranoMs) {
  return redomUMagacin(async () => {
    try {
      const kreirano = kreiranoMs || Date.now();
      const { dan } = datumi(kreirano);
      const vreme = vremeHMS(new Date(kreirano));
      const zapisRef = doc(db, "magacin", "ulazni", "popisi", id);
      const magacinRef = doc(db, "magacin", "ulazni");
      const stavke = (popis.stavke || []).map((s) => ({
        sirovina_id: String(s.sirovinaId ?? ""),
        sirovina_ime: String(s.sirovinaIme ?? ""),
        druga_sirovina: !!s.drugaSirovina, // typed by hand, not from the list
        lot: String(s.lot ?? ""),
        rok_trajanja: String(s.rokTrajanja ?? ""), // "dd.mm.gggg."
        kolicina: Number(s.kolicina) || 0,
        jedinica: s.jedinica === "kom" ? "kom" : "kg",
      }));
      const podaciPopisa = {
        stavke,
        broj_stavki: stavke.length,
        radnik_id: String(popis.radnikId ?? ""),
        radnik_ime: String(popis.radnikIme ?? ""),
      };
      await runTransaction(db, async (t) => {
        const zapis = await t.get(zapisRef);
        if (zapis.exists()) return; // already applied (sent twice)
        const magacin = await t.get(magacinRef);
        const podaci = magacin.exists() ? magacin.data() : {};
        // An older count that arrives late doesn't replace a newer one
        const primeni = kreirano >= (Number(podaci.popis_ms) || 0);
        if (primeni) {
          // No merge: everything that was there before is replaced
          t.set(magacinRef, {
            ...podaciPopisa,
            popis_ms: kreirano,
            popis_datum: dan,
            popis_vreme: vreme,
            popis_id: id,
            azurirano_ms: Date.now(),
          });
        }
        t.set(zapisRef, {
          ...podaciPopisa,
          datum: dan,
          vreme,
          kreirano_ms: kreirano,
          primenjeno: primeni,
        });
      });
      return true;
    } catch (err) {
      console.warn("dodajPopisSirovina error: ", err);
      return false;
    }
  });
}

// Unos u magacin (Ulazni magacin), from the sending queue: one document per
// item (LOT), all with the same unos_id.
// unos: { radnikId, radnikIme, stavke: [{ sirovinaId, sirovinaIme,
//         drugaSirovina, lot, rokTrajanja, komentar }] }
export async function dodajUlazUMagacin(unos, id, kreiranoMs) {
  try {
    const kreirano = kreiranoMs || Date.now();
    const { mesec, dan } = datumi(kreirano);
    const vreme = vremeHMS(new Date(kreirano));
    const stavke = unos.stavke || [];
    return await upisi(
      mesec,
      stavke.map((s, i) => [
        dokument(
          ["reports", mesec, "magacin_ulaz"],
          id ? `${id}-${i}` : undefined,
        ),
        {
          datum: dan,
          vreme,
          unos_id: id ?? "",
          redni_broj: i + 1,
          broj_stavki: stavke.length,
          sirovina_id: String(s.sirovinaId ?? ""),
          sirovina_ime: String(s.sirovinaIme ?? ""),
          druga_sirovina: !!s.drugaSirovina, // typed by hand, not from the list
          lot: String(s.lot ?? ""),
          rok_trajanja: String(s.rokTrajanja ?? ""), // "dd.mm.gggg."
          komentar: String(s.komentar ?? ""),
          radnik_id: String(unos.radnikId ?? ""),
          radnik_ime: String(unos.radnikIme ?? ""),
        },
      ]),
    );
  } catch (err) {
    console.warn("dodajUlazUMagacin error: ", err);
    return false;
  }
}

// A finished package (Pakovanje paketa), from the sending queue:
// reports/{mesec}/paketi/{id}. Each packer's own time and quantity are in
// their task records (tasks, with paket_id).
export async function dodajPaket(paket, id, kreiranoMs) {
  try {
    const kreirano = kreiranoMs || Date.now();
    const { mesec, dan } = datumi(kreirano);
    const stavka = (s) => ({
      proizvod_id: String(s.proizvodId),
      proizvod_ime: String(s.ime ?? ""),
      kolicina: Number(s.kolicina) || 0,
    });
    return await upisi(mesec, [
      [
        dokument(["reports", mesec, "paketi"], id),
        {
          datum: dan,
          paket_id: String(paket.paketId ?? ""),
          primalac: String(paket.primalac ?? ""),
          primalac_id: String(paket.primalacId ?? ""),
          drugi_primalac: !!paket.drugiPrimalac, // typed, not from the list
          pocetak: String(paket.pocetak ?? ""),
          kraj: String(paket.kraj ?? ""),
          ukupno_komada: Number(paket.ukupnoKomada) || 0,
          stavke: (paket.stavke || []).map(stavka),
          // Every "Ubaci u paket": when, who and what
          unosi: (paket.unosi || []).map((u) => ({
            vreme: String(u.vreme ?? ""),
            radnici: (u.radnici || []).map((r) => ({
              id: String(r.id),
              ime: String(r.ime ?? ""),
            })),
            stavke: (u.stavke || []).map(stavka),
          })),
          radnici: (paket.radnici || []).map((r) => ({
            id: String(r.id),
            ime: String(r.ime ?? ""),
          })),
        },
      ],
    ]);
  } catch (err) {
    console.warn("dodajPaket error: ", err);
    return false;
  }
}

// Waits for a promise, but gives up waiting after `ms`.
// Resolves to the promise's result, or "timeout".
export const saRokom = (obecanje, ms = 15000) =>
  Promise.race([
    obecanje,
    new Promise((resolve) => setTimeout(() => resolve("timeout"), ms)),
  ]);

export async function dodajSirovineUBazu() {
  // Use a for...of loop to ensure operations are sequential and awaited.
  console.log("Starting prerada upload...");
  for (const item of tasks.prerada) {
    const { procesi, ...documentData } = item;
    const docRef = doc(db, "products", String(item.id));
    try {
      await setDoc(docRef, documentData);
      const processesCollectionRef = collection(docRef, "processes");
      for (const process of procesi) {
        const processDocRef = doc(processesCollectionRef, String(process.id));
        await setDoc(processDocRef, process);
      }
      console.log(`Successfully uploaded document with ID: ${item.id}`);
    } catch (e) {
      console.error(`Error adding document with ID: ${item.id}`, e);
    }
  }

  console.log("Starting proizvodnja upload...");
  for (const item of tasks.proizvodnja) {
    const { procesi, ...documentData } = item;
    const docRef = doc(db, "products", String(item.id));
    try {
      await setDoc(docRef, documentData);
      const processesCollectionRef = collection(docRef, "processes");
      for (const process of procesi) {
        const processDocRef = doc(processesCollectionRef, String(process.id));
        await setDoc(processDocRef, process);
      }
      console.log(`Successfully uploaded document with ID: ${item.id}`);
    } catch (e) {
      console.error(`Error adding document with ID: ${item.id}`, e);
    }
  }

  console.log("Starting pakovanje upload...");
  for (const item of tasks.pakovanje) {
    const { procesi, ...documentData } = item;
    const docRef = doc(db, "products", String(item.id));
    try {
      await setDoc(docRef, documentData);
      const processesCollectionRef = collection(docRef, "processes");
      for (const process of procesi) {
        const processDocRef = doc(processesCollectionRef, String(process.id));
        await setDoc(processDocRef, process);
      }
      console.log(`Successfully uploaded document with ID: ${item.id}`);
    } catch (e) {
      console.error(`Error adding document with ID: ${item.id}`, e);
    }
  }

  console.log("Starting ostalo upload...");
  for (const item of tasks.ostalo) {
    const { procesi, ...documentData } = item;
    const docRef = doc(db, "products", String(item.id));
    try {
      await setDoc(docRef, documentData);
      const processesCollectionRef = collection(docRef, "processes");
      for (const process of procesi) {
        const processDocRef = doc(processesCollectionRef, String(process.id));
        await setDoc(processDocRef, process);
      }
      console.log(`Successfully uploaded document with ID: ${item.id}`);
    } catch (e) {
      console.error(`Error adding document with ID: ${item.id}`, e);
    }
  }
}
