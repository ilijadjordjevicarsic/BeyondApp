import {
  View,
  StyleSheet,
  TextInput,
  ScrollView,
  Text,
  Pressable,
  BackHandler,
} from "react-native";
import Dropdown from "react-native-input-select";
import lokacije from "../db/transportLocations";
import { useState, useEffect } from "react";
import { Colors } from "../constants/colors";
import { Alert } from "react-native";
import useLocation from "../hooks/useLocation";
import { ACTIONS, useStateContext } from "../db/state";
import { router } from "expo-router";
import { useNavigation } from "expo-router";
import { posalji, javiAkoNijePoslato } from "../db/redSlanja";
import { vremeHMS } from "../db/izvestaj";
import SlanjeModal from "../components/slanjeModal";

const KomTransport = () => {
  const navigation = useNavigation();
  const { state, dispatch } = useStateContext();
  // A transport already started (also after the app was closed / crashed and
  // reopened: the state is saved on the device) continues where it was
  const zapocet = state.transport || null;
  const [finalnaLokacija, setFinalnaLokacija] = useState(
    zapocet?.odabranaLokacija ?? "",
  );
  const [auto, setAuto] = useState("");
  const [drugiAuto, setDrugiAuto] = useState("");
  const [drugaLokacija, setDrugaLokacija] = useState("");
  const [napomena, setNapomena] = useState("");
  const [km, setKm] = useState(zapocet?.kmPocetak ?? 0);
  const [kmKraj, setKmKraj] = useState("");
  const [zapoceto, setZapoceto] = useState(!!zapocet);
  const [procitanaAdresa, setProcitanaAdresa] = useState(!!zapocet);
  const [btnClicked, setBtnClicked] = useState(false);
  const { latitude, longitude, getUserLocation } = useLocation();
  const [komentar, setKomentar] = useState("");
  const [slanje, setSlanje] = useState(false);

  // Returns a readable address, or a fallback if location/geocoding failed
  const procitajAdresu = (resolve) => {
    if (!Array.isArray(resolve) || resolve.length === 0)
      return "Nepoznata adresa";
    const a = resolve[0];
    return (
      a.formattedAddress ||
      [a.street, a.streetNumber, a.city].filter(Boolean).join(" ") ||
      "Nepoznata adresa"
    );
  };

  const unesi = async () => {
    setSlanje(true);
    let resolve = null;
    try {
      resolve = await getUserLocation();
    } catch (err) {
      console.warn("Greška pri čitanju lokacije: ", err);
    }
    const podaci = {
      trenutniRadnik: state.trenutniRadnik,
      transport: {
        ...state.transport,
        zavrsnaLokacija: procitajAdresu(resolve),
        kmKraj: kmKraj,
        napomena: napomena,
        kraj_transporta: vremeHMS(),
      },
    };

    // Stored on the device first, then sent (max 10s wait with the
    // "Slanje podataka" popup); if there's no internet it's sent later
    const rezultat = await posalji("transport", podaci);
    setSlanje(false);
    javiAkoNijePoslato(rezultat);

    dispatch({ type: ACTIONS.TRANSPORT_END });
    //Reset the values
    setDrugaLokacija("");
    setDrugiAuto("");
    setAuto("");
    setKm("");
    setKmKraj("");
    setNapomena("");
    setFinalnaLokacija("");
    setZapoceto(false);
    setProcitanaAdresa(false);
    setBtnClicked(false);
    setKomentar("");
    //Gp back
    // router.dismissAll();
    router.replace("/komercijalistaPage");
  };

  useEffect(() => {
    if (zapoceto) {
      if (finalnaLokacija == "0")
        navigation.setOptions({
          headerTitle: `Započet transport ka ${drugaLokacija}`,
          gestureEnabled: false,
          headerBackVisible: false,
        });
      else
        navigation.setOptions({
          headerTitle: `Započet transport ka ${finalnaLokacija}`,
          gestureEnabled: false,
          headerBackVisible: false,
        });
      navigation.setOptions({
        gestureEnabled: false, // disables iOS swipe back
        headerBackVisible: false, // hides the header back button
      });

      // 2. Disable Android hardware back button
      const sub = BackHandler.addEventListener("hardwareBackPress", () => true);
      return () => sub.remove();
    } else {
      navigation.setOptions({
        gestureEnabled: true,
        headerBackVisible: true,
      });
    }
  }, [zapoceto]);

  const zapocni = async () => {
    setZapoceto(true);
    let resolve = null;
    try {
      resolve = await getUserLocation();
    } catch (err) {
      console.warn("Greška pri čitanju lokacije: ", err);
    }
    setProcitanaAdresa(true);
    let tempLok = finalnaLokacija;
    if (finalnaLokacija == "0") tempLok = drugaLokacija;
    let action = {
      type: ACTIONS.TRANSPORT_START,
      data: {
        pocetnaAdresa: procitajAdresu(resolve),
        auto: auto == "Ostalo" ? drugiAuto : auto,
        odabranaLokacija: tempLok,
        kmPocetak: km,
        komentar: komentar,
      },
    };
    dispatch(action);
  };
  return (
    <View
      style={[
        styles.container,
        zapoceto && { backgroundColor: Colors.darkBlue },
      ]}
    >
      <ScrollView contentContainerStyle={{ padding: 25 }}>
        {!zapoceto && (
          <>
            <Dropdown
              label="Vozilo"
              placeholder=""
              labelStyle={styles.label}
              options={[
                { label: "T5", value: "T5" },
                { label: "Ford Connect", value: "FordConnect" },
                { label: "Doblo", value: "Doblo" },
                { label: "S Max", value: "SMax" },
                { label: "Punto", value: "Punto" },
                { label: "Ostalo", value: "Ostalo" },
              ]}
              selectedValue={auto}
              onValueChange={(item) => setAuto(item)}
              // isSearchable
            ></Dropdown>
            {auto == "Ostalo" && (
              <>
                <Text style={styles.label}>Unesite marku auta</Text>
                <TextInput
                  style={styles.txtInput}
                  value={drugiAuto}
                  onChangeText={setDrugiAuto}
                ></TextInput>
              </>
            )}
            <Dropdown
              label="Lokacija"
              placeholder=""
              labelStyle={styles.label}
              options={[
                { label: "Druga lokacija", value: "0" },
                ...lokacije.map((item) => {
                  let temp = { label: item.ime, value: item.ime };
                  return temp;
                }),
              ]}
              selectedValue={finalnaLokacija}
              onValueChange={(item) => {
                setFinalnaLokacija(item);
                // console.log(item);
              }}
              listComponentStyles={styles.dropdownContainerStyle}
              // isSearchable
            ></Dropdown>
            {finalnaLokacija == "0" && (
              <>
                <Text style={styles.label}>Unesite lokaciju</Text>
                <TextInput
                  style={[
                    styles.txtInput,
                    { backgroundColor: Colors.lightRed, color: "white" },
                  ]}
                  value={drugaLokacija}
                  onChangeText={setDrugaLokacija}
                ></TextInput>
              </>
            )}

            <Text style={styles.label}>
              Kilometraža na kolima pre početka puta:
            </Text>
            <TextInput
              style={styles.txtInput}
              value={km ? String(km) : ""}
              keyboardType="numeric"
              onChangeText={(value) => setKm(Number(value))}
            ></TextInput>

            <Text style={styles.label}>Komentar</Text>
            <TextInput
              style={[
                styles.txtInput,
                { height: 200, textAlignVertical: "top" },
              ]}
              value={komentar}
              onChangeText={setKomentar}
            ></TextInput>

            <Pressable
              style={styles.btn}
              onPress={() => {
                if (
                  finalnaLokacija == "" ||
                  (auto == "" && drugiAuto == "") ||
                  (finalnaLokacija == "0" && drugaLokacija == "") ||
                  km == 0
                ) {
                  Alert.alert("Greška", "Popunite sva polja!");
                } else {
                  zapocni();
                }
              }}
            >
              <Text style={styles.btnTxt}>Započni</Text>
            </Pressable>
          </>
        )}
        {zapoceto && (
          <>
            <Text style={[styles.label, { color: Colors.white }]}>
              Kilometraža na kolima na kraju puta:
            </Text>
            <TextInput
              style={styles.txtInput}
              value={kmKraj}
              keyboardType="numeric"
              onChangeText={setKmKraj}
            ></TextInput>
            <Text style={[styles.label, { color: Colors.white }]}>
              Napomena
            </Text>
            <TextInput
              style={[
                styles.txtInput,
                { height: 160, padding: 25, textAlignVertical: "top" },
              ]}
              value={napomena}
              onChangeText={setNapomena}
            ></TextInput>
            <Pressable
              style={[
                styles.btn,
                {
                  backgroundColor: Colors.lightRed,
                  borderColor: Colors.darkRed,
                },
                btnClicked && {
                  backgroundColor: "grey",
                  borderColor: "dark grey",
                },
              ]}
              onPress={() => {
                if (!btnClicked) {
                  if (Number(kmKraj) < Number(km))
                    Alert.alert(
                      "Greška",
                      `Kilometraža mora biti veća od unete kilometraže na početku puta: ${km}km`,
                    );
                  else if (Number(kmKraj) <= 0)
                    Alert.alert(
                      "Greška",
                      "Unesite ispravnu završnu kilometražu",
                    );
                  else if (!procitanaAdresa)
                    Alert.alert(
                      "Pažnja!",
                      "Podaci se šalju bazi podataka, proverite da je internet uključen, zatim pričekajte koji trenutak pa probajte ponovo!",
                    );
                  else {
                    // Only lock the button when actually sending, not after
                    // a validation error
                    setBtnClicked(true);
                    unesi();
                  }
                }
              }}
            >
              <Text
                style={[
                  styles.btnTxt,
                  { color: Colors.white, fontWeight: 500 },
                  btnClicked && { color: "dark grey" },
                ]}
              >
                Zaustavi
              </Text>
            </Pressable>
          </>
        )}
      </ScrollView>
      <SlanjeModal visible={slanje} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.lightBlue,
    // padding: 25,
    paddingBottom: 0,
  },
  lokacijaView: {
    // flex: 1,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  label: {
    fontSize: 16,
    color: "black",
    marginLeft: 5,
    // lineHeight: 25,
    // marginBottom: 20,
  },
  txtInput: {
    backgroundColor: "white",
    height: 65,
    borderRadius: 10,
    borderWidth: 1.1,
    marginTop: 12,
    fontSize: 14,
    // textAlignVertical: "center",
    marginBottom: 25,
    padding: 20,
    paddingLeft: 25,
    color: "black",
  },
  btn: {
    marginTop: 30,
    alignSelf: "center",
    backgroundColor: Colors.lightGreen,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.blackGreen,
    padding: 20,
    paddingHorizontal: 40,
  },
  btnTxt: {
    fontSize: 20,
    color: Colors.blackGreen,
  },
});

export default KomTransport;
