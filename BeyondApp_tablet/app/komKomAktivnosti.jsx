import {
  View,
  TextInput,
  Pressable,
  StyleSheet,
  ScrollView,
  Text,
  Alert,
} from "react-native";
import { DefaultText } from "../components/text";
import { useState, useEffect } from "react";
import { boje, font, radijus, razmak, senka, visina } from "../constants/theme";
import komAktLokacije from "../db/komercijalneAktivnostiLocations";
import PadajuciMeni from "../components/padajuciMeni";
import Dugme from "../components/dugme";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ACTIONS } from "../db/state";
import { useStateContext } from "../db/state";
import useLocation, { procitajAdresuSigurno } from "../hooks/useLocation";
import { router } from "expo-router";
import { useNavigation } from "expo-router";
import { BackHandler } from "react-native";
import { posalji, javiAkoNijePoslato } from "../db/redSlanja";
import SlanjeModal from "../components/slanjeModal";

// Current time as "hh:mm:ss"
const trenutnoVreme = () => {
  const d = new Date();
  return [d.getHours(), d.getMinutes(), d.getSeconds()]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
};

const KomKomAktivnosti = () => {
  const navigation = useNavigation();
  const { state, dispatch } = useStateContext();
  // An activity already started (also after the app was closed / crashed and
  // reopened: the state is saved on the device) continues where it was
  const zapoceta = state.komAktivnosti || null;
  const [finalnaLokacija, setFinalnaLokacija] = useState(
    zapoceta?.odabranaLokacija ?? "",
  );
  const [drugaLokacija, setDrugaLokacija] = useState("");
  const [napomena, setNapomena] = useState("");
  const [km, setKm] = useState(zapoceta?.kmPocetak ?? 0);
  const [kmKraj, setKmKraj] = useState("");
  const [zapoceto, setZapoceto] = useState(!!zapoceta);
  const [procitanaAdresa, setProcitanaAdresa] = useState(!!zapoceta);
  const [btnClicked, setBtnClicked] = useState(false);
  const { latitude, longitude, getUserLocation } = useLocation();
  const [slanje, setSlanje] = useState(false);
  const insets = useSafeAreaInsets();

  const zapocni = async () => {
    setZapoceto(true);
    const pocetnaAdresa = await procitajAdresuSigurno(getUserLocation);
    setProcitanaAdresa(true);
    let tempLok = finalnaLokacija;
    if (finalnaLokacija == "0") tempLok = drugaLokacija;
    let action = {
      type: ACTIONS.KOMAKTIVNOSTI_START,
      data: {
        pocetnaAdresa: pocetnaAdresa,
        odabranaLokacija: tempLok,
        kmPocetak: km,
      },
    };
    dispatch(action);
  };

  const unesi = async () => {
    setSlanje(true);
    const zavrsnaLokacija = await procitajAdresuSigurno(getUserLocation);
    const podaci = {
      trenutniRadnik: state.trenutniRadnik,
      komAktivnosti: {
        ...state.komAktivnosti,
        zavrsnaLokacija: zavrsnaLokacija,
        kmKraj: kmKraj,
        napomena: napomena,
        kraj_aktivnosti: trenutnoVreme(),
      },
    };

    // Stored on the device first, then sent (max 10s wait with the
    // "Slanje podataka" popup); if there's no internet it's sent later
    const rezultat = await posalji("aktivnost", podaci);
    setSlanje(false);
    javiAkoNijePoslato(rezultat);

    dispatch({ type: ACTIONS.KOMAKTIVNOSTI_END });
    //Reset the values
    setDrugaLokacija("");
    setKm("");
    setKmKraj("");
    setNapomena("");
    setFinalnaLokacija("");
    setZapoceto(false);
    setProcitanaAdresa(false);
    setBtnClicked(false);

    //Gp back
    // router.dismissAll();
    router.replace("/komercijalistaPage");
  };

  useEffect(() => {
    // router.replace("/komKomAktivnosti");
    if (zapoceto) {
      if (finalnaLokacija == "0")
        navigation.setOptions({
          headerTitle: `Započeta komercijalna aktivnost u ${drugaLokacija}`,
        });
      else
        navigation.setOptions({
          headerTitle: `Započeta komercijalna aktivnost u ${finalnaLokacija}`,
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
                label="Lokacija"
                placeholder="Odaberite lokaciju"
                options={[
                  { label: "Druga lokacija", value: "0" },
                  ...komAktLokacije.map((item) => {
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
              <Dugme
                naslov="Započni"
                varijanta="potvrdi"
                veliko
                style={styles.btn}
                onPress={() => {
                  if (
                    finalnaLokacija == "" ||
                    (finalnaLokacija == "0" && drugaLokacija == "")
                  ) {
                    Alert.alert("Greška!", "Unesite lokaciju");
                  } else if (km == "" || Number(km) <= 0)
                    Alert.alert("Greška!", "Unesite početnu kilometražu");
                  else zapocni();
                }}
              />
            </>
          )}
          {zapoceto && (
            <>
              {/* Running activity: status bar instead of a full red screen */}
              <View style={styles.uToku}>
                <View style={styles.oznaka}>
                  <DefaultText style={styles.oznakaTxt}>U TOKU</DefaultText>
                </View>
                <DefaultText style={styles.uTokuTxt}>
                  Aktivnost je započeta. Početna kilometraža: {km} km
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
              <DefaultText style={styles.label}>Napomena:</DefaultText>
              <TextInput
                style={[styles.txtInput, styles.visok]}
                value={napomena}
                onChangeText={setNapomena}
                multiline={true}
              ></TextInput>

              <Dugme
                naslov="Završi"
                varijanta="opasno"
                veliko
                onemoguceno={btnClicked}
                style={styles.btn}
                onPress={() => {
                  if (!btnClicked) {
                    if (Number(kmKraj) < Number(km))
                      Alert.alert(
                        "Greška",
                        `Kilometraža mora biti veća od unete kilometraže na početku puta: ${km}km`
                      );
                    else if (Number(kmKraj) <= 0)
                      Alert.alert("Greška", "Unesite ispravnu završnu kilometražu");
                    else if (!procitanaAdresa)
                      Alert.alert(
                        "Pažnja!",
                        "Podaci se šalju bazi podataka, proverite da je internet uključen, zatim pričekajte koji trenutak pa probajte ponovo!"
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

export default KomKomAktivnosti;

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
