import { getFirestore, collection, getDocs } from "firebase/firestore";
import { initializeApp } from "firebase/app";

const firebaseConfig = {
  apiKey: "AIzaSyDxp4KmpEmuAOWVNCP9i_EMaRnZwEDv6eM",
  authDomain: "beyondapp27.firebaseapp.com",
  projectId: "beyondapp27",
  storageBucket: "beyondapp27.firebasestorage.app",
  messagingSenderId: "979742356500",
  appId: "1:979742356500:web:01334962819f037c512301",
};

// Initialize Firebase
// const app = initializeApp(firebaseConfig);
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function fct() {
  try {
    // const query = await getDocs(collection(db, "radnici"));
    // const data = query.docs.map((doc) => ({
    //   id: doc.id,
    //   name: doc.data().name,
    //   ...doc.data(),
    // }));
    // return data;
    const querySnapshot = await getDocs(collection(db, "radnici"));
    querySnapshot.forEach((doc) => {
      console.log(`${doc.id} => ${JSON.stringify(doc.data())}`);
    });
  } catch (error) {
    console.error("Error fetching radnici:", error);
    throw error;
  }
}
export default db;
