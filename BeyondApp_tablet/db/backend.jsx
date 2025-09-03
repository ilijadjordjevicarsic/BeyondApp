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

export async function fetchRadnici() {
  try {
    const fetch = query(collection(db, "radnici"), where("flagI", "==", true));
    return new Promise((resolve, reject) => {
      getDocs(fetch)
        .then((snapshot) => {
          let radnici = [];
          //   console.log(1);
          snapshot.docs.forEach((pod, i) => {
            let data = pod.data();
            // console.log("Podaci", data);

            radnici.push({
              id: pod.id,
              ime: data.ime,
            });
          });
          //   console.log(...radnici);
          //   console.log("Uspesno");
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
      radnik_id: task.radnikId,
      radnik_ime: task.radnikIme,
      proces_id: task.taskId,
      proces_ime: task.taskIme,
      proizvod_ime: task.sirovinaIme,
      pocetak: task.pocetakTaska,
      kraj: `${hours}:${minutes}:${seconds}`,
      kolicina: kolicina,
    };
    const docDateRef = doc(db, "reports", dateString);
    const docSnap = await getDoc(docDateRef);
    console.log("getDoc: ", docDateRef);
    if (!docSnap.exists()) {
      await setDoc(docDateRef, {});

      console.log("Added doc");
    }
    // const docRef = addDoc(collection(db, "reports", dateString, "shifts"), {
    //   datum: d.getDate() + "." + d.getMonth() + "." + d.getFullYear(),
    //   ...radnik,
    // });
    const docRef = addDoc(collection(db, "reports", dateString, "tasks"), {
      datum: fullDateString,
      ...task,
    });
  } catch (err) {
    console.log("dodajZavrseniTask error: ", err);
  }
}

export async function dodajRadnoVreme(radnik) {
  try {
    let d = new Date();
    let dateString = `${d.getMonth() + 1}.${d.getFullYear()}`;
    console.log(radnik);
    console.log(dateString);
    radnik = JSON.parse(
      JSON.stringify(radnik, ["datum", "id", "ime", "pocetak", "kraj"], 6)
    );

    const docDateRef = doc(db, "reports", dateString);
    const docSnap = await getDoc(docDateRef);
    console.log("getDoc: ", docDateRef);
    if (!docSnap.exists()) {
      await setDoc(docDateRef, {});

      console.log("Added doc");
    }

    const docRef = addDoc(collection(db, "reports", dateString, "shifts"), {
      datum: d.getDate() + "." + dateString,
      ...radnik,
    });

    return docRef;
  } catch (err) {
    console.log(err);
  }
}
