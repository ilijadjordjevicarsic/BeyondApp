import {
  StyleSheet,
  View,
  Pressable,
  FlatList,
  TextInput,
  Keyboard,
  useWindowDimensions,
} from "react-native";
import FiksniModal from "../components/fiksniModal";
import { Colors } from "../constants/colors";
// import { fetchRadnici } from "../db/backend";
import radnici from "../db/radnici";
import { router } from "expo-router";
import { useStateContext } from "../db/state";
import { ACTIONS } from "../db/state";
import { useState, useEffect } from "react";
import { DefaultText } from "../components/text";
import useLocation, { procitajAdresuSigurno } from "../hooks/useLocation";

const UnosRadnika = () => {
  const { state, dispatch } = useStateContext();
  const { latitude, longitude, errorMessage, getUserLocation } = useLocation();

  async function unesi(id, komercijalista = false) {
    let osoba = radnici.find((doc) => doc.id == id);
    let bool = false;
    state.radnici.find((doc) => {
      if (doc.id == osoba.id) {
        bool = true;
        return doc;
      }
    });
    if (bool) return;
    let action = {
      type: ACTIONS.RV_START,
      id: id,
      komercijalista: osoba.komercijalista,
    };
    console.warn("Ovde smo na pocetku");
    if (komercijalista) {
      action = {
        ...action,
        pocetna_lokacija: await procitajAdresuSigurno(getUserLocation),
      };
      console.warn("Poceto radno vreme za komercijalistu");
    }

    await dispatch(action);
  }

  const [modalVisible, setModalVisible] = useState(false);
  const [trenutnaOsoba, setTrenutnaOsoba] = useState({});
  const [password, setPassword] = useState();
  const [wrongPass, setWrongPass] = useState(false);
  const [numColumns, setNumColumns] = useState(3);

  const [pocetniIdRadnika, setPocetniIdRadnika] = useState("");

  // Popup size is based on the screen (FiksniModal keeps it fixed and slides
  // it up when the keyboard opens)
  const { width: screenW, height: screenH } = useWindowDimensions();
  const modalH = screenH;
  const modalW = Math.min(modalH * 1.5, screenW);

  const zatvoriModal = () => {
    Keyboard.dismiss();
    setModalVisible(false);
    setWrongPass(false);
    setPassword("");
  };

  useEffect(() => {
    if (state.trenutnaLokacija == "Nis") setPocetniIdRadnika("1");
    else if (state.trenutnaLokacija == "Beograd") setPocetniIdRadnika("2");
    else setPocetniIdRadnika("3");
  }, [, state.trenutnaLokacija]);

  const filteredRadnici = radnici
    .filter((item) => {
      if (pocetniIdRadnika == "3") {
        return item.komercijalista == true;
      }
      return item.id.startsWith(pocetniIdRadnika) && item.flagI == true;
    })
    .filter((item) => {
      let b = state.radnici.find((radnik) => radnik.id == item.id);
      if (!b) return true;
    });
  useEffect(() => {
    setNumColumns(filteredRadnici.length % 3 === 0 ? 3 : 2);
  }, [, filteredRadnici, modalVisible]);

  return (
    <View id="sveobuhvatniContainer" style={{ flex: 1 }}>
      <FlatList
        id="sviRadnici"
        key={numColumns}
        data={filteredRadnici}
        keyExtractor={(item) => item.id.toString()}
        numColumns={numColumns} // number of items per row
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <Pressable
            id="pojedinacniRadnik"
            style={[styles.radnik, { backgroundColor: item.pozadina }]}
            onPress={() => {
              // router.push("/odabir", { id: `${item.id}` });
              // unesi(item.id).then(router.push("/"));
              setTrenutnaOsoba({
                ime: item.ime,
                id: item.id,
                password: item.password,
              });
              setModalVisible(!modalVisible);
            }}
          >
            <DefaultText id="imeRadnika" style={styles.radnikText}>
              {item.ime}
            </DefaultText>
          </Pressable>
        )}
      />
      <FiksniModal
        visible={modalVisible}
        pozadina="transparent"
        onRequestClose={zatvoriModal}
        onBackdropPress={zatvoriModal}
      >
          <View id="unutarModala" style={{ width: modalW, height: modalH }}>
              {(pocetniIdRadnika == "3" && (
                <View id="modalContainer" style={styles.modal}>
                  <View id="modalText" style={styles.modalTextView}>
                    <DefaultText style={styles.modalTextTitle}>
                      {trenutnaOsoba.ime}
                    </DefaultText>
                    <TextInput
                      style={styles.input}
                      value={password}
                      onChangeText={(text) => {
                        setPassword(text);
                      }}
                      keyboardType="default"
                      textContentType="password"
                      secureTextEntry={true}
                    ></TextInput>
                    {wrongPass && (
                      <DefaultText style={styles.wrongPasswordTxt}>
                        Pogresna lozinka!
                      </DefaultText>
                    )}
                  </View>
                  <View id="modalDugmici" style={styles.modalBtnView}>
                    <Pressable
                      onPress={() => {
                        // TODO: ODKOMENTARISTATI OVO ZA VERIFIKACIJU SIFRE
                        if (password == trenutnaOsoba.password) {
                          router.dismissAll();
                          router.replace("/komercijalistaPage");
                          unesi(trenutnaOsoba.id, true).then(() => {
                            //TODO: Dodati da se ubaci lokacija kada se zapocne RV
                          });
                          zatvoriModal();
                        }
                        // TODO: I OVO
                        else {
                          setWrongPass(true);
                        }
                      }}
                      style={[
                        styles.modalBtn,
                        {
                          backgroundColor: Colors.lightGreen,
                          borderColor: Colors.darkGreen,
                        },
                      ]}
                    >
                      <DefaultText style={styles.modalBtnText}>
                        Uloguj se
                      </DefaultText>
                    </Pressable>
                  </View>
                </View>
              )) || (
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
                        unesi(trenutnaOsoba.id).then(() => router.back());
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
              )}
          </View>
      </FiksniModal>
    </View>
  );
};

export default UnosRadnika;

const styles = StyleSheet.create({
  list: {
    // flex: 1,
    padding: 20,
    backgroundColor: "white",
  },
  radnik: {
    margin: 15,
    paddingHorizontal: 40,

    flex: 1,
    aspectRatio: 1.5,
    alignItems: "center",
    justifyContent: "center",
    flexWrap: "no-wrap",
    alignContent: "center",
    maxWidth: "50%",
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
    paddingTop: 60,
    paddingBottom: 30,
    paddingHorizontal: 25,
    width: "100%", // size comes from the fixed frame around it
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
  input: {
    padding: 10,
    marginTop: 25,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.darkBlue,
    borderRadius: 20,
    width: 300,
    height: 50,
    justifyContent: "center",
    alignItems: "center",
    alignContent: "center",
    textAlignVertical: "center",
    textAlign: "center",
    fontSize: 23,
  },
  wrongPasswordTxt: {
    color: Colors.lightRed,
    fontSize: 23,
    fontWeight: 600,
    margin: 10,
  },
});
