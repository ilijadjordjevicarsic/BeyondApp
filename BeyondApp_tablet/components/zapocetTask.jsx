import { View, Pressable, StyleSheet, TextInput, Keyboard } from "react-native";
import { boje, font, radijus, razmak, senka, visina } from "../constants/theme";
import Dugme from "./dugme";
import { useEffect, useRef, useState } from "react";
import { DefaultText } from "./text";
import FiksniModal from "./fiksniModal";
import Kvacica from "./kvacica";
import Iks from "./iks";
import Brojac from "./brojac";
import IzborJedinice from "./izborJedinice";
import DugmeNastavi from "./dugmeNastavi";
import UbaciUPaketModal from "./ubaciUPaketModal";
import SadrzajPaketa from "./sadrzajPaketa";
import { zavrsenPaketnogTaska, zbirStavki, ukupnoKomada } from "../db/paketi";
import { dodajURed } from "../db/redSlanja";
import { promenaIzTaska } from "../db/magacin";
import { useStateContext } from "../db/state";
import { ACTIONS } from "../db/state";
import {
  formatTrajanje,
  napraviZavrsenTask,
  netoMs,
} from "../db/izvestaj";
import { uBroj, uKomade } from "../db/kolicina";

const ZapocetTask = (props) => {
  const { dispatch } = useStateContext();
  const [elapsed, setElapsed] = useState("00:00:00");
  const [modalVisible, setModalVisible] = useState(false);
  // Quantity is kept as text, so the field can be empty while typing
  const [kolicinaTekst, setKolicinaTekst] = useState("0");
  const [willBypassZero, setWillBypassZero] = useState(false);
  const [isZero, setIsZero] = useState(false);

  // Čišćenje etc.: no quantity, only time + which area was done
  const unosProstora = props.trenutniTask.nacinUnosa === "prostor";
  // Rad u vešeraju etc.: only time, nothing is entered at the end
  const samoVreme = props.trenutniTask.nacinUnosa === "vreme";
  // Pakovanje paketa: products are put in during the task ("Ubaci u paket");
  // at the end nothing is entered (quantity = what this worker put in)
  const paketni = props.trenutniTask.nacinUnosa === "paket";
  const [ubaci, setUbaci] = useState(false);
  const ubaceno = ukupnoKomada(zbirStavki(props.trenutniTask.uPaketu));
  const [prostor, setProstor] = useState("");
  const [greskaProstor, setGreskaProstor] = useState(false);

  // Unit: "kg" (decimals allowed when typed) or "kom" (whole pieces only).
  // Starts with the process unit.
  const [jedinica, setJedinica] = useState(
    props.trenutniTask.procesi?.[0]?.mernaJedinica === "kg" ? "kg" : "kom",
  );
  const kolicina = uBroj(kolicinaTekst);

  const izaberiJedinicu = (nova) => {
    setJedinica(nova);
    // Pieces are whole numbers: just drop the decimal
    if (nova === "kom") promeniKolicinu(uKomade(kolicinaTekst));
  };

  const promeniKolicinu = (tekst) => {
    setKolicinaTekst(tekst);
    setIsZero(false);
    setWillBypassZero(false);
  };

  const zatvori = () => {
    Keyboard.dismiss();
    setModalVisible(false);
  };

  const zavrsiTask = async () => {
    const zavrsenTask = paketni
      ? zavrsenPaketnogTaska(props.trenutniTask, new Date())
      : napraviZavrsenTask(
          props.trenutniTask,
          unosProstora || samoVreme ? 0 : kolicina,
          new Date(),
          unosProstora
            ? { prostor: prostor.trim() }
            : samoVreme
              ? {}
              : { jedinica },
        );
    // Prerada / Pakovanje: the finished amount goes into the Izlazni magacin
    const promena = promenaIzTaska(props.trenutniTask, zavrsenTask);
    // Stored on the device first (sent now, or later if there's no internet),
    // only then removed from the running tasks
    await dodajURed("task", zavrsenTask);
    if (promena) await dodajURed("magacinPromena", promena);
    dispatch({
      type: ACTIONS.TASK_END,
      trenutniTask: props.trenutniTask,
      zavrsenTask: zavrsenTask,
    });
    if (promena) dispatch({ type: ACTIONS.MAGACIN_PROMENA, promena });
    props.callback();
  };

  // The interval below always reads the latest task (it changes on a pause)
  const taskRef = useRef(props.trenutniTask);
  taskRef.current = props.trenutniTask;

  // Net time: stands still during the worker's pause
  const updateElapsed = () => {
    setElapsed(formatTrajanje(netoMs(taskRef.current) / 1000));
  };

  useEffect(() => {
    updateElapsed(); // run once immediately

    const timer = setInterval(updateElapsed, 1000); // then every second
    return () => clearInterval(timer);
  }, []);

  // Paused by hand (Pauziraj) or stopped by the worker's break
  const pauziran = !!props.trenutniTask.rucnoPauziran;
  const naPauzi = !!props.trenutniTask.pauzaOdMs;
  const kompaktno = !!props.kompaktno;

  const pauziraj = () =>
    dispatch({ type: ACTIONS.TASK_PAUZA, grupaId: props.trenutniTask.grupaId });
  // Tap: continue this one (the running one is paused)
  const nastavi = () =>
    dispatch({
      type: ACTIONS.TASK_NASTAVI,
      grupaId: props.trenutniTask.grupaId,
      radnikId: props.trenutniTask.radnikId,
    });
  // Held for 2s: continue this one AND keep the running one going
  const nastaviZajedno = () =>
    dispatch({
      type: ACTIONS.TASK_NASTAVI,
      grupaId: props.trenutniTask.grupaId,
      radnikId: props.trenutniTask.radnikId,
      zajedno: true,
    });

  return (
    // Tapping anywhere on the card stops the task, same as the button
    // (a package task: opens "Ubaci u paket")
    <Pressable
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.div,
        kompaktno && styles.divKompaktno,
        pauziran && styles.divPauziran,
        pressed && styles.divPritisnut,
      ]}
      onPress={() => (paketni ? setUbaci(true) : setModalVisible(true))}
    >
      {/* Green stripe = running, yellow = paused */}
      <View style={[styles.traka, naPauzi && { backgroundColor: boje.pauza }]} />

      {/* Name takes the remaining width and wraps, so time and buttons stay visible */}
      <View style={styles.opis}>
        <View style={[styles.oznaka, naPauzi && styles.oznakaPauza]}>
          <DefaultText
            style={[styles.oznakaTxt, naPauzi && { color: boje.pauzaTekst }]}
          >
            {pauziran ? "PAUZIRAN" : naPauzi ? "PAUZA" : "U TOKU"}
          </DefaultText>
        </View>
        <DefaultText style={[styles.naslov, kompaktno && styles.naslovKompaktno]}>
          {props.trenutniTask.taskIme}
        </DefaultText>
        <DefaultText style={styles.podnaslov}>
          {props.trenutniTask.sirovinaIme}
          {paketni ? `  ·  ubačeno: ${ubaceno} kom` : ""}
        </DefaultText>
      </View>
      <View style={styles.vreme}>
        <DefaultText
          style={[
            styles.tajmer,
            kompaktno && styles.tajmerKompaktno,
            naPauzi && { color: boje.tekstSporedni },
          ]}
        >
          {elapsed}
        </DefaultText>
      </View>
      {/* Pauziraj / Nastavi and Zaustavi side by side; a package task also
          has "Ubaci u paket" under them, as wide as both together */}
      <View style={[styles.fiksno, styles.dugmiciKolona]}>
        <View style={styles.dugmici}>
          {pauziran ? (
            <DugmeNastavi onPress={nastavi} onDrzi={nastaviZajedno} />
          ) : (
            <Dugme naslov="Pauziraj" varijanta="pauza" onPress={pauziraj} />
          )}
          <Dugme
            naslov="Zaustavi"
            varijanta="opasno"
            onPress={() => setModalVisible(true)}
          />
        </View>
        {paketni && (
          <Dugme
            naslov="Ubaci u paket"
            varijanta="primarna"
            onPress={() => setUbaci(true)}
            siroko
          />
        )}
      </View>

      <FiksniModal visible={modalVisible} onRequestClose={zatvori}>
        <View style={styles.modal}>
          <View style={styles.naslovIExitBtnView}>
            <DefaultText style={styles.modalTxt}>
              {unosProstora
                ? "Koji prostor je očišćen?"
                : samoVreme || paketni
                  ? "Završiti proces?"
                  : "Unesite količinu"}
            </DefaultText>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Zatvori"
              style={({ pressed }) => [
                styles.xBtnView,
                pressed && { backgroundColor: boje.plavaSvetla },
              ]}
              onPress={zatvori}
            >
              <Iks velicina={16} boja={boje.tekstSporedni} />
            </Pressable>
          </View>

          {paketni ? (
            // Package: this worker's part ends (the package stays open for
            // the others until "Finalno završi paket")
            <View style={styles.paketKraj}>
              <DefaultText style={styles.samoVremeIme}>
                {props.trenutniTask.sirovinaIme}
              </DefaultText>
              <DefaultText style={styles.samoVremeTrajanje}>{elapsed}</DefaultText>
              <DefaultText style={styles.paketNaslov}>Vi ste ubacili:</DefaultText>
              <SadrzajPaketa
                paket={{ unosi: [{ stavke: props.trenutniTask.uPaketu || [] }] }}
                prazno="Još ništa niste ubacili"
              />
            </View>
          ) : samoVreme ? (
            // Only time: show what is being finished and how long it took
            <View style={styles.samoVreme}>
              <DefaultText style={styles.samoVremeIme}>
                {props.trenutniTask.taskIme}
              </DefaultText>
              <DefaultText style={styles.samoVremeTrajanje}>{elapsed}</DefaultText>
            </View>
          ) : unosProstora ? (
            <View style={styles.prostorOkvir}>
              <TextInput
                style={[styles.prostorInput, greskaProstor && styles.prostorInputGreska]}
                value={prostor}
                onChangeText={(t) => {
                  setProstor(t);
                  setGreskaProstor(false);
                }}
                placeholder="npr. proizvodna hala, magacin, toalet..."
                placeholderTextColor={boje.tekstSporedni}
              />
              {greskaProstor && (
                <DefaultText style={styles.prostorGreska}>
                  Unesite koji prostor je očišćen.
                </DefaultText>
              )}
            </View>
          ) : (
          <>
          {/* Unit: kg or komad */}
          <IzborJedinice
            jedinica={jedinica}
            onChange={izaberiJedinicu}
            style={styles.jedinice}
          />

          {/* − / + (tap or hold) and the field; decimals only in kg */}
          <Brojac
            vrednost={kolicinaTekst}
            onChange={promeniKolicinu}
            decimale={jedinica === "kg"}
          />

          {isZero && (
            // The whole row is tappable (bigger target than the checkbox)
            <Pressable
              accessibilityRole="checkbox"
              accessibilityState={{ checked: willBypassZero }}
              onPress={() => setWillBypassZero(!willBypassZero)}
              style={styles.safetyNetView}
            >
              <View
                style={[styles.safetyNetBtn, willBypassZero && styles.safetyNetBtnDa]}
              >
                {willBypassZero && (
                  <Kvacica velicina={26} boja={boje.bela} />
                )}
              </View>
              <DefaultText style={styles.safetyNetTxt}>
                Da li ste sigurni da želite da unesete količinu 0?
              </DefaultText>
            </Pressable>
          )}
          </>
          )}

          <Dugme
            naslov="Završi proces"
            varijanta="potvrdi"
            veliko
            onPress={() => {
              if (samoVreme || paketni) {
                zatvori();
                zavrsiTask();
                return;
              }
              if (unosProstora) {
                // Only time + area: the area is required
                if (!prostor.trim()) {
                  setGreskaProstor(true);
                  return;
                }
                zatvori();
                zavrsiTask();
                return;
              }
              if (kolicina != 0) {
                zatvori();
                zavrsiTask();
              } else if (!isZero) {
                setIsZero(true);
              } else if (willBypassZero) {
                zatvori();
                zavrsiTask();
              }
            }}
            style={styles.closeBtn}
          />
        </View>
      </FiksniModal>

      {paketni && ubaci && (
        <UbaciUPaketModal
          paketId={props.trenutniTask.paketId}
          radnik={{
            id: props.trenutniTask.radnikId,
            ime: props.trenutniTask.radnikIme,
          }}
          visible={true}
          onZatvori={() => setUbaci(false)}
        />
      )}
    </Pressable>
  );
};
export default ZapocetTask;

const styles = StyleSheet.create({
  div: {
    width: "100%",
    minHeight: 112,
    marginBottom: razmak.m,
    paddingVertical: razmak.l,
    paddingLeft: razmak.xl + 8,
    paddingRight: razmak.l,
    backgroundColor: boje.povrsina,
    flexDirection: "row",
    alignItems: "center",
    borderRadius: radijus.m,
    borderWidth: 1,
    borderColor: boje.ivica,
    overflow: "hidden",
    ...senka,
  },
  divPritisnut: {
    backgroundColor: boje.plavaSvetla,
  },
  divKompaktno: {
    minHeight: 96,
    paddingVertical: razmak.m,
  },
  divPauziran: {
    backgroundColor: boje.pauzaSvetla,
    borderColor: boje.pauzaIvica,
  },
  naslovKompaktno: {
    fontSize: font.veliki + 2,
  },
  tajmerKompaktno: {
    fontSize: font.naslov,
  },
  dugmici: {
    flexDirection: "row",
    gap: razmak.m,
  },
  dugmiciKolona: {
    gap: razmak.m,
  },
  traka: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: 8,
    backgroundColor: boje.zelena,
  },
  opis: {
    flex: 1,
    flexShrink: 1,
    marginRight: razmak.xl,
  },
  oznaka: {
    alignSelf: "flex-start",
    backgroundColor: boje.zelenaSvetla,
    borderRadius: radijus.s,
    paddingHorizontal: razmak.m,
    paddingVertical: razmak.xs,
    marginBottom: razmak.s,
  },
  oznakaPauza: {
    backgroundColor: boje.pauzaSvetla,
  },
  oznakaTxt: {
    fontSize: font.mali,
    fontWeight: "700",
    color: boje.zelenaPritisnuta,
    letterSpacing: 1,
  },
  naslov: {
    fontSize: font.podnaslov,
    fontWeight: "700",
    color: boje.navy,
  },
  podnaslov: {
    fontSize: font.telo,
    color: boje.tekstSporedni,
    marginTop: razmak.xs,
  },
  vreme: {
    flexShrink: 0,
    marginRight: razmak.xl,
  },
  tajmer: {
    fontSize: font.broj,
    fontWeight: "700",
    color: boje.navy,
    fontVariant: ["tabular-nums"],
  },
  fiksno: {
    flexShrink: 0,
  },
  // Popup: everything centered
  modal: {
    width: "70%",
    maxWidth: 860,
    paddingVertical: razmak.xxxl,
    paddingHorizontal: razmak.xxl,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: boje.povrsina,
    borderRadius: radijus.l,
    ...senka,
  },
  naslovIExitBtnView: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
    minHeight: 46,
    marginBottom: razmak.xxl,
  },
  modalTxt: {
    fontSize: font.naslov,
    fontWeight: "700",
    color: boje.navy,
    textAlign: "center",
    paddingHorizontal: 72,
  },
  xBtnView: {
    position: "absolute",
    right: 0,
    width: 46,
    height: 46,
    borderRadius: radijus.pill,
    backgroundColor: boje.pozadina,
    alignItems: "center",
    justifyContent: "center",
  },
  jedinice: {
    marginBottom: razmak.xl,
  },
  samoVreme: {
    alignItems: "center",
  },
  paketKraj: {
    alignSelf: "stretch",
    alignItems: "stretch",
  },
  paketNaslov: {
    fontSize: font.telo,
    fontWeight: "700",
    color: boje.tekstSporedni,
    marginTop: razmak.l,
    marginBottom: razmak.s,
  },
  samoVremeIme: {
    fontSize: font.podnaslov,
    fontWeight: "600",
    color: boje.tekst,
    textAlign: "center",
  },
  samoVremeTrajanje: {
    fontSize: font.broj,
    fontWeight: "700",
    color: boje.navy,
    marginTop: razmak.s,
    fontVariant: ["tabular-nums"],
  },
  prostorOkvir: {
    alignSelf: "stretch",
  },
  prostorInput: {
    height: visina.unos,
    backgroundColor: boje.povrsina,
    borderWidth: 1,
    borderColor: boje.ivicaJaka,
    borderRadius: radijus.m,
    paddingHorizontal: razmak.l,
    paddingVertical: 0,
    fontSize: font.veliki,
    fontFamily: "Quicksand-Medium",
    color: boje.tekst,
  },
  prostorInputGreska: {
    borderColor: boje.crvena,
  },
  prostorGreska: {
    color: boje.crvena,
    fontSize: font.telo,
    fontWeight: "600",
    marginTop: razmak.s,
  },
  closeBtn: {
    marginTop: razmak.xxl,
    alignSelf: "center",
    minWidth: "60%",
  },
  safetyNetView: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: razmak.xl,
    paddingVertical: razmak.m,
    paddingHorizontal: razmak.l,
    borderRadius: radijus.m,
    backgroundColor: boje.crvenaSvetla,
  },
  safetyNetTxt: {
    color: boje.crvenaPritisnuta,
    fontSize: font.telo,
    fontWeight: "600",
    marginLeft: razmak.m,
    flexShrink: 1,
  },
  safetyNetBtn: {
    width: 44,
    height: 44,
    borderRadius: radijus.s,
    backgroundColor: boje.povrsina,
    borderColor: boje.crvena,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  safetyNetBtnDa: {
    backgroundColor: boje.crvena,
  },
});
