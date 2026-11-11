import { View, StyleSheet, Pressable, Alert } from "react-native";
import {
  ACTIONS,
  useStateContext,
  napraviZavrsenuSmenu,
} from "../db/state";
import { DefaultText } from "../components/text";
import { Colors } from "../constants/colors";
import { router } from "expo-router";
import { useState, useEffect } from "react";
import useLocation, { procitajAdresuSigurno } from "../hooks/useLocation";
import { posalji, javiAkoNijePoslato } from "../db/redSlanja";
import SlanjeModal from "../components/slanjeModal";

const KomercijalistaPage = (props) => {
  const { state, dispatch } = useStateContext();
  const { latitude, longitude, getUserLocation } = useLocation();
  const [krajRVBtnClicked, setKrajRVBtnClicked] = useState(true);
  const [slanje, setSlanje] = useState(false);

  const izloguj = async () => {
    setSlanje(true);
    const id = state.trenutniRadnik.id;
    const smena = napraviZavrsenuSmenu(state, {
      id: id,
      komercijalista: true,
      zavrsna_lokacija: await procitajAdresuSigurno(getUserLocation),
    });

    // Stored on the device first, then sent (max 10s wait with the
    // "Slanje podataka" popup); if there's no internet it's sent later
    const rezultat = await posalji("smena", smena);
    setSlanje(false);
    javiAkoNijePoslato(rezultat);

    dispatch({ type: ACTIONS.RV_END, id: id });
    router.replace("/");
  };
  useEffect(() => {
    if (state.trenutniRadnik) setKrajRVBtnClicked(false);
  }, [state.trenutniRadnik]);

  return (
    <View id="container" style={styles.container}>
      <View id="naslovILogOut" style={styles.naslovILogOut}>
        <View style={{ flex: 1 }}>
          <DefaultText style={styles.header}>Odabir aktivnosti</DefaultText>
        </View>

        <Pressable
          style={[
            styles.logOutBtn,
            krajRVBtnClicked && {
              backgroundColor: "grey",
              borderColor: "dark grey",
            },
          ]}
          onPress={() => {
            if (!krajRVBtnClicked && state.trenutniRadnik) {
              izloguj();
              setKrajRVBtnClicked(true);
            }
          }}
        >
          <DefaultText style={styles.logOutBtnTxt}>
            Kraj radnog vremena
          </DefaultText>
        </Pressable>
      </View>

      <View id="odabirTransportKomercijalne" style={styles.btnView}>
        <Pressable
          style={styles.btnFirstPage}
          onPress={() => {
            router.push("/komTransport");
          }}
        >
          <DefaultText style={styles.btnTxtFirstPage}>Transport</DefaultText>
        </Pressable>
        <Pressable
          style={styles.btnFirstPage}
          onPress={() => {
            router.push("/komKomAktivnosti");
          }}
        >
          <DefaultText style={styles.btnTxtFirstPage}>
            Komercijalne Aktivnosti
          </DefaultText>
        </Pressable>
      </View>
      <SlanjeModal visible={slanje} />
    </View>
  );
};

export default KomercijalistaPage;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.lightGreen,
    padding: 25,
    alignItems: "center",
  },
  naslovILogOut: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
  },
  extraView: {
    flex: 1,
    width: 2,
    height: 2,
  },
  logOutBtn: {
    flex: 1,
    position: "absolute",
    right: 0,
    top: "50%",
    transform: [{ translateY: -15 }],
    width: 120,
    height: 40,
    // padding: 10,
    backgroundColor: Colors.lightRed,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 15,
    borderWidth: 1,
    borderColor: Colors.darkBlue,
  },
  logOutBtnTxt: {
    fontSize: 13,
    textAlign: "center",
    fontWeight: 600,
  },
  header: {
    fontSize: 23,
    fontWeight: 600,
    alignSelf: "center",
  },
  btnView: {
    flex: 4,
    justifyContent: "space-evenly",
    alignItems: "center",
  },
  btnFirstPage: {
    padding: 30,
    paddingVertical: 20,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: Colors.darkBlue,
    backgroundColor: Colors.white,
  },
  btnTxtFirstPage: {
    fontSize: 20,
    fontWeight: 400,
  },
});
