// Sending queue ("outbox") for everything that goes to the database.
//
// Every record is FIRST saved on the device (AsyncStorage) and only then sent.
// If there is no internet, or the app/power goes off, nothing is lost: the
// queue is retried every 30 seconds, when the app comes back to the
// foreground, and on the next start.
//
// Each record gets a fixed id when it is created and is written to Firestore
// under that id, so sending it twice can never create a duplicate. Its date
// (month / day) is taken from when it was created, not when it was sent.
import AsyncStorage from "@react-native-async-storage/async-storage";
import { AppState, Alert } from "react-native";
import {
  dodajZavrsenTask,
  dodajRadnoVreme,
  dodajNoviTransport,
  dodajNovuAktivnosti,
  dodajUlazUMagacin,
  dodajPromenuMagacina,
  dodajPopisMagacina,
  dodajPopisSirovina,
  dodajPaket,
  saRokom,
} from "./backend";

const KLJUC = "beyond_red_slanja_v1";
const INTERVAL_MS = 30 * 1000; // retry every 30s
const ROK_EKRANA_MS = 10 * 1000; // how long a screen waits before moving on
const ZAGLAVLJENO_MS = 2 * 60 * 1000; // restart an attempt that hangs this long

const posiljaoci = {
  task: dodajZavrsenTask,
  smena: dodajRadnoVreme,
  transport: dodajNoviTransport,
  aktivnost: dodajNovuAktivnosti,
  magacinUlaz: dodajUlazUMagacin, // Unos u magacin (Ulazni magacin)
  magacinPromena: dodajPromenuMagacina, // Izlazni magacin: amount changed
  magacinPopis: dodajPopisMagacina, // Izlazni magacin: Novi popis magacina
  magacinSirovinaPopis: dodajPopisSirovina, // Sirovina magacin: Popis magacina
  paket: dodajPaket, // Pakovanje paketa: finished package
};

let red = null; // [{ id, tip, podaci, kreiranoMs, pokusaji }]
let ucitavanje = null;
const uToku = new Map(); // id -> { obecanje, od }
const slusaoci = new Set();
let upisLanac = Promise.resolve();

const ucitaj = () => {
  if (red) return Promise.resolve(red);
  if (!ucitavanje)
    ucitavanje = AsyncStorage.getItem(KLJUC)
      .then((tekst) => (red = tekst ? JSON.parse(tekst) : []))
      .catch((err) => {
        console.warn("Greška pri čitanju reda slanja: ", err);
        return (red = []);
      });
  return ucitavanje;
};

// Writes are chained so they never overlap; each saves the current queue
const sacuvaj = () => {
  upisLanac = upisLanac
    .then(() => AsyncStorage.setItem(KLJUC, JSON.stringify(red)))
    .catch((err) => console.warn("Greška pri čuvanju reda slanja: ", err));
  return upisLanac;
};

const obavesti = () => slusaoci.forEach((f) => f(red.length));

const noviId = () =>
  `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

// One attempt to send one record; on success it's removed from the queue
const pokusaj = (stavka) => {
  const postojeci = uToku.get(stavka.id);
  if (postojeci && Date.now() - postojeci.od < ZAGLAVLJENO_MS)
    return postojeci.obecanje;

  const obecanje = (async () => {
    let uspeh = false;
    try {
      uspeh =
        (await posiljaoci[stavka.tip](
          stavka.podaci,
          stavka.id,
          stavka.kreiranoMs,
        )) === true;
    } catch (err) {
      console.warn("Greška pri slanju: ", err);
    }
    if (uspeh) {
      red = red.filter((s) => s.id !== stavka.id);
    } else {
      stavka.pokusaji = (stavka.pokusaji || 0) + 1;
    }
    await sacuvaj();
    obavesti();
    return uspeh;
  })().finally(() => {
    if (uToku.get(stavka.id)?.obecanje === obecanje) uToku.delete(stavka.id);
  });

  uToku.set(stavka.id, { obecanje, od: Date.now() });
  return obecanje;
};

// Save a record on the device and start sending it.
// Resolves once it's safely stored; `slanje` resolves true when it's sent.
export async function dodajURed(tip, podaci) {
  await ucitaj();
  const stavka = {
    id: noviId(),
    tip,
    podaci,
    kreiranoMs: Date.now(),
    pokusaji: 0,
  };
  red.push(stavka);
  await sacuvaj();
  obavesti();
  return { slanje: pokusaj(stavka) };
}

// For screens with the "Slanje podataka" popup: store, try to send, and after
// at most 10s move on. Returns "poslato" (in the database) or "sacuvano"
// (stored on the device, will be sent automatically later).
export async function posalji(tip, podaci) {
  const { slanje } = await dodajURed(tip, podaci);
  return sacekajSlanje(slanje);
}

// Waits (max 10s) for the `slanje` returned by dodajURed: "poslato" / "sacuvano"
export async function sacekajSlanje(slanje) {
  const rezultat = await saRokom(slanje, ROK_EKRANA_MS);
  return rezultat === true ? "poslato" : "sacuvano";
}

// After posalji(): tells the user if something is waiting on the device.
// rezultati: one result or an array of results from posalji()
export function javiAkoNijePoslato(rezultati) {
  const lista = Array.isArray(rezultati) ? rezultati : [rezultati];
  if (lista.includes("sacuvano"))
    Alert.alert(
      "Nema internet veze",
      "Podaci su sačuvani na tabletu i biće automatski poslati u bazu kada se veza vrati.",
    );
}

// Number of records still waiting; calls f now and on every change
export function pratiBrojNaCekanju(f) {
  slusaoci.add(f);
  ucitaj().then(() => f(red.length));
  return () => slusaoci.delete(f);
}

// Is any record of these types still waiting to be sent? (e.g. the Izlazni
// magacin screen doesn't replace its stock with the database's while its own
// changes haven't reached the database yet)
export async function imaNaCekanju(tipovi) {
  await ucitaj();
  return red.some((s) => tipovi.includes(s.tip));
}

// Start the periodic sending (called once when the app starts)
let pokrenuto = false;
export function pokreniSlanje() {
  if (pokrenuto) return;
  pokrenuto = true;
  const posaljiSve = async () => {
    await ucitaj();
    [...red].forEach((stavka) => pokusaj(stavka));
  };
  posaljiSve();
  setInterval(posaljiSve, INTERVAL_MS);
  AppState.addEventListener("change", (status) => {
    if (status === "active") posaljiSve();
  });
}
