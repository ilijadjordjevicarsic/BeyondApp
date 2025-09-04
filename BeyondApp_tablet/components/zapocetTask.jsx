import { View } from "react-native";
import { Text } from "react-native";
import { Pressable } from "react-native";
import { StyleSheet } from "react-native";
import { Colors } from "../constants/colors";
import { useEffect, useState } from "react";
import { Modal } from "react-native";
import { TextInput } from "react-native";
import { DefaultText } from "./text";
import { dodajZavrsenTask } from "../db/backend";
import { useStateContext } from "../db/state";
import { ACTIONS } from "../db/state";

const ZapocetTask = (props) => {
  const { state, dispatch } = useStateContext();
  const [elapsed, setElapsed] = useState({ hours: 0, minutes: 0 });
  const [modalVisible, setModalVisible] = useState(false);
  const [number, setNumber] = useState(0);
  const [willBypassZero, setWillBypassZero] = useState(false);
  const [isZero, setIsZero] = useState(false);

  // Example start time: 9:30
  const startHour = props.trenutniTask.pocetakSat;
  const startMinute = props.trenutniTask.pocetakMinut;

  const zavrsiTask = () => {
    dodajZavrsenTask(props.trenutniTask, number).then((response) => {
      if (response !== undefined) {
        let action = {
          type: ACTIONS.TASK_END,
          trenutniTask: props.trenutniTask,
        };
        dispatch(action);
        props.callback();
      }
    });
  };

  const updateElapsed = () => {
    const now = new Date();
    const startTime = new Date();
    startTime.setHours(startHour, startMinute, 0, 0);

    let diffMs = now - startTime;
    if (diffMs < 0) diffMs = 0;

    const diffMinutes = Math.floor(diffMs / (1000 * 60));
    let hours = Math.floor(diffMinutes / 60);
    let minutes = diffMinutes % 60;

    if (hours < 10) hours = "0" + hours;
    if (minutes < 10) minutes = "0" + minutes;

    setElapsed({ hours, minutes });
  };

  useEffect(() => {
    updateElapsed(); // run once immediately

    const timer = setInterval(updateElapsed, 30000); // then every 30s
    return () => clearInterval(timer);
  }, []);

  return (
    <View style={styles.div}>
      <View style={{ minWidth: "50%" }}>
        <DefaultText style={styles.naslov}>
          {props.trenutniTask.taskIme}
        </DefaultText>
        <DefaultText style={styles.podnaslov}>
          {props.trenutniTask.sirovinaIme}
        </DefaultText>
      </View>
      <View>
        <DefaultText style={styles.naslov}>
          {elapsed.hours}:{elapsed.minutes}
        </DefaultText>
      </View>
      <View>
        <Pressable
          style={styles.btn}
          onPress={() => {
            setModalVisible(true);
          }}
        >
          <DefaultText style={styles.btnTxt}> Zaustavi </DefaultText>
        </Pressable>
      </View>
      <Modal visible={modalVisible} transparent={true} animationType="slide">
        <View style={styles.modalBackground}>
          <View style={styles.modal}>
            <View style={styles.naslovIExitBtnView}>
              <DefaultText style={styles.modalTxt}>
                Unesite količinu u komadima
              </DefaultText>
              <Pressable
                style={styles.xBtnView}
                onPress={() => {
                  setModalVisible(false);
                }}
              >
                <DefaultText style={styles.xBtnText}>X</DefaultText>
              </Pressable>
            </View>
            <View
              id="counter"
              style={{
                flexDirection: "row",
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <Pressable
                onPress={() => {
                  if (number !== 0) setNumber(number - 1);
                }}
                style={[
                  styles.counterBtn,
                  { borderTopLeftRadius: 15, borderBottomLeftRadius: 15 },
                ]}
              >
                <DefaultText
                  style={{
                    fontSize: 50,
                    color: Colors.white,
                    textAlign: "center",
                    lineHeight: 50,
                  }}
                >
                  -
                </DefaultText>
              </Pressable>
              <TextInput
                style={styles.input}
                value={number.toString()}
                onEndEditing={(text) => {
                  if (text >= 0) setNumber(Number(text));
                }}
                keyboardType="numeric"
              ></TextInput>
              <Pressable
                onPress={() => {
                  setNumber(parseInt(number) + 1);
                  setIsZero(false);
                  setWillBypassZero(false);
                }}
                style={[
                  styles.counterBtn,
                  { borderTopRightRadius: 15, borderBottomRightRadius: 15 },
                ]}
              >
                <DefaultText
                  style={{
                    fontSize: 30,
                    color: Colors.white,
                    textAlign: "center",
                    lineHeight: 50,
                  }}
                >
                  +
                </DefaultText>
              </Pressable>
            </View>

            {isZero && (
              <View style={styles.safetyNetView}>
                <DefaultText style={styles.safetyNetTxt}>
                  Da li ste sigurni da želite da unesete količinu 0?
                </DefaultText>
                <Pressable
                  onPress={() => {
                    console.log("Before change: ", willBypassZero);
                    setWillBypassZero(!willBypassZero);
                    console.log(willBypassZero);
                  }}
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
                if (number != 0) {
                  zavrsiTask();
                  setModalVisible(false);
                } else {
                  if (!isZero) {
                    setIsZero(true);
                  } else if (willBypassZero) {
                    zavrsiTask();
                    setModalVisible(false);
                  }
                }
              }}
              style={({ pressed }) => [
                styles.closeBtn,
                pressed
                  ? { backgroundColor: Colors.darkGreen }
                  : { backgroundColor: Colors.lightGreen },
              ]}
            >
              <DefaultText style={styles.closeBtnTxt}>
                Završi proces
              </DefaultText>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
};
// TODO: checkmark za ranije zapocet task, ne smeju da se preklapaju taskovi, ako je 0 samo da se to pojavi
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
    // width: "50%",
    height: 50,
    alignSelf: "center",
    justifyContent: "center",
    alignItems: "center",
  },
  btnTxt: {
    color: "white",
    fontSize: 18,
  },
  modalBackground: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    // backgroundColor: "rgba(0,0,0,0.5)",
  },
  modal: {
    width: "75%",
    minHeight: "65%",
    // flex: 1,
    alignSelf: "center",
    justifyContent: "space-evenly",
    alignItems: "center",
    backgroundColor: Colors.lightBlue,
    borderRadius: 25,
    borderWidth: 2,
    borderColor: Colors.darkBlue,
  },
  modalTxt: {
    fontSize: 18,
    fontWeight: 600,
    color: Colors.darkBlue,
  },
  input: {
    padding: 10,
    backgroundColor: Colors.white,
    // borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.darkBlue,
    width: 150,
    height: 50,
    justifyContent: "center",
    alignItems: "center",
    alignContent: "center",
    textAlignVertical: "center",
    textAlign: "center",
    fontSize: 23,
  },
  counterBtn: {
    backgroundColor: Colors.darkBlue,
    height: 50.5,
    width: 50,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  closeBtn: {
    backgroundColor: Colors.lightGreen,
    padding: 15,
    paddingHorizontal: 25,
    borderWidth: 1,
    borderColor: Colors.darkBlue,
    borderRadius: 10,
  },
  closeBtnTxt: {
    fontSize: 16,
    fontWeight: 500,
  },
  naslovIExitBtnView: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
    marginBottom: 15,
  },
  xBtnView: {
    position: "absolute",
    right: 0,
    marginRight: 20,
    top: "50%",
    transform: [{ translateY: -15 }],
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
  },
  safetyNetView: {
    flexDirection: "row",
    justifyContent: "space-evenly",
    alignItems: "center",
    width: "50%",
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
