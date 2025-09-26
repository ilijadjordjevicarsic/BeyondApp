import { createContext, useContext } from "react";
import { useReducer } from "react";
import radnici from "./radnici";
import { Timestamp } from "firebase/firestore";
import {
  dodajNoviTransport,
  dodajRadnoVreme,
  dodajZavrsenTask,
} from "./backend";
import { dodajNovuAktivnosti } from "./backend";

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
};

const StateContext = createContext();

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
      let osoba = state.radnici.find((item) => item.id == action.id);
      let d = new Date();
      let h = d.getHours(),
        m = d.getMinutes(),
        s = d.getSeconds();
      if (h < 10) h = "0" + h;
      if (m < 10) m = "0" + m;
      if (s < 10) s = "0" + s;

      osoba = {
        ...osoba,
        kraj: h + ":" + m + ":" + s,
      };
      if (action.komercijalista)
        osoba = {
          ...osoba,
          zavrsna_lokacija: action.zavrsna_lokacija,
          pocetna_lokacija: state.trenutniRadnik.pocetna_lokacija,
          komercijalista: true,
        };
      dodajRadnoVreme(osoba);
      let temp = state.radnici.filter((item) => item.id !== action.id);
      let tempState = { ...state, radnici: temp, trenutniRadnik: undefined };
      // TODO dodati da se zavrsi proces kada se zavrsi radno vreme
      return tempState;
    }
    case ACTIONS.TASK_START: {
      state.lastActionResult = null;
      let flag = 0;
      if (state.trenutniTaskovi.length !== 0) {
        flag = 1;
        state.trenutniTaskovi.map((task) => {
          if (
            task.taskId === action.taskId &&
            task.radnikId === action.radnikId
          )
            flag = 0;
        });
        if (flag == [0]) {
          lastActionResult = -1;
          return state;
        }
      }
      let d = new Date();
      let h = d.getHours(),
        m = d.getMinutes(),
        s = d.getSeconds();
      if (h < 10) h = "0" + h;
      if (m < 10) m = "0" + m;
      if (s < 10) s = "0" + s;
      let temp = {
        ...state,
        trenutniTaskovi: [
          ...state.trenutniTaskovi,
          {
            radnikId: action.radnikId,
            radnikIme: action.radnikIme,
            pocetakTaska: h + ":" + m + ":" + s,
            pocetakSat: h,
            pocetakMinut: m,
            taskId: action.taskId,
            sirovinaIme: action.sirovinaIme,
            taskIme: action.taskIme,
          },
        ],
      };
      return temp;
    }
    case ACTIONS.ENTER_TASK: {
      let temp = { ...state, trenutniRadnik: action.trenutniRadnik };
      return temp;
    }
    case ACTIONS.TASK_END: {
      dodajZavrsenTask(action.trenutniTask, action.number);
      let temp = state.trenutniTaskovi.filter(
        (item) => item != action.trenutniTask
      );
      let tempState = { ...state, trenutniTaskovi: temp };
      return tempState;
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
      let d = new Date();
      let h = d.getHours(),
        m = d.getMinutes(),
        s = d.getSeconds();
      if (h < 10) h = "0" + h;
      if (m < 10) m = "0" + m;
      if (s < 10) s = "0" + s;
      let tempData = {
        ...state,
        transport: {
          ...state.transport,
          ...action.data,
          kraj_transporta: h + ":" + m + ":" + s,
        },
      };
      dodajNoviTransport(tempData);
      tempData = { ...tempData, transport: undefined };
      return tempData;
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
      let d = new Date();
      let h = d.getHours(),
        m = d.getMinutes(),
        s = d.getSeconds();
      if (h < 10) h = "0" + h;
      if (m < 10) m = "0" + m;
      if (s < 10) s = "0" + s;
      let tempData = {
        ...state,
        komAktivnosti: {
          ...state.komAktivnosti,
          ...action.data,
          kraj_aktivnosti: h + ":" + m + ":" + s,
        },
      };
      dodajNovuAktivnosti(tempData);
      tempData = { ...tempData, komAktivnosti: undefined };
      return tempData;
    }
    default:
      throw new Error("Unhandled action type: " + action.type);
  }
};
const initState = {
  radnici: [],
  trenutniTaskovi: [],
  trenutnaLokacija: null,
  lastActionResult: null,
  transport: null,
  komAktivnosti: false,
};

const StateManager = (props) => {
  const [state, dispatch] = useReducer(reducer, initState);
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
