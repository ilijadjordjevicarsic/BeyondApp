import { useEffect } from "react";
import { usePathname } from "expo-router";
import * as ScreenOrientation from "expo-screen-orientation";
import { useStateContext } from "../db/state";

const { OrientationLock } = ScreenOrientation;

// Orientation the app started with, restored when leaving Niš: landscape in
// the installed app (app.json "orientation"), free rotation in Expo Go.
let pocetna = null; // { lock, platforma }

const procitajPocetnu = async () => {
  if (pocetna) return pocetna;
  pocetna = {
    lock: await ScreenOrientation.getOrientationLockAsync(),
    platforma: await ScreenOrientation.getPlatformOrientationLockAsync(),
  };
  return pocetna;
};

const vratiPocetnu = async () => {
  const { lock, platforma } = await procitajPocetnu();
  if (lock !== OrientationLock.OTHER && lock !== OrientationLock.UNKNOWN)
    await ScreenOrientation.lockAsync(lock);
  // An Android setting without a named lock: restore the raw value
  else if (platforma)
    await ScreenOrientation.lockPlatformAsync({
      screenOrientationConstantAndroid: platforma,
    });
};

// In Niš (production) turning the tablet doesn't rotate the screen: it stays
// in landscape (either landscape side). On the location screen and in Teren
// the app's normal orientation is restored.
const ZakljucavanjeEkrana = () => {
  const { state } = useStateContext();
  const pathname = usePathname();
  const uNisu = state.trenutnaLokacija === "Nis" && pathname !== "/";

  useEffect(() => {
    (async () => {
      try {
        // Read the starting orientation before the first lock changes it
        await procitajPocetnu();
        if (uNisu) await ScreenOrientation.lockAsync(OrientationLock.LANDSCAPE);
        else await vratiPocetnu();
      } catch (err) {
        console.warn("Zaključavanje ekrana: ", err);
      }
    })();
  }, [uNisu]);

  return null;
};

export default ZakljucavanjeEkrana;
