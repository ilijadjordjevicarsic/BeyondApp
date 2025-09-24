import {
  StyleSheet,
  View,
  Pressable,
  ScrollView,
  TouchableWithoutFeedback,
  TouchableOpacity,
} from "react-native";
import { Colors } from "../constants/colors";
import { useState, useEffect } from "react";
import radnici from "../db/radnici";
import { ACTIONS, useStateContext } from "../db/state";
import { router } from "expo-router";
import { Modal } from "react-native";
import { DefaultText } from "../components/text";
import { dodajSirovineUBazu } from "../db/backend";

const RadniciPage = () => {
  let { state, dispatch } = useStateContext();
  const [modalVisible, setModalVisible] = useState(false);
  const [trenutnaOsoba, setTrenutnaOsoba] = useState({});
  const [pocetniIdRadnika, setPocetniIdRadnika] = useState();

  async function krajRadnogVremena(radnik_id) {
    let action = { type: ACTIONS.RV_END, id: radnik_id };
    let tempTrenutniTask = state.trenutniTaskovi.find(
      (item) => item.radnikId == radnik_id
    );
    if (tempTrenutniTask != undefined) {
      let actionOther = {
        type: ACTIONS.TASK_END,
        trenutniTask: tempTrenutniTask,
        number: 0,
      };
      dispatch(actionOther);
    }
    dispatch(action);
  }

  async function noviTask(radnik) {
    let action = { type: ACTIONS.ENTER_TASK, trenutniRadnik: radnik };
    console.warn("Ovde smo");
    dispatch(action);
  }

  useEffect(() => {
    if (state.trenutnaLokacija == "Nis") setPocetniIdRadnika("1");
    else if (state.trenutnaLokacija == "Beograd") setPocetniIdRadnika("2");
    else setPocetniIdRadnika("3");
  }, [, state.trenutnaLokacija]);
  return (
    <View id="sveobuhvatniContainer" style={styles.container}>
      <View id="containerZaScrollView" style={styles.scrollContainer}>
        <ScrollView style={styles.scrollContainer}>
          {state.radnici
            .filter((item) => {
              let temp = radnici.find((nestedItem) => {
                return item.id == nestedItem.id;
              });
              if (temp !== undefined && temp.komercijalista == true)
                return true;
              return item.id.startsWith(pocetniIdRadnika);
            })
            .map((radnik) => {
              return (
                <Pressable
                  key={radnik.id}
                  style={styles.radnikListItem}
                  onPress={() => {
                    noviTask(radnik).then(() => {
                      console.warn("Sada smo ovde");
                      if (state.trenutnaLokacija == "Teren")
                        router.push("/komercijalistaPage");
                      else router.push("/odabirTaskova");
                    });
                  }}
                >
                  <DefaultText style={styles.radnikListText}>
                    {radnik.ime}
                  </DefaultText>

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
                    <DefaultText style={styles.btnText}>X</DefaultText>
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
        <DefaultText style={styles.dodajBtnText}>
          Dodaj novog radnika
        </DefaultText>
      </Pressable>
      {/* <Pressable
        id="dugmeZaUnosSirovina"
        style={{
          width: 50,
          height: 50,
          borderRadius: 15,
          backgroundColor: Colors.lightRed,
          alignSelf: "flex-end",
        }}
        onPress={() => {
          dodajSirovineUBazu();
        }}
      >
        <DefaultText
          style={{
            fontSize: 20,
            textAlign: "center",
            lineHeight: 50,
            padding: 2,
            color: Colors.white,
          }}
        >
          baza
        </DefaultText>
      </Pressable> */}
      {/* TODO: Dugme za dodavanje taskova u bazu */}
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
                  <DefaultText style={styles.modalText}>
                    Jeste li sigurni da želite da prekinete radno vreme za:
                  </DefaultText>
                  <DefaultText style={styles.modalTextTitle}>
                    {trenutnaOsoba.ime}?
                  </DefaultText>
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
                    <DefaultText style={styles.modalBtnText}> Da</DefaultText>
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
                    <DefaultText style={styles.modalBtnText}>Ne</DefaultText>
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

export default RadniciPage;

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
    paddingHorizontal: 50,
    borderRadius: 20,
    // margin: 20,
    // marginBottom: 50,
    backgroundColor: Colors.lightGreen,
    alignItems: "center",
    justifyContent: "center",
    // width: "33%",
    alignSelf: "center",
    // marginBottom: 5,
    maxHeight: 80,
  },
  dodajBtnText: {
    fontSize: 20,
    fontWeight: 400,
    textAlign: "center",
    textAlignVertical: "center",
    // margin: 20,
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
