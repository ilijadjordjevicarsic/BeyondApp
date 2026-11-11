import { View, Pressable, StyleSheet, TextInput, Keyboard } from "react-native";
import { boje, font, radijus, razmak, senka, visina } from "../constants/theme";
import Dugme from "./dugme";
import { useEffect, useRef, useState } from "react";
import { DefaultText } from "./text";
import FiksniModal from "./fiksniModal";
import { dodajURed } from "../db/redSlanja";
import { useStateContext } from "../db/state";
import { ACTIONS } from "../db/state";
import {
  formatTrajanje,
  napraviZavrsenTask,
  netoMs,
} from "../db/izvestaj";

const VISINA_KONTROLE = 72; // - / input / + all have the same height (big for older users)

// Keep digits only and drop leading zeros ("05" -> "5"), but allow "" while typing
const ocistiKolicinu = (tekst) =>
  tekst.replace(/[^0-9]/g, "").replace(/^0+(?=\d)/, "");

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
  const [prostor, setProstor] = useState("");
  const [greskaProstor, setGreskaProstor] = useState(false);

  const kolicina = parseInt(kolicinaTekst, 10) || 0;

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
    const zavrsenTask = napraviZavrsenTask(
      props.trenutniTask,
      unosProstora ? 0 : kolicina,
      new Date(),
      unosProstora ? { prostor: prostor.trim() } : {},
    );
    // Stored on the device first (sent now, or later if there's no internet),
    // only then removed from the running tasks
    await dodajURed("task", zavrsenTask);
    dispatch({
      type: ACTIONS.TASK_END,
      trenutniTask: props.trenutniTask,
      zavrsenTask: zavrsenTask,
    });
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
  const nastavi = () =>
    dispatch({
      type: ACTIONS.TASK_NASTAVI,
      grupaId: props.trenutniTask.grupaId,
      radnikId: props.trenutniTask.radnikId,
    });

  return (
    // Tapping anywhere on the card stops the task, same as the button
    <Pressable
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.div,
        kompaktno && styles.divKompaktno,
        pauziran && styles.divPauziran,
        pressed && styles.divPritisnut,
      ]}
      onPress={() => setModalVisible(true)}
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
      <View style={[styles.fiksno, styles.dugmici]}>
        {pauziran ? (
          <Dugme naslov="Nastavi" varijanta="potvrdi" onPress={nastavi} />
        ) : (
          <Dugme naslov="Pauziraj" varijanta="pauza" onPress={pauziraj} />
        )}
        <Dugme
          naslov="Zaustavi"
          varijanta="opasno"
          onPress={() => setModalVisible(true)}
        />
      </View>

      <FiksniModal visible={modalVisible} onRequestClose={zatvori}>
        <View style={styles.modal}>
          <View style={styles.naslovIExitBtnView}>
            <DefaultText style={styles.modalTxt}>
              {unosProstora
                ? "Koji prostor je očišćen?"
                : "Unesite količinu u komadima"}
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
              <DefaultText style={styles.xBtnText}>✕</DefaultText>
            </Pressable>
          </View>

          {unosProstora ? (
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
          <View id="counter" style={styles.brojac}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Smanji"
              onPress={() => {
                if (kolicina > 0) promeniKolicinu(String(kolicina - 1));
              }}
              style={({ pressed }) => [
                styles.counterBtn,
                styles.counterLevo,
                pressed && { backgroundColor: boje.primarnaPritisnuta },
              ]}
            >
              <DefaultText style={styles.counterTxt}>−</DefaultText>
            </Pressable>
            <TextInput
              style={styles.input}
              value={kolicinaTekst}
              onChangeText={(t) => promeniKolicinu(ocistiKolicinu(t))}
              // Empty field becomes 0 only once typing is done
              onBlur={() => {
                if (kolicinaTekst === "") setKolicinaTekst("0");
              }}
              placeholder="0"
              placeholderTextColor={boje.tekstSporedni}
              keyboardType="number-pad"
              selectTextOnFocus={true}
              maxLength={6}
            />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Povećaj"
              onPress={() => promeniKolicinu(String(kolicina + 1))}
              style={({ pressed }) => [
                styles.counterBtn,
                styles.counterDesno,
                pressed && { backgroundColor: boje.primarnaPritisnuta },
              ]}
            >
              <DefaultText style={styles.counterTxt}>+</DefaultText>
            </Pressable>
          </View>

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
                  <DefaultText style={styles.tick}>✓</DefaultText>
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
  xBtnText: {
    color: boje.tekstSporedni,
    fontSize: font.veliki + 2,
    fontWeight: "700",
  },
  brojac: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    height: VISINA_KONTROLE,
  },
  input: {
    height: VISINA_KONTROLE,
    width: 200,
    paddingVertical: 0,
    paddingHorizontal: razmak.m,
    backgroundColor: boje.povrsina,
    borderTopWidth: 2,
    borderBottomWidth: 2,
    borderColor: boje.primarna,
    textAlign: "center",
    textAlignVertical: "center",
    includeFontPadding: false,
    fontSize: font.broj,
    fontFamily: "Quicksand-Bold",
    color: boje.navy,
  },
  counterBtn: {
    backgroundColor: boje.primarna,
    height: VISINA_KONTROLE,
    width: VISINA_KONTROLE,
    justifyContent: "center",
    alignItems: "center",
  },
  counterLevo: {
    borderTopLeftRadius: radijus.m,
    borderBottomLeftRadius: radijus.m,
  },
  counterDesno: {
    borderTopRightRadius: radijus.m,
    borderBottomRightRadius: radijus.m,
  },
  counterTxt: {
    fontSize: font.broj,
    fontWeight: "700",
    color: boje.bela,
    textAlign: "center",
    textAlignVertical: "center",
    includeFontPadding: false,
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
  tick: {
    color: boje.bela,
    fontSize: font.veliki,
    fontWeight: "700",
    textAlign: "center",
  },
});
