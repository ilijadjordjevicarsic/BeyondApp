import { View, Pressable, StyleSheet, TextInput, Keyboard } from "react-native";
import { Colors } from "../constants/colors";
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

const VISINA_KONTROLE = 64; // - / input / + all have the same height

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
    const zavrsenTask = napraviZavrsenTask(props.trenutniTask, kolicina);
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

  return (
    // Tapping anywhere on the card stops the task, same as the button
    <Pressable
      style={({ pressed }) => [styles.div, pressed && { opacity: 0.85 }]}
      onPress={() => setModalVisible(true)}
    >
      {/* Name takes the remaining width and wraps, so time and button stay visible */}
      <View style={styles.opis}>
        <DefaultText style={styles.naslov}>
          {props.trenutniTask.taskIme}
        </DefaultText>
        <DefaultText style={styles.podnaslov}>
          {props.trenutniTask.sirovinaIme}
        </DefaultText>
      </View>
      <View style={styles.vreme}>
        <DefaultText style={styles.naslov}>{elapsed}</DefaultText>
      </View>
      <View style={styles.fiksno}>
        <Pressable style={styles.btn} onPress={() => setModalVisible(true)}>
          <DefaultText style={styles.btnTxt}> Zaustavi </DefaultText>
        </Pressable>
      </View>

      <FiksniModal visible={modalVisible} onRequestClose={zatvori}>
        <View style={styles.modal}>
          <View style={styles.naslovIExitBtnView}>
            <DefaultText style={styles.modalTxt}>
              Unesite količinu u komadima
            </DefaultText>
            <Pressable style={styles.xBtnView} onPress={zatvori}>
              <DefaultText style={styles.xBtnText}>X</DefaultText>
            </Pressable>
          </View>

          <View id="counter" style={styles.brojac}>
            <Pressable
              onPress={() => {
                if (kolicina > 0) promeniKolicinu(String(kolicina - 1));
              }}
              style={[
                styles.counterBtn,
                { borderTopLeftRadius: 15, borderBottomLeftRadius: 15 },
              ]}
            >
              <DefaultText style={styles.counterTxt}>−</DefaultText>
            </Pressable>
            <TextInput
              style={styles.input}
              value={kolicinaTekst}
              onChangeText={(t) => promeniKolicinu(ocistiKolicinu(t))}
              // Empty field becomes 0 only once you're done typing
              onBlur={() => {
                if (kolicinaTekst === "") setKolicinaTekst("0");
              }}
              placeholder="0"
              placeholderTextColor="grey"
              keyboardType="number-pad"
              selectTextOnFocus={true}
              maxLength={6}
            />
            <Pressable
              onPress={() => promeniKolicinu(String(kolicina + 1))}
              style={[
                styles.counterBtn,
                { borderTopRightRadius: 15, borderBottomRightRadius: 15 },
              ]}
            >
              <DefaultText style={styles.counterTxt}>+</DefaultText>
            </Pressable>
          </View>

          {isZero && (
            <View style={styles.safetyNetView}>
              <DefaultText style={styles.safetyNetTxt}>
                Da li ste sigurni da želite da unesete količinu 0?
              </DefaultText>
              <Pressable
                onPress={() => setWillBypassZero(!willBypassZero)}
                style={[
                  styles.safetyNetBtn,
                  !willBypassZero && {
                    backgroundColor: "lightgray",
                    borderColor: "grey",
                  },
                ]}
              >
                {willBypassZero && (
                  <DefaultText style={styles.tick}>✓</DefaultText>
                )}
              </Pressable>
            </View>
          )}

          <Pressable
            onPress={() => {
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
            style={({ pressed }) => [
              styles.closeBtn,
              pressed
                ? { backgroundColor: Colors.darkGreen }
                : { backgroundColor: Colors.lightGreen },
            ]}
          >
            <DefaultText style={styles.closeBtnTxt}>Završi proces</DefaultText>
          </Pressable>
        </View>
      </FiksniModal>
    </Pressable>
  );
};
export default ZapocetTask;

const styles = StyleSheet.create({
  div: {
    flex: 1,
    padding: 20,
    backgroundColor: Colors.lightRed,
    width: "100%",
    marginVertical: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderRadius: 25,
    borderWidth: 2,
    borderColor: Colors.darkRed,
  },
  opis: {
    flex: 1,
    flexShrink: 1,
    marginRight: 20,
  },
  vreme: {
    flexShrink: 0,
    marginRight: 20,
  },
  fiksno: {
    flexShrink: 0,
  },
  naslov: {
    fontSize: 23,
    color: Colors.white,
    fontWeight: 600,
  },
  podnaslov: {
    fontSize: 13,
    color: Colors.white,
    fontWeight: 300,
  },
  btn: {
    backgroundColor: Colors.blue,
    borderWidth: 2,
    borderColor: Colors.darkBlue,
    padding: 10,
    paddingHorizontal: 20,
    borderRadius: 20,
    height: 50,
    alignSelf: "center",
    justifyContent: "center",
    alignItems: "center",
  },
  btnTxt: {
    color: "white",
    fontSize: 18,
  },
  // Popup: everything centered
  modal: {
    width: "70%",
    paddingVertical: 40,
    paddingHorizontal: 30,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.lightBlue,
    borderRadius: 25,
    borderWidth: 2,
    borderColor: Colors.darkBlue,
  },
  naslovIExitBtnView: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
    marginBottom: 30,
  },
  modalTxt: {
    fontSize: 22,
    fontWeight: 600,
    color: Colors.darkBlue,
    textAlign: "center",
    paddingHorizontal: 50,
  },
  brojac: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    height: VISINA_KONTROLE,
  },
  input: {
    height: VISINA_KONTROLE,
    width: 160,
    paddingVertical: 0,
    paddingHorizontal: 10,
    backgroundColor: Colors.white,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: Colors.darkBlue,
    textAlign: "center",
    textAlignVertical: "center",
    includeFontPadding: false,
    fontSize: 26,
    color: "black",
  },
  counterBtn: {
    backgroundColor: Colors.darkBlue,
    height: VISINA_KONTROLE,
    width: VISINA_KONTROLE,
    borderWidth: 1,
    borderColor: Colors.darkBlue,
    justifyContent: "center",
    alignItems: "center",
  },
  counterTxt: {
    fontSize: 34,
    color: Colors.white,
    textAlign: "center",
    textAlignVertical: "center",
    includeFontPadding: false,
  },
  closeBtn: {
    backgroundColor: Colors.lightGreen,
    paddingVertical: 15,
    paddingHorizontal: 35,
    borderWidth: 1,
    borderColor: Colors.darkBlue,
    borderRadius: 10,
    marginTop: 30,
    alignSelf: "center",
  },
  closeBtnTxt: {
    fontSize: 18,
    fontWeight: 500,
    textAlign: "center",
  },
  xBtnView: {
    position: "absolute",
    right: 0,
    backgroundColor: Colors.darkRed,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  xBtnText: {
    color: "white",
    fontSize: 20,
    fontWeight: "bold",
  },
  safetyNetTxt: {
    color: "red",
    textAlign: "center",
    marginRight: 15,
  },
  safetyNetView: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 20,
  },
  safetyNetBtn: {
    minWidth: 30,
    minHeight: 30,
    padding: 5,
    paddingHorizontal: 8,
    borderRadius: 10,
    backgroundColor: Colors.lightGreen,
    borderColor: Colors.darkGreen,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  tick: {
    textAlign: "center",
    textAlignVertical: "center",
  },
});
