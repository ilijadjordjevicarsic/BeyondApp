import { createContext, useContext, useEffect, useState } from "react";
import { useReducer } from "react";
import radnici from "./radnici";
import { vremeHMS, pregledSmene } from "./izvestaj";
import { ucitajSve, sacuvajStanje } from "./trajno";
import { pokreniSlanje } from "./redSlanja";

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
      // Only ONE active task per worker (a task can contain several processes
      // done at the same time, sharing one timer). Paused tasks don't count:
      // a task can be paused (TASK_PAUZA) to start a new one.
      if (
        state.trenutniTaskovi.some(
          (t) => t.radnikId === action.radnikId && !t.rucnoPauziran,
        )
      )
        return state;
      const sada = new Date();
      const procesi = action.procesi.map((p) => ({
        id: String(p.id),
        ime: p.ime,
        normativ: Number(p.normativ) || 0,
        // Process unit, else the product unit, else pieces
        mernaJedinica: p.mernaJedinica || action.mernaJedinica || "kom",
      }));
      return {
        ...state,
        trenutniTaskovi: [
          ...state.trenutniTaskovi,
          {
            grupaId: `${action.radnikId}-${sada.getTime()}`,
            radnikId: action.radnikId,
            radnikIme: action.radnikIme,
            sirovinaIme: action.sirovinaIme,
            kgPoKomadu: Number(action.kgPoKomadu) || 0,
            // "prostor": only time + which area (no quantity), e.g. Čišćenje
            nacinUnosa: action.nacinUnosa || "kolicina",
            procesi: procesi,
            // Kept for the screens that show a single id/name
            taskId: procesi[0].id,
            taskIme: procesi.map((p) => p.ime).join(" + "),
            pocetakTaska: vremeHMS(sada),
            pocetakMs: sada.getTime(),
            // Started while the worker is on a pause: timer waits for its end
            pauzaOdMs: state.radnici.find((r) => r.id == action.radnikId)
              ?.pauza
              ? sada.getTime()
              : null,
            pauzeMs: 0,
          },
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
        trenutniTaskovi: state.trenutniTaskovi.filter(
          (item) => item !== action.trenutniTask,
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
            ? { ...t, pauzaOdMs: sada.getTime() }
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
                ...t,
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
            ? { ...t, rucnoPauziran: true, pauzaOdMs: t.pauzaOdMs ?? sada }
            : t,
        ),
      };
    }
    case ACTIONS.TASK_NASTAVI: {
      // Continue a paused task. Only one task can be active, so the worker's
      // other active task (if any) is paused at the same moment.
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
              ...t,
              rucnoPauziran: false,
              pauzeMs:
                (t.pauzeMs || 0) + (t.pauzaOdMs ? sada - t.pauzaOdMs : 0),
              pauzaOdMs: null,
            };
          }
          if (!t.rucnoPauziran)
            return { ...t, rucnoPauziran: true, pauzaOdMs: t.pauzaOdMs ?? sada };
          return t;
        }),
      };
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
