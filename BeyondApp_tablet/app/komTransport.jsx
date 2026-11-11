import {
  View,
  StyleSheet,
  TextInput,
  ScrollView,
  Text,
  Pressable,
  BackHandler,
} from "react-native";
import PadajuciMeni from "../components/padajuciMeni";
import Dugme from "../components/dugme";
import { DefaultText } from "../components/text";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import lokacije from "../db/transportLocations";
import { useState, useEffect } from "react";
import { boje, font, radijus, razmak, senka, visina } from "../constants/theme";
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
  const insets = useSafeAreaInsets();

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
    <View style={styles.container}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          padding: razmak.xl,
          paddingLeft: razmak.xl + insets.left,
          paddingRight: razmak.xl + insets.right,
          paddingBottom: razmak.xxl + insets.bottom,
        }}
      >
        <View style={styles.forma}>
          {!zapoceto && (
            <>
              <PadajuciMeni
                label="Vozilo"
                placeholder="Odaberite vozilo"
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
              />
              {auto == "Ostalo" && (
                <>
                  <DefaultText style={styles.label}>Unesite marku auta</DefaultText>
                  <TextInput
                    style={styles.txtInput}
                    value={drugiAuto}
                    onChangeText={setDrugiAuto}
                  ></TextInput>
                </>
              )}
              <PadajuciMeni
                label="Lokacija"
                placeholder="Odaberite lokaciju"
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
                }}
                // isSearchable
              />
              {finalnaLokacija == "0" && (
                <>
                  <DefaultText style={styles.label}>Unesite lokaciju</DefaultText>
                  <TextInput
                    style={styles.txtInput}
                    value={drugaLokacija}
                    onChangeText={setDrugaLokacija}
                  ></TextInput>
                </>
              )}

              <DefaultText style={styles.label}>
                Kilometraža na kolima pre početka puta:
              </DefaultText>
              <TextInput
                style={styles.txtInput}
                value={km ? String(km) : ""}
                keyboardType="numeric"
                onChangeText={(value) => setKm(Number(value))}
              ></TextInput>

              <DefaultText style={styles.label}>Komentar</DefaultText>
              <TextInput
                style={[styles.txtInput, styles.visok, { height: 200 }]}
                value={komentar}
                onChangeText={setKomentar}
                multiline={true}
              ></TextInput>

              <Dugme
                naslov="Započni"
                varijanta="potvrdi"
                veliko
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
              />
            </>
          )}
          {zapoceto && (
            <>
              {/* Running transport: status bar instead of a full navy screen */}
              <View style={styles.uToku}>
                <View style={styles.oznaka}>
                  <DefaultText style={styles.oznakaTxt}>U TOKU</DefaultText>
                </View>
                <DefaultText style={styles.uTokuTxt}>
                  Transport je započet. Početna kilometraža: {km} km
                </DefaultText>
              </View>

              <DefaultText style={styles.label}>
                Kilometraža na kolima na kraju puta:
              </DefaultText>
              <TextInput
                style={styles.txtInput}
                value={kmKraj}
                keyboardType="numeric"
                onChangeText={setKmKraj}
              ></TextInput>
              <DefaultText style={styles.label}>Napomena</DefaultText>
              <TextInput
                style={[styles.txtInput, styles.visok]}
                value={napomena}
                onChangeText={setNapomena}
                multiline={true}
              ></TextInput>
              <Dugme
                naslov="Zaustavi"
                varijanta="opasno"
                veliko
                onemoguceno={btnClicked}
                style={styles.btn}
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
              />
            </>
          )}
        </View>
      </ScrollView>
      <SlanjeModal visible={slanje} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: boje.pozadina,
  },
  forma: {
    width: "100%",
    maxWidth: 900,
    alignSelf: "center",
    backgroundColor: boje.povrsina,
    borderRadius: radijus.l,
    borderWidth: 1,
    borderColor: boje.ivica,
    padding: razmak.xxl,
    ...senka,
  },
  label: {
    fontSize: font.telo,
    fontWeight: "600",
    color: boje.tekst,
    marginBottom: razmak.s,
  },
  txtInput: {
    backgroundColor: boje.povrsina,
    height: visina.unos + 8,
    borderRadius: radijus.m,
    borderWidth: 1,
    borderColor: boje.ivicaJaka,
    fontSize: font.veliki,
    fontFamily: "Quicksand-Medium",
    marginBottom: razmak.xl,
    paddingVertical: 0,
    paddingHorizontal: razmak.xl,
    color: boje.tekst,
  },
  visok: {
    height: 160,
    paddingVertical: razmak.l,
    textAlignVertical: "top",
  },
  uToku: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: boje.zelenaSvetla,
    borderRadius: radijus.m,
    padding: razmak.l,
    marginBottom: razmak.xl,
    gap: razmak.m,
  },
  oznaka: {
    backgroundColor: boje.zelena,
    borderRadius: radijus.s,
    paddingHorizontal: razmak.m,
    paddingVertical: razmak.xs,
  },
  oznakaTxt: {
    fontSize: font.mali,
    fontWeight: "700",
    color: boje.bela,
    letterSpacing: 1,
  },
  uTokuTxt: {
    flex: 1,
    fontSize: font.telo,
    fontWeight: "600",
    color: boje.zelenaPritisnuta,
  },
  btn: {
    marginTop: razmak.s,
    alignSelf: "center",
    minWidth: "50%",
  },
});

export default KomTransport;
