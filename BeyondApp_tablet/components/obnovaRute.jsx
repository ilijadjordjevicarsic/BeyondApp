import { useEffect, useRef } from "react";
import {
  router,
  usePathname,
  useGlobalSearchParams,
  useRootNavigationState,
} from "expo-router";
import { useStateContext } from "../db/state";
import { procitanaRuta, sacuvajRutu } from "../db/trajno";

// Screens to open (in order) to get back to the saved screen, but only if the
// data that screen needs is still there. Otherwise stay on the first screen.
const koraciDo = (ruta, state) => {
  if (!ruta?.pathname || ruta.pathname === "/") return [];
  const aktivan = (id) => state.radnici.some((r) => r.id == id);
  const radnikOk = !!state.trenutniRadnik && aktivan(state.trenutniRadnik.id);
  const lokacija = state.trenutnaLokacija;
  const push = (r) => ({ tip: "push", ruta: r });
  const radnici = push("/radniciPage");

  switch (ruta.pathname) {
    case "/radniciPage":
      return lokacija ? [radnici] : [];
    case "/odabirTaskova": {
      if (!lokacija) return [];
      // A worker on a pause stays on the list (tapping them asks to end it)
      const naPauzi = state.radnici.find(
        (r) => r.id == state.trenutniRadnik?.id,
      )?.pauza;
      return radnikOk && !naPauzi
        ? [radnici, push("/odabirTaskova")]
        : [radnici];
    }
    case "/krajRadnogVremena":
      if (!lokacija) return [];
      return aktivan(ruta.params?.id)
        ? [
            radnici,
            push({
              pathname: "/krajRadnogVremena",
              params: { id: ruta.params.id },
            }),
          ]
        : [radnici];
    // Magacin screens (opened from radniciPage)
    case "/magacin":
      return lokacija ? [radnici, push("/magacin")] : [];
    case "/ulazniMagacin":
    case "/izlazniMagacin":
      return lokacija
        ? [radnici, push("/magacin"), push(ruta.pathname)]
        : [];
    case "/unosRadnika":
      if (lokacija === "Teren") return [push("/unosRadnika")];
      return lokacija ? [radnici, push("/unosRadnika")] : [];
    // Commercial workers: their page replaces the first screen (as after login)
    case "/komercijalistaPage":
      return radnikOk ? [{ tip: "replace", ruta: "/komercijalistaPage" }] : [];
    case "/komTransport":
    case "/komKomAktivnosti":
      return radnikOk
        ? [{ tip: "replace", ruta: "/komercijalistaPage" }, push(ruta.pathname)]
        : [];
    default:
      return [];
  }
};

// After a crash / power loss the app reopens on the screen it was on.
// Remembers the current screen, and on start goes back to it.
const ObnovaRute = () => {
  const navigacija = useRootNavigationState();
  const pathname = usePathname();
  const params = useGlobalSearchParams();
  const { state } = useStateContext();
  const pokrenuto = useRef(false);
  const obnovljeno = useRef(false);

  // Once navigation is ready: open the saved screen
  useEffect(() => {
    if (!navigacija?.key || pokrenuto.current) return;
    pokrenuto.current = true;
    const koraci = koraciDo(procitanaRuta(), state);
    setTimeout(() => {
      koraci.forEach((k) =>
        k.tip === "replace" ? router.replace(k.ruta) : router.push(k.ruta),
      );
      obnovljeno.current = true;
    }, 0);
  }, [navigacija?.key]);

  // Remember every screen change (only after restoring, so the first screen
  // shown at start doesn't overwrite the saved one)
  useEffect(() => {
    if (obnovljeno.current) sacuvajRutu({ pathname, params });
  }, [pathname, JSON.stringify(params)]);

  return null;
};

export default ObnovaRute;
