import { useContext, useState } from "react";
import {
  View,
  Pressable,
  Modal,
  ScrollView,
  Image,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from "react-native";
import { ACTIONS } from "../db/state";
import { useStateContext } from "../db/state";
import { Colors } from "../constants/colors";
import { DefaultText } from "./text";

// props = ime, source, procesi, item, osoba, key

const Task = (props) => {
  const [modalVisible, setModalVisible] = useState(false);
  const [btnPressed, setBtnPressed] = useState(0);

  const { state, dispatch } = useStateContext();

  let task_start = (radnikId, radnikIme, sirovinaIme, taskIme, taskId) => {
    console.log(props);
    let action = {
      type: ACTIONS.TASK_START,
      radnikId: radnikId,
      radnikIme: radnikIme,
      sirovinaIme: sirovinaIme,
      taskIme: taskIme,
      taskId: taskId,
    };
    dispatch(action);
    if (state.lastActionResult != -1) {
      setModalVisible(false);
      props.callback(true);
    } else {
      Alert.alert("Greška", "Ne možete započeti isti proces dva puta");
    }
  };

  return (
    <Pressable
      style={styles.task}
      onPress={() => {
        setModalVisible(!modalVisible);
      }}
    >
      <DefaultText style={styles.taskText}>{props.ime}</DefaultText>
      <Image
        source={props.source}
        // source={require(item.source)}
        style={styles.taskPhoto}
        height={150}
        blurRadius={2}
      />
      <Modal visible={modalVisible} transparent={true} animationType="slide">

        <ScrollView contentContainerStyle={{ alignItems: "center" }}>
          {(props.started != true && (
            <View style={styles.modal}>
              <View style={styles.naslovIExitBtnView}>
                <DefaultText style={styles.naslov}>{props.ime}</DefaultText>
                <Pressable
                  style={styles.xBtnView}
                  onPress={() => {
                    setModalVisible(false);
                  }}
                >
                  <DefaultText style={styles.xBtnText}>X</DefaultText>
                </Pressable>
              </View>
              <View style={styles.procesiView}>
                {}
                <DefaultText>Procesi:</DefaultText>
                <View
                  style={{
                    flex: 1,
                    flexDirection: "column",
                    marginLeft: 25,
                    alignItems: "center",
                  }}
                >
                  {props.procesi.map((item) => {
                    return (
                      <Pressable
                        style={[
                          styles.btnNotSelected,
                          btnPressed == item.id && styles.btnSelected,
                        ]}
                        onPress={() => {
                          setBtnPressed(item.id);
                          console.log(item.id);
                        }}
                        key={item.id}
                      >
                        <DefaultText>{item.ime}</DefaultText>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
              <View id="start" style={styles.startBtnView}>
                <Pressable
                  style={styles.startBtn}
                  onPress={() => {
                    if (btnPressed == 0) {
                      Alert.alert(
                        "Proces nije odabran",
                        "Molimo odaberite proces!"
                      );
                    } else {
                      let proces = props.procesi.find(
                        (item) => item.id === btnPressed
                      );
                      console.log(proces);
                      task_start(
                        props.osoba.id,
                        props.osoba.ime,
                        props.ime,
                        proces.ime,
                        proces.id
                      );
                    }
                  }}
                >
                  <DefaultText style={styles.startBtnTxt}>Započni</DefaultText>
                </Pressable>
              </View>
            </View>
          )) ||
            (props.started === true && (
              <View style={styles.modal}>
                <View style={styles.naslovIExitBtnView}>
                  <DefaultText style={styles.naslov}>{props.ime}</DefaultText>
                  <Pressable
                    style={styles.xBtnView}
                    onPress={() => {
                      setModalVisible(false);
                    }}
                  >
                    <DefaultText style={styles.xBtnText}>X</DefaultText>
                  </Pressable>
                </View>
                <View>
                  <DefaultText>Trajanje procesa: </DefaultText>
                  <DefaultText>
                    {/* {new Date().getHours -
                      state.trenutniTaskovi.find(
                        (item) => item.taskId == props.taskId
                      ).pocetakSat}{" "}
                    :{" "}
                    {Math.abs(
                      new Date().getMinutes() -
                        state.trenutniTaskovi.find(
                          (item) => item.id == props.taskId
                        ).pocetakMinut
                    )} */}
                    Hello
                  </DefaultText>
                </View>
              </View>
            ))}
        </ScrollView>
      </Modal>
    </Pressable>
  );
};

export default Task;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 10,
    marginVertical: 15,
    maxHeight: 40,
    backgroundColor: Colors.blue,
  },
  task: {
    flex: 1,
    flexDirection: "row",
    flexDirection: "column-reverse",
    alignItems: "center",
    minWidth: 200,
    minHeight: 200,
    padding: 15,
    margin: 15,
    borderWidth: 2,
    borderColor: Colors.blue,
    borderRadius: 30,
    backgroundColor: Colors.lightBlue,
  },
  taskPhoto: {
    resizeMode: "center",
    // borderWidth: 3,
  },
  taskText: {
    fontSize: 23,
    paddingTop: 10,
  },
  modal: {
    // flex: 1,
    backgroundColor: Colors.lightGreen,
    width: "90%",
    alignSelf: "center",
    borderWidth: 1,
    borderRadius: 30,
    padding: 20,
    paddingBottom: 0,
  },
  procesiView: {
    flex: 1,
    flexDirection: "row",
    padding: 20,
    // justifyContent: "flex-end",
  },
  btnSelected: {
    flex: 1,
    width: "40%",
    padding: 15,
    marginBottom: 10,
    backgroundColor: Colors.lightRed,
    borderRadius: 30,
    borderWidth: 1,
  },
  btnNotSelected: {
    flex: 1,
    width: "40%",
    padding: 15,
    marginBottom: 10,
    backgroundColor: Colors.white,
    borderRadius: 30,
    borderWidth: 1,
  },
  startBtnView: {
    flex: 1,
    marginBottom: 20,
  },
  startBtn: {
    backgroundColor: Colors.darkBlue,
    padding: 10,
    paddingHorizontal: 20,
    borderRadius: 20,
    width: "50%",
    height: 70,
    alignSelf: "center",
    justifyContent: "center",
    alignItems: "center",
    // marginBottom: 10,
  },
  startBtnTxt: {
    color: "white",
    fontSize: 20,
  },
  naslovIExitBtnView: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
    marginBottom: 15,
  },
  naslov: {
    fontSize: 23,
    fontWeight: "bold",
  },
  xBtnView: {
    position: "absolute",
    right: 0,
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
});
