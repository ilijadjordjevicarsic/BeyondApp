import {
  StyleSheet,
  View,
  // Text,
  Pressable,
  FlatList,
  ScrollView,
  TouchableWithoutFeedback,
  TouchableOpacity,
} from "react-native";
import { Colors } from "../constants/colors";
import { useState, useEffect } from "react";
// import { fetchRadnici } from "../db/backend";
import radnici from "../db/radnici";
import StateManager, { ACTIONS, reducer, useStateContext } from "../db/state";
import { router } from "expo-router";
import { Modal } from "react-native";
import { Text } from "expo-dynamic-fonts";
import { createFontComponent } from "expo-dynamic-fonts";

const Home = () => {
  let { state, dispatch } = useStateContext();
  const [modalVisible, setModalVisible] = useState(false);
  const [trenutnaOsoba, setTrenutnaOsoba] = useState({});

  const RobotoText = createFontComponent("Open Sans");

  async function krajRadnogVremena(id) {
    let action = { type: ACTIONS.RV_END, id: id };
    dispatch(action);
  }

  async function noviTask(radnik) {
    let action = { type: ACTIONS.ENTER_TASK, trenutniRadnik: radnik };
    dispatch(action);
  }

  return (
    <View id="sveobuhvatniContainer" style={styles.container}>
      <View id="containerZaScrollView" style={styles.scrollContainer}>
        <ScrollView style={styles.scrollContainer}>
          {state.radnici.map((radnik) => {
            return (
              <Pressable
                key={radnik.id}
                style={styles.radnikListItem}
                onPress={() => {
                  noviTask(radnik).then(() => {
                    router.push("/odabirTaskova");
                  });
                }}
              >
                <Text style={styles.radnikListText}>{radnik.ime}</Text>

                {/* Dugme za kraj radnog vremena */}
                <Pressable
                  style={styles.btnView}
                  onPress={() => {
                    setModalVisible(true);
                    setTrenutnaOsoba({
                      ime: radnik.ime,
                      id: radnik.id,
                    }); /*{krajRadnogVremena(radnik.id)}*/
                  }}
                >
                  <Text style={styles.btnText}>X</Text>
                </Pressable>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>
      <Pressable
        id="dugmeZaUnos"
        style={styles.dodajBtn}
        onPress={() => {
          router.push("/unosRadnika");
        }}
      >
        <RobotoText> Hello </RobotoText>
        <Text font="Open Sans" style={styles.dodajBtnText}>
          Dodaj novog radnika
        </Text>
      </Pressable>
      <Modal
        id="proveraPrekidaRadnogVremena"
        visible={modalVisible}
        animationType="fade"
        transparent={true}
        backdropColor={"black"}
        onRequestClose={() => setModalVisible(!modalVisible)}
      >
        <TouchableOpacity
          id="izvanModala"
          style={{ flex: 1 }}
          activeOpacity={1}
          onPressOut={() => setModalVisible(false)}
        >
          <View style={{ flex: 1 }}>
            <TouchableWithoutFeedback id="unutarModala" onPress={() => {}}>
              <View id="modalContainer" style={styles.modal}>
                <View id="modalText" style={styles.modalTextView}>
                  <Text style={styles.modalText}>
                    Jeste li sigurni da želite da prekinete radno vreme za:
                  </Text>
                  <Text style={styles.modalTextTitle}>
                    {trenutnaOsoba.ime}?
                  </Text>
                </View>
                <View id="modalButtons" style={styles.modalBtnView}>
                  <Pressable
                    onPress={() => {
                      setModalVisible(false);
                      krajRadnogVremena(trenutnaOsoba.id);
                    }}
                    style={[
                      styles.modalBtn,
                      {
                        backgroundColor: Colors.lightRed,
                        borderColor: Colors.darkRed,
                      },
                    ]}
                  >
                    <Text style={styles.modalBtnText}> Da</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => {
                      setModalVisible(false);
                    }}
                    style={[
                      styles.modalBtn,
                      {
                        backgroundColor: Colors.lightGreen,
                        borderColor: Colors.darkBlue,
                      },
                    ]}
                  >
                    <Text style={styles.modalBtnText}>Ne</Text>
                  </Pressable>
                </View>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
};

export default Home;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: Colors.white,
  },
  scrollContainer: {
    flex: 9,
    marginBottom: 10,
  },
  radnikListItem: {
    // flex: 1,
    margin: 5,
    paddingHorizontal: 45,
    paddingVertical: 20,
    backgroundColor: Colors.lightBlue,
    borderRadius: 25,
    border: 5,
    borderColor: Colors.darkBlue,
    borderWidth: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  radnikListText: {
    fontSize: 20,
  },
  btnView: {
    // flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    aligntContent: "center",
    aspectRatio: 1,
    backgroundColor: Colors.darkBlue,
    padding: 15,
    paddingVertical: 0,
    borderRadius: 10,
  },
  btnText: {
    textAlign: "center",
    textAlignVertical: "center",
    fontSize: 20,
    fontWeight: "bold",
    color: Colors.white,
  },
  dodajBtn: {
    flex: 1,
    padding: 20,
    borderRadius: 20,
    // margin: 20,
    // marginBottom: 50,
    backgroundColor: Colors.lightGreen,
    alignItems: "center",
    justifyContent: "center",
    width: "33%",
    alignSelf: "center",
    // minHeight: "5%",
  },
  dodajBtnText: {
    fontSize: 20,
    color: Colors.darkBlue,
    fontWeight: 400,
  },
  modal: {
    flex: 1,
    alignSelf: "center",
    paddingVertical: 60,
    paddingHorizontal: 25,
    aspectRatio: 1.5,
    backgroundColor: Colors.lightBlue,
    borderRadius: 40,
    borderWidth: 2,
    borderColor: Colors.darkBlue,
    justifyContent: "center",
    alignItems: "center",
  },
  modalTextView: {
    flex: 3,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  modalText: {
    fontSize: 30,
    textAlign: "center",
  },
  modalTextTitle: {
    fontSize: 40,
    fontWeight: "bold",
    textAlign: "center",
  },
  modalBtnView: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "space-evenly",
    marginTop: 10,
  },
  modalBtn: {
    // padding: 20,
    aspectRatio: 3,
    justifyContent: "center",
    alignItems: "center",
    marginHorizontal: 15,
    borderRadius: 15,
    borderWidth: 1,
  },
  modalBtnText: {
    fontSize: 20,
    fontWeight: "500",
  },
});
