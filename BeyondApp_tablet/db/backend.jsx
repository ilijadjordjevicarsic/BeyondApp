import db from "../config/firebaseConfig";
import {
  collection,
  query,
  where,
  getDocs,
  setDoc,
  doc,
  writeBatch,
} from "firebase/firestore";
import tasks from "./tasks";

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
        kolicina: zavrsen.kolicina, // integer (Windows app reads it as int)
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
      // Čišćenje etc.: which area was cleaned (kolicina is 0)
      if (zavrsen.prostor) podaci.prostor = String(zavrsen.prostor);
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
