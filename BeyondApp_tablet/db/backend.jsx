import db from "../config/firebaseConfig";
import {
  collection,
  query,
  where,
  getDocs,
  getDoc,
  setDoc,
  addDoc,
  doc,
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

export async function dodajNoviTransport(data) {
  try {
    let d = new Date();
    const dateString = `${d.getMonth() + 1}.${d.getFullYear()}`;
    const docRef = addDoc(collection(db, "reports", dateString, "transport"), {
      radnik_id: data.trenutniRadnik.id,
      radnik_ime: data.trenutniRadnik.ime,
      faktura_naziv: data.transport.faktura,
      faktura_vrednost: data.transport.vrednostFakture,
      firma: data.transport.firma,
      pocetak_km_na_kolima: data.transport.kmPocetak,
      kraj_km_na_kolima: data.transport.kmKraj,
      napomena: data.transport.napomena,
      odabranaLokacija: data.transport.odabranaLokacija,
      pocetak_adresa: data.transport.pocetnaAdresa,
      kraj_adresa: data.transport.zavrsnaLokacija,
      pocetak_transporta: data.transport.pocetak_transporta,
      kraj_transporta: data.transport.kraj_transporta,
    });
    return docRef;
  } catch (err) {
    console.warn("dodajNoviTransport error: ", err);
    return false;
  }
}

export async function dodajNovuAktivnosti(data) {
  try {
    let d = new Date();
    const dateString = `${d.getMonth() + 1}.${d.getFullYear()}`;
    const docRef = addDoc(
      collection(db, "reports", dateString, "com_activities"),
      {
        radnik_id: data.trenutniRadnik.id,
        radnik_ime: data.trenutniRadnik.ime,
        pocetak_km_na_kolima: data.komAktivnosti.kmPocetak,
        kraj_km_na_kolima: data.komAktivnosti.kmKraj,
        napomena: data.komAktivnosti.napomena,
        odabranaLokacija: data.komAktivnosti.odabranaLokacija,
        pocetak_adresa: data.komAktivnosti.pocetnaAdresa,
        kraj_adresa: data.komAktivnosti.zavrsnaLokacija,
        pocetak_aktivnosti: data.komAktivnosti.pocetak_aktivnosti,
        kraj_aktivnosti: data.komAktivnosti.kraj_aktivnosti,
      }
    );
    return docRef;
  } catch (err) {
    console.warn("dodajNovuAktivnost error: ", err);
    return false;
  }
}

export async function dodajZavrsenTask(task, kolicina) {
  try {
    let d = new Date();
    const fullDateString = `${d.getDate()}.${
      d.getMonth() + 1
    }.${d.getFullYear()}`;
    const dateString = `${d.getMonth() + 1}.${d.getFullYear()}`;
    let hours = d.getHours();
    let minutes = d.getMinutes();
    let seconds = d.getSeconds();

    hours = hours < 10 ? "0" + hours : hours;
    minutes = minutes < 10 ? "0" + minutes : minutes;
    seconds = seconds < 10 ? "0" + seconds : seconds;

    task = {
      radnik_id: task.radnikId.toString(),
      radnik_ime: task.radnikIme.toString(),
      proces_id: task.taskId.toString(),
      proces_ime: task.taskIme.toString(),
      proizvod_ime: task.sirovinaIme.toString(),
      pocetak: task.pocetakTaska,
      kraj: `${hours}:${minutes}:${seconds}`,
      kolicina: kolicina,
    };
    const docDateRef = doc(db, "reports", dateString);
    const docSnap = await getDoc(docDateRef);
    if (!docSnap.exists()) {
      await setDoc(docDateRef, {});
    }
    const docRef = await addDoc(
      collection(db, "reports", dateString, "tasks"),
      {
        datum: fullDateString,
        ...task,
      }
    );

    return docRef;
  } catch (err) {
    console.log("dodajZavrseniTask error: ", err);
  }
}

export async function dodajRadnoVreme(radnik) {
  try {
    let d = new Date();
    let tempRadnik = radnik;
    let dateString = `${d.getMonth() + 1}.${d.getFullYear()}`;

    radnik = {
      datum: d.getDate() + "." + dateString,
      radnik_id: radnik.id,
      radnik_ime: radnik.ime,
      kraj: radnik.kraj,
      pocetak: radnik.pocetak,
    };
    if (tempRadnik.komercijalista) {
      radnik = {
        ...radnik,
        zavrsna_lokacija: tempRadnik.zavrsna_lokacija,
        pocetna_lokacija: tempRadnik.pocetna_lokacija,
      };
    }

    const docDateRef = doc(db, "reports", dateString);
    const docSnap = await getDoc(docDateRef);
    if (!docSnap.exists()) {
      await setDoc(docDateRef, {});
    }

    const docRef = addDoc(
      collection(db, "reports", dateString, "shifts"),
      radnik
    );

    return docRef;
  } catch (err) {
    console.log(err);
  }
}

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
