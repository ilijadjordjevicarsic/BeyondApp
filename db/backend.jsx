import db from "../config/firebaseConfig";
import {
  collection,
  query,
  where,
  getDocs,
  getDoc,
  addDoc,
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

export async function dodajRadnoVreme(radnik) {
  try {
    return new Promise((resolve, reject) => {
      let d = new Date();
      let dateString = "";
      switch (d.getMonth()) {
        case 0:
          dateString = "jan";
          break;
        case 1:
          dateString = "feb";
          break;
        case 2:
          dateString = "mar";
          break;
        case 3:
          dateString = "apr";
          break;
        case 4:
          dateString = "maj";
          break;
        case 5:
          dateString = "jun";
          break;
        case 6:
          dateString = "jul";
          break;
        case 7:
          dateString = "avg";
          break;
        case 8:
          dateString = "sep";
          break;
        case 9:
          dateString = "okt";
          break;
        case 10:
          dateString = "nov";
          break;
        case 11:
          dateString = "dec";
          break;
      }
      dateString += d.getFullYear();
      radnik = JSON.parse(
        JSON.stringify(radnik, ["date", "id", "ime", "pocetak", "kraj"], 6)
      );
      // console.log(dateString);
      // console.log({
      //   date: d.getDate() + "." + d.getMonth() + "." + d.getFullYear(),
      //   ...radnik,
      // });
      const docRef = addDoc(collection(db, dateString), {
        date: d.getDate() + "." + d.getMonth() + "." + d.getFullYear(),
        ...radnik,
      });
    });
    resolve();
  } catch (err) {
    console.log(err);
    reject(err);
  }
}
