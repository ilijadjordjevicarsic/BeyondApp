import {
  StyleSheet,
  View,
  Pressable,
  FlatList,
  Modal,
  TouchableOpacity,
  TouchableWithoutFeedback,
} from "react-native";
import { Colors } from "../constants/colors";
// import { fetchRadnici } from "../db/backend";
import radnici from "../db/radnici";
import { router } from "expo-router";
import { useStateContext } from "../db/state";
import { ACTIONS } from "../db/state";
import { useState } from "react";
import { DefaultText } from "../components/text";

const UnosRadnika = () => {
  const { state, dispatch } = useStateContext();
  async function unesi(id) {
    let osoba = radnici.find((doc) => doc.id == id);
    let bool = false;
    state.radnici.find((doc) => {
      if (doc.id == osoba.id) {
        bool = true;
        return doc;
      }
    });
    if (bool) return;
    let action = { type: ACTIONS.RV_START, id: id };
    await dispatch(action);
  }

  const [modalVisible, setModalVisible] = useState(false);
  const [trenutnaOsoba, setTrenutnaOsoba] = useState({});

  const filteredRadnici = radnici.filter((r) => r.flagI);

  return (
    <View id="sveobuhvatniContainer" style={{ flex: 1 }}>
      <FlatList
        id="sviRadnici"
        data={filteredRadnici}
        keyExtractor={(item) => item.id.toString()}
        numColumns={3} // number of items per row
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <Pressable
            id="pojedinacniRadnik"
            style={[styles.radnik, { backgroundColor: item.pozadina }]}
            onPress={() => {
              // router.push("/odabir", { id: `${item.id}` });
              // unesi(item.id).then(router.push("/"));
              setTrenutnaOsoba({ ime: item.ime, id: item.id });
              setModalVisible(!modalVisible);
            }}
          >
            <DefaultText id="imeRadnika" style={styles.radnikText}>
              {item.ime}
            </DefaultText>
          </Pressable>
        )}
      />
      <Modal
        id="proveraUnosa"
        visible={modalVisible}
        animationType="fade"
        transparent={true}
        // backdropColor={"black"}
        onRequestClose={() => setModalVisible(!modalVisible)}
        onBackdropPress={() => setModalVisible(!modalVisible)}
      >
        <TouchableOpacity
          id="praznoIzvan"
          style={{ flex: 1 }}
          activeOpacity={1}
          onPressOut={() => setModalVisible(false)}
        >
          <View style={{ flex: 1 }}>
            <TouchableWithoutFeedback id="unutarModala" onPress={() => {}}>
              <View id="modalContainer" style={styles.modal}>
                <View id="modalText" style={styles.modalTextView}>
                  <DefaultText style={styles.modalText}>
                    Jeste li sigurni da želite da započnete radno vreme za:
                  </DefaultText>
                  <DefaultText style={styles.modalTextTitle}>
                    {trenutnaOsoba.ime}?
                  </DefaultText>
                </View>
                <View id="modalDugmici" style={styles.modalBtnView}>
                  <Pressable
                    onPress={() => {
                      setModalVisible(false);
                      unesi(trenutnaOsoba.id).then(router.back());
                    }}
                    style={[
                      styles.modalBtn,
                      {
                        backgroundColor: Colors.lightRed,
                        borderColor: Colors.darkRed,
                      },
                    ]}
                  >
                    <DefaultText style={styles.modalBtnText}>Da</DefaultText>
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

export default UnosRadnika;

const styles = StyleSheet.create({
  list: {
    padding: 20,
    backgroundColor: "white",
  },
  radnik: {
    margin: 15,

    flex: 1,
    aspectRatio: 1.5,
    alignItems: "center",
    justifyContent: "center",
    flexWrap: "wrap",
    alignContent: "center",

    borderRadius: 30,
    borderWidth: 1,
    borderColor: Colors.darkBlue,
    backgroundColor: Colors.lightBlue,
  },
  radnikText: {
    fontSize: 30,
    fontWeight: 400,
    textAlign: "center",
    color: Colors.darkBlue,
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
