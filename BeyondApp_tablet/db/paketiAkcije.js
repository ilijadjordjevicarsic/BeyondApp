// "Finalno završi paket" (separate from db/paketi.js, which the state uses,
// so the state and this file don't import each other).
import { ACTIONS } from "./state";
import { dodajURed, sacekajSlanje } from "./redSlanja";
import {
  zavrsenPaketnogTaska,
  zapisPaketa,
  promeneMagacinaZaPaket,
} from "./paketi";

// Ends every worker's task for the package (each with what they put in),
// takes the contents out of the Izlazni magacin, saves the package and
// closes it. Everything is stored on the tablet first (sent now, or later
// without internet). Returns "poslato" / "sacuvano" (see db/redSlanja.js).
export async function finalnoZavrsiPaket(paket, trenutniTaskovi, dispatch) {
  const kraj = new Date();
  for (const task of trenutniTaskovi.filter((t) => t.paketId === paket.id)) {
    const zavrsen = zavrsenPaketnogTaska(task, kraj);
    await dodajURed("task", zavrsen);
    dispatch({ type: ACTIONS.TASK_END, trenutniTask: task, zavrsenTask: zavrsen });
  }
  for (const promena of promeneMagacinaZaPaket(paket)) {
    await dodajURed("magacinPromena", promena);
    dispatch({ type: ACTIONS.MAGACIN_PROMENA, promena });
  }
  const { slanje } = await dodajURed("paket", zapisPaketa(paket, kraj));
  dispatch({ type: ACTIONS.PAKET_ZATVORI, paketId: paket.id });
  return sacekajSlanje(slanje);
}
