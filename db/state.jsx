import { createContext, useContext } from "react";
import { useReducer } from "react";
import radnici from "./radnici";
import { Timestamp } from "firebase/firestore";
import { dodajRadnoVreme } from "./backend";

export const ACTIONS = {
  RV_START: "rv_start",
  RV_END: "rv_end",
  TASK_START: "task_start",
  TASK_END: "task_end",
  ENTER_TASK: "enter_task",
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
      console.log(temp.radnici);
      temp.radnici.sort((a, b) => a.ime.localeCompare(b.ime));
      console.log(temp.radnici);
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
      dodajRadnoVreme(osoba);
      let temp = state.radnici.filter((item) => item.id !== action.id);
      let tempState = { ...state, radnici: temp };
      // TODO dodati da se zavrsi proces kada se zavrsi radno vreme
      return tempState;
    }
    case ACTIONS.TASK_START: {
      if (state.trenutniTaskovi === undefined) return -1;
      let flag = 1;
      flag = state.trenutniTaskovi.map((task) => {
        if (task.taskID == action.taskID) return 0;
      });
      if (flag == 0) {
        return -1;
      }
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
        trenutniTaskovi: [
          ...state.trenutniTaskovi,
          {
            id: osoba.id,
            pocetak: h + ":" + m + ":" + s,
            taskId: action.taskId,
            taskIme: action.taskIme,
          },
        ],
      };
      temp.taskovi.sort((a, b) => a.id.localeCompare(b.id));
      return temp;
    }
    // case ACTIONS.TASK_END: {
    //   return;
    // }
    case ACTIONS.ENTER_TASK: {
      let temp = { ...state, trenutniRadnik: action.trenutniRadnik };
      return temp;
    }
    default:
      throw new Error("Unhandled action type: " + action.type);
  }
};
const initState = {
  radnici: [],
  tasks: [],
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
