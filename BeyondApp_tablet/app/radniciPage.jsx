import { StyleSheet, View, Pressable, ScrollView } from "react-native";
import { Colors } from "../constants/colors";
import { useState, useEffect } from "react";
import radnici from "../db/radnici";
import { ACTIONS, useStateContext } from "../db/state";
import { router } from "expo-router";
import { DefaultText } from "../components/text";
import { dodajSirovineUBazu } from "../db/backend";
import RadnikRed from "../components/radnikRed";
import FiksniModal from "../components/fiksniModal";

const RadniciPage = () => {
  let { state, dispatch } = useStateContext();
  const [pocetniIdRadnika, setPocetniIdRadnika] = useState();
  // "Završi pauzu?" popup: { radnik, nastavi } - nastavi = open the worker's
  // tasks afterwards (when the row itself was tapped)
  const [krajPauze, setKrajPauze] = useState(null);

  async function noviTask(radnik) {
    let action = { type: ACTIONS.ENTER_TASK, trenutniRadnik: radnik };
    dispatch(action);
  }

  const otvoriRadnika = (radnik) => {
    noviTask(radnik).then(() => {
      if (state.trenutnaLokacija == "Teren")
        router.push("/komercijalistaPage");
      else router.push("/odabirTaskova");
    });
  };

  const zavrsiPauzu = () => {
    const { radnik, nastavi } = krajPauze;
    setKrajPauze(null);
    dispatch({ type: ACTIONS.PAUZA_END, id: radnik.id });
    if (nastavi) otvoriRadnika({ ...radnik, pauza: null });
  };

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
            .map((radnik) => (
              <RadnikRed
                key={radnik.id}
                radnik={radnik}
                // On a pause, tapping the worker first asks to end the pause
                onOtvori={() =>
                  radnik.pauza
                    ? setKrajPauze({ radnik, nastavi: true })
                    : otvoriRadnika(radnik)
                }
                onPauza={() =>
                  dispatch({ type: ACTIONS.PAUZA_START, id: radnik.id })
                }
                onZavrsiPauzu={() => setKrajPauze({ radnik, nastavi: false })}
                // Kraj: report + HACCP, then confirm
                onKraj={() =>
                  router.push({
                    pathname: "/krajRadnogVremena",
                    params: { id: radnik.id },
                  })
                }
              />
            ))}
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

      <FiksniModal
        visible={krajPauze !== null}
        onRequestClose={() => setKrajPauze(null)}
      >
        <View style={styles.potvrdaBox}>
          <DefaultText style={styles.potvrdaTxt}>
            Da li želite da završite pauzu za radnika:
          </DefaultText>
          <DefaultText style={styles.potvrdaIme}>
            {krajPauze?.radnik.ime}?
          </DefaultText>
          <View style={styles.potvrdaDugmici}>
            <Pressable
              style={[
                styles.potvrdaBtn,
                {
                  backgroundColor: Colors.lightGreen,
                  borderColor: Colors.darkGreen,
                },
              ]}
              onPress={zavrsiPauzu}
            >
              <DefaultText style={styles.potvrdaBtnTxt}>Da</DefaultText>
            </Pressable>
            <Pressable
              style={[
                styles.potvrdaBtn,
                { backgroundColor: Colors.white, borderColor: Colors.darkBlue },
              ]}
              onPress={() => setKrajPauze(null)}
            >
              <DefaultText style={styles.potvrdaBtnTxt}>Ne</DefaultText>
            </Pressable>
          </View>
        </View>
      </FiksniModal>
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
  potvrdaBox: {
    width: "60%",
    backgroundColor: Colors.lightBlue,
    borderRadius: 40,
    borderWidth: 2,
    borderColor: Colors.darkBlue,
    paddingVertical: 50,
    paddingHorizontal: 30,
    alignItems: "center",
  },
  potvrdaTxt: {
    fontSize: 26,
    textAlign: "center",
  },
  potvrdaIme: {
    fontSize: 36,
    fontWeight: "bold",
    textAlign: "center",
    marginTop: 10,
  },
  potvrdaDugmici: {
    flexDirection: "row",
    justifyContent: "space-evenly",
    width: "100%",
    marginTop: 35,
  },
  potvrdaBtn: {
    paddingVertical: 18,
    paddingHorizontal: 50,
    borderRadius: 15,
    borderWidth: 1,
  },
  potvrdaBtnTxt: {
    fontSize: 20,
    fontWeight: "500",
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
