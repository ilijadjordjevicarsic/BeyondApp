// Saves the app state and the current screen on the device (AsyncStorage),
// so after a crash / power loss the app reopens as if nothing happened.
import AsyncStorage from "@react-native-async-storage/async-storage";

const KLJUC_STANJE = "beyond_stanje_v1";
const KLJUC_RUTA = "beyond_ruta_v1";

// Writer that always saves the LATEST value and never runs two writes at once
// (fast changes are merged into one write). pisi.obrisi() removes the saved
// value, after any write that is already in progress.
const napraviPisaca = (kljuc) => {
  let naCekanju = null;
  let zakazano = false;
  let lanac = Promise.resolve();
  const pisi = (vrednost) => {
    naCekanju = JSON.stringify(vrednost);
    if (zakazano) return;
    zakazano = true;
    lanac = lanac.then(async () => {
      zakazano = false;
      const tekst = naCekanju;
      naCekanju = null;
      if (tekst === null) return;
      try {
        await AsyncStorage.setItem(kljuc, tekst);
      } catch (err) {
        console.warn(`Greška pri čuvanju (${kljuc}): `, err);
      }
    });
  };
  pisi.obrisi = () => {
    naCekanju = null;
    lanac = lanac.then(() =>
      AsyncStorage.removeItem(kljuc).catch((err) =>
        console.warn(`Greška pri brisanju (${kljuc}): `, err),
      ),
    );
    return lanac;
  };
  return pisi;
};

export const sacuvajStanje = napraviPisaca(KLJUC_STANJE);
export const sacuvajRutu = napraviPisaca(KLJUC_RUTA);

const procitaj = async (kljuc) => {
  try {
    const tekst = await AsyncStorage.getItem(kljuc);
    return tekst ? JSON.parse(tekst) : null;
  } catch (err) {
    console.warn(`Greška pri čitanju (${kljuc}): `, err);
    return null;
  }
};

// Route saved before the app was closed; read once at startup (ucitajSve)
let sacuvanaRuta = null;
export const procitanaRuta = () => sacuvanaRuta;

// "Resetuj stanje" on the error screen: forget the saved state and screen, so
// the app starts fresh. The sending queue (db/redSlanja.js) is NOT touched,
// so records waiting to be sent to the database are never lost.
export async function resetujSacuvanoStanje() {
  sacuvanaRuta = null;
  await Promise.all([sacuvajStanje.obrisi(), sacuvajRutu.obrisi()]);
}

// Called once at startup, before anything is shown
export async function ucitajSve() {
  const [stanje, ruta] = await Promise.all([
    procitaj(KLJUC_STANJE),
    procitaj(KLJUC_RUTA),
  ]);
  sacuvanaRuta = ruta;
  return stanje;
}
