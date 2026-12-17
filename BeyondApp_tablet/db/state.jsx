import { createContext, useContext, useEffect, useState } from "react";
import { useReducer } from "react";
import radnici from "./radnici";
import {
  vremeHMS,
  pregledSmene,
  zaustaviInterval,
  pokreniInterval,
} from "./izvestaj";
import { ucitajSve, sacuvajStanje } from "./trajno";
import { pokreniSlanje } from "./redSlanja";
import { prazanMagacin, primeniPromenu, primeniPopis } from "./magacin";
import { paketniTask } from "./paketi";

export const ACTIONS = {
  RV_START: "rv_start",
  RV_END: "rv_end",
  TASK_START: "task_start",
  TASK_END: "task_end",
  TRANSPORT_START: "transport_start",
  TRANSPORT_END: "transport_end",
  KOMAKTIVNOSTI_START: "komaktivnosti_start",
  KOMAKTIVNOSTI_END: "komaktivnosti_end",
  ENTER_TASK: "enter_task",
  CHANGE_LOCATION: "change_location",
  UCITAJ_STANJE: "ucitaj_stanje",
  PAUZA_START: "pauza_start",
  PAUZA_END: "pauza_end",
  TASK_PAUZA: "task_pauza",
  TASK_NASTAVI: "task_nastavi",
  MAGACIN_PROMENA: "magacin_promena",
  MAGACIN_POPIS: "magacin_popis",
  MAGACIN_UCITAJ: "magacin_ucitaj",
  PAKET_ZAPOCNI: "paket_zapocni",
  PAKET_UBACI: "paket_ubaci",
  PAKET_ZATVORI: "paket_zatvori",
};

const StateContext = createContext();

// Builds the finished-shift record that dodajRadnoVreme saves.
// opcije: { id, komercijalista, zavrsna_lokacija, haccp: { dokumentacija, komentar } }
export const napraviZavrsenuSmenu = (state, opcije) => {
  const sada = new Date();
  const radnik = state.radnici.find((item) => item.id == opcije.id) || {};
  // Pauses (a pause still in progress ends now) and time totals
  const pregled = pregledSmene(
    radnik,
    (state.zavrseniTaskovi || []).filter((t) => t.radnikId == opcije.id),
    state.trenutniTaskovi.filter((t) => t.radnikId == opcije.id),
    sada.getTime(),
  );
  let osoba = {
    ...radnik,
    kraj: vremeHMS(sada),
    trajanjeSekundi: pregled.ukupno,
    naProcesimaSekundi: pregled.naProcesima,
    naPauziSekundi: pregled.naPauzi,
    vanSekundi: pregled.van,
    pauze: pregled.pauze.map((p) => ({
      od: p.od,
      do: p.do,
      trajanjeSekundi: p.trajanjeSekundi,
    })),
  };
  // HACCP answer from the end-of-shift report (krajRadnogVremena.jsx)
  if (opcije.haccp)
    osoba = {
      ...osoba,
      haccp_dokumentacija: opcije.haccp.dokumentacija,
      haccp_komentar: opcije.haccp.komentar,
    };
  if (opcije.komercijalista)
    osoba = {
      ...osoba,
      zavrsna_lokacija: opcije.zavrsna_lokacija,
      pocetna_lokacija:
        radnik.pocetna_lokacija ??
        (state.trenutniRadnik?.id == opcije.id
          ? state.trenutniRadnik?.pocetna_lokacija
          : undefined),
      komercijalista: true,
    };
  return osoba;
};

// New running task. podaci: { radnikId, radnikIme, sirovinaIme, proizvodId,
// kgPoKomadu, mernaJedinica, nacinUnosa, procesi, paketId?, primalac? }
const napraviTask = (state, podaci, sada) => {
  const naPauzi = !!state.radnici.find((r) => r.id == podaci.radnikId)?.pauza;
  const procesi = podaci.procesi.map((p) => ({
    id: String(p.id),
    ime: p.ime,
    normativ: Number(p.normativ) || 0,
    // Process unit, else the product unit, else pieces
    mernaJedinica: p.mernaJedinica || podaci.mernaJedinica || "kom",
  }));
  return {
    grupaId: `${podaci.radnikId}-${sada.getTime()}`,
    radnikId: podaci.radnikId,
    radnikIme: podaci.radnikIme,
    sirovinaIme: podaci.sirovinaIme,
    // Product id: a finished Prerada / Pakovanje task adds its quantity to
    // the Izlazni magacin (db/magacin.js)
    proizvodId:
      podaci.proizvodId !== undefined && podaci.proizvodId !== null
        ? String(podaci.proizvodId)
        : undefined,
    kgPoKomadu: Number(podaci.kgPoKomadu) || 0,
    // "prostor": time + which area (Čišćenje), "vreme": only time,
    // "paket": a package (Pakovanje paketa), else a quantity
    nacinUnosa: podaci.nacinUnosa || "kolicina",
    procesi: procesi,
    // Kept for the screens that show a single id/name
    taskId: procesi[0].id,
    taskIme: procesi.map((p) => p.ime).join(" + "),
    pocetakTaska: vremeHMS(sada),
    pocetakMs: sada.getTime(),
    // Started while the worker is on a pause: timer waits for its end
    pauzaOdMs: naPauzi ? sada.getTime() : null,
    pauzeMs: 0,
    // Running stretches (db/izvestaj.js), so overlapping processes are
    // counted once in the shift overview
    intervali: [],
    aktivnoOdMs: naPauzi ? null : sada.getTime(),
    // Package task: which package, and what this worker put in it
    ...(podaci.paketId
      ? { paketId: podaci.paketId, primalac: podaci.primalac, uPaketu: [] }
      : {}),
  };
};

export const reducer = (state, action) => {
  switch (action.type) {
    case ACTIONS.RV_START: {
      let osoba = radnici.find((item) => item.id == action.id);
      let d = new Date();
      let h = d.getHours(),
        m = d.getMinutes(),
        s = d.getSeconds();
      if (h < 10) h = "0" + h;
      if (m < 10) m = "0" + m;
      if (s < 10) s = "0" + s;
      let temp = {
        ...state,
        radnici: [
          ...state.radnici,
          {
            id: osoba.id,
            ime: osoba.ime,
            pocetak: h + ":" + m + ":" + s,
            pocetakMs: d.getTime(),
            // Kept with the worker (not only on trenutniRadnik), so it isn't
            // lost when another commercial worker logs in on the same tablet
            ...(action.komercijalista
              ? { pocetna_lokacija: action.pocetna_lokacija }
              : {}),
          },
        ],
      };
      if (action.komercijalista)
        temp = {
          ...temp,
          trenutniRadnik: {
            ...osoba,
            pocetna_lokacija: action.pocetna_lokacija,
          },
        };
      temp.radnici.sort((a, b) => a.ime.localeCompare(b.ime));
      return temp;
    }
    case ACTIONS.RV_END: {
      // The shift is saved by the screen (napraviZavrsenuSmenu +
      // dodajRadnoVreme, with the "Slanje podataka" popup); here we only
      // remove the worker from the current state.
      let temp = state.radnici.filter((item) => item.id !== action.id);
      let tempState = {
        ...state,
        radnici: temp,
        trenutniRadnik: undefined,
        // The day's report for this worker is done
        zavrseniTaskovi: (state.zavrseniTaskovi || []).filter(
          (item) => item.radnikId != action.id,
        ),
      };
      // TODO dodati da se zavrsi proces kada se zavrsi radno vreme
      return tempState;
    }
    case ACTIONS.TASK_START: {
      // Only ONE active task per worker when starting (a task can contain
      // several processes done at the same time, sharing one timer). Paused
      // tasks don't count: a task can be paused (TASK_PAUZA) to start a new
      // one. Afterwards a paused one can run alongside (TASK_NASTAVI zajedno).
      if (
        state.trenutniTaskovi.some(
          (t) => t.radnikId === action.radnikId && !t.rucnoPauziran,
        )
      )
        return state;
      return {
        ...state,
        trenutniTaskovi: [
          ...state.trenutniTaskovi,
          napraviTask(state, action, new Date()),
        ],
      };
    }
    case ACTIONS.ENTER_TASK: {
      let temp = { ...state, trenutniRadnik: action.trenutniRadnik };
      return temp;
    }
    case ACTIONS.TASK_END: {
      // action.zavrsenTask comes from napraviZavrsenTask (db/izvestaj.js);
      // the caller also sends it to the database (dodajZavrsenTask).
      return {
        ...state,
        // By grupaId too: the task object may have been replaced meanwhile
        trenutniTaskovi: state.trenutniTaskovi.filter(
          (item) =>
            item !== action.trenutniTask &&
            !(
              action.trenutniTask?.grupaId &&
              item.grupaId === action.trenutniTask.grupaId
            ),
        ),
        zavrseniTaskovi: [
          ...(state.zavrseniTaskovi || []),
          action.zavrsenTask,
        ],
      };
    }
    case ACTIONS.CHANGE_LOCATION: {
      let tempState = { ...state, trenutnaLokacija: action.location };
      return tempState;
    }
    case ACTIONS.TRANSPORT_START: {
      let d = new Date();
      let h = d.getHours(),
        m = d.getMinutes(),
        s = d.getSeconds();
      if (h < 10) h = "0" + h;
      if (m < 10) m = "0" + m;
      if (s < 10) s = "0" + s;
      let tempState = {
        ...state,
        transport: {
          ...action.data,
          pocetak_transporta: h + ":" + m + ":" + s,
        },
      };
      return tempState;
    }
    case ACTIONS.TRANSPORT_END: {
      // The data is sent from komTransport.jsx (so the screen can wait for it
      // and show a popup); here we only clear the finished transport.
      return { ...state, transport: undefined };
    }
    case ACTIONS.KOMAKTIVNOSTI_START: {
      let d = new Date();
      let h = d.getHours(),
        m = d.getMinutes(),
        s = d.getSeconds();
      if (h < 10) h = "0" + h;
      if (m < 10) m = "0" + m;
      if (s < 10) s = "0" + s;
      let tempState = {
        ...state,
        komAktivnosti: {
          ...action.data,
          pocetak_aktivnosti: h + ":" + m + ":" + s,
        },
      };
      return tempState;
    }
    case ACTIONS.KOMAKTIVNOSTI_END: {
      // The data is sent from komKomAktivnosti.jsx (so the screen can wait for
      // it and show a popup); here we only clear the finished activity.
      return { ...state, komAktivnosti: undefined };
    }
    case ACTIONS.PAUZA_START: {
      // Worker goes on a break; their running task's timer stops too
      const sada = new Date();
      return {
        ...state,
        radnici: state.radnici.map((r) =>
          r.id == action.id && !r.pauza
            ? { ...r, pauza: { odMs: sada.getTime(), od: vremeHMS(sada) } }
            : r,
        ),
        trenutniTaskovi: state.trenutniTaskovi.map((t) =>
          t.radnikId == action.id && !t.pauzaOdMs
            ? { ...zaustaviInterval(t, sada.getTime()), pauzaOdMs: sada.getTime() }
            : t,
        ),
      };
    }
    case ACTIONS.PAUZA_END: {
      // Break over: saved in the worker's list of pauses, task timer continues
      const sada = new Date();
      const ms = sada.getTime();
      return {
        ...state,
        radnici: state.radnici.map((r) =>
          r.id == action.id && r.pauza
            ? {
                ...r,
                pauza: null,
                pauze: [
                  ...(r.pauze || []),
                  {
                    odMs: r.pauza.odMs,
                    doMs: ms,
                    od: r.pauza.od,
                    do: vremeHMS(sada),
                  },
                ],
              }
            : r,
        ),
        trenutniTaskovi: state.trenutniTaskovi.map((t) =>
          // Tasks paused by hand stay paused after the worker's break
          t.radnikId == action.id && t.pauzaOdMs && !t.rucnoPauziran
            ? {
                ...pokreniInterval(t, ms),
                pauzeMs: (t.pauzeMs || 0) + (ms - t.pauzaOdMs),
                pauzaOdMs: null,
              }
            : t,
        ),
      };
    }
    case ACTIONS.TASK_PAUZA: {
      // Pause one task by hand: its timer stops, a new task can be started
      const sada = Date.now();
      return {
        ...state,
        trenutniTaskovi: state.trenutniTaskovi.map((t) =>
          t.grupaId === action.grupaId && !t.rucnoPauziran
            ? {
                ...zaustaviInterval(t, sada),
                rucnoPauziran: true,
                pauzaOdMs: t.pauzaOdMs ?? sada,
              }
            : t,
        ),
      };
    }
    case ACTIONS.TASK_NASTAVI: {
      // Continue a paused task. Normally the worker's other running task is
      // paused at the same moment. With action.zajedno (Nastavi held for 2s)
      // the others keep running: both processes count time at the same time.
      const sada = Date.now();
      const radnikNaPauzi = state.radnici.find(
        (r) => r.id == action.radnikId,
      )?.pauza;
      return {
        ...state,
        trenutniTaskovi: state.trenutniTaskovi.map((t) => {
          if (t.radnikId != action.radnikId) return t;
          if (t.grupaId === action.grupaId) {
            // Worker still on a break: the timer continues when the break ends
            if (radnikNaPauzi) return { ...t, rucnoPauziran: false };
            return {
              ...pokreniInterval(t, sada),
              rucnoPauziran: false,
              pauzeMs:
                (t.pauzeMs || 0) + (t.pauzaOdMs ? sada - t.pauzaOdMs : 0),
              pauzaOdMs: null,
            };
          }
          if (!t.rucnoPauziran && !action.zajedno)
            return {
              ...zaustaviInterval(t, sada),
              rucnoPauziran: true,
              pauzaOdMs: t.pauzaOdMs ?? sada,
            };
          return t;
        }),
      };
    }
    case ACTIONS.MAGACIN_PROMENA: {
      // Izlazni magacin: amount added / taken away (finished task, or a
      // change made by hand). The same change is sent to the database.
      return {
        ...state,
        magacin: primeniPromenu(state.magacin, action.promena),
      };
    }
    case ACTIONS.MAGACIN_POPIS: {
      // Novi popis magacina: the counted items replace the whole stock
      return { ...state, magacin: primeniPopis(state.magacin, action.popis) };
    }
    case ACTIONS.MAGACIN_UCITAJ: {
      // Current stock read from the database (izlazniMagacin.jsx)
      return {
        ...state,
        magacin: {
          ...prazanMagacin,
          ...state.magacin,
          stanje: action.magacin.stanje,
          popisMs: action.magacin.popisMs,
        },
      };
    }
    case ACTIONS.PAKET_ZAPOCNI: {
      // A worker starts packing (Pakovanje paketa in Ostalo): the package is
      // created if it's new (action.paket with a new id), and the worker gets
      // their own running task for it
      const sada = new Date();
      const paketi = { ...(state.paketi || {}) };
      const paket = paketi[action.paket.id] ?? {
        ...action.paket,
        pocetakMs: sada.getTime(),
        pocetak: vremeHMS(sada),
        unosi: [],
      };
      paketi[paket.id] = paket;
      const vecPakuje = state.trenutniTaskovi.some(
        (t) => t.paketId === paket.id && t.radnikId == action.radnik.id,
      );
      const imaAktivan = state.trenutniTaskovi.some(
        (t) => t.radnikId == action.radnik.id && !t.rucnoPauziran,
      );
      if (vecPakuje || imaAktivan) return { ...state, paketi };
      return {
        ...state,
        paketi,
        trenutniTaskovi: [
          ...state.trenutniTaskovi,
          napraviTask(state, paketniTask(paket, action.radnik), sada),
        ],
      };
    }
    case ACTIONS.PAKET_UBACI: {
      // Products put into a package by one or more workers: added to the
      // package, and to each worker's task for it. A worker without a task
      // for this package gets one (running alongside whatever they do).
      const paket = state.paketi?.[action.paketId];
      if (!paket || !action.stavke?.length || !action.radnici?.length)
        return state;
      const sada = new Date();
      const taskovi = [...state.trenutniTaskovi];
      action.radnici.forEach((r) => {
        const i = taskovi.findIndex(
          (t) => t.paketId === paket.id && t.radnikId == r.id,
        );
        if (i >= 0)
          taskovi[i] = {
            ...taskovi[i],
            uPaketu: [...(taskovi[i].uPaketu || []), ...action.stavke],
          };
        else
          taskovi.push({
            ...napraviTask(state, paketniTask(paket, r), sada),
            uPaketu: [...action.stavke],
          });
      });
      return {
        ...state,
        trenutniTaskovi: taskovi,
        paketi: {
          ...state.paketi,
          [paket.id]: {
            ...paket,
            unosi: [
              ...(paket.unosi || []),
              {
                stavke: action.stavke,
                radnici: action.radnici,
                ms: sada.getTime(),
                vreme: vremeHMS(sada),
              },
            ],
          },
        },
      };
    }
    case ACTIONS.PAKET_ZATVORI: {
      // Package finished (db/paketiAkcije.js already ended the tasks)
      const paketi = { ...(state.paketi || {}) };
      delete paketi[action.paketId];
      return { ...state, paketi };
    }
    case ACTIONS.UCITAJ_STANJE: {
      // State saved on the device before the app was closed (db/trajno.js)
      return { ...initState, ...action.stanje };
    }
    default:
      throw new Error("Unhandled action type: " + action.type);
  }
};
const initState = {
  radnici: [],
  trenutniTaskovi: [],
  zavrseniTaskovi: [], // finished today, per worker, for the end-of-shift report
  trenutnaLokacija: null,
  lastActionResult: null,
  transport: null,
  komAktivnosti: false,
  // Izlazni magacin (db/magacin.js); also kept in the database
  magacin: prazanMagacin,
  // Open packages (db/paketi.js), shared by all workers on the tablet
  paketi: {},
};

const StateManager = (props) => {
  const [state, dispatch] = useReducer(reducer, initState);
  const [ucitano, setUcitano] = useState(false);

  // On start: load the state saved before the app was closed, and start the
  // sending queue (retries everything that wasn't sent yet)
  useEffect(() => {
    ucitajSve().then((sacuvano) => {
      if (sacuvano) dispatch({ type: ACTIONS.UCITAJ_STANJE, stanje: sacuvano });
      setUcitano(true);
      pokreniSlanje();
    });
  }, []);

  // Save every change right away (crash / power loss safe)
  useEffect(() => {
    if (ucitano) sacuvajStanje(state);
  }, [state, ucitano]);

  // Nothing is shown until the saved state is loaded (a split second)
  if (!ucitano) return null;

  return (
    <StateContext.Provider value={{ state, dispatch }}>
      {props.children}
    </StateContext.Provider>
  );
};

export const useStateContext = () => {
  return useContext(StateContext);
};

export default StateManager;
