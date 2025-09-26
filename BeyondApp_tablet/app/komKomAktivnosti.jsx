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
import { Colors } from "../constants/colors";
import komAktLokacije from "../db/komercijalneAktivnostiLocations";
import Dropdown from "react-native-input-select";
import { ACTIONS } from "../db/state";
import { useStateContext } from "../db/state";
import useLocation from "../hooks/useLocation";
import { router } from "expo-router";
import { useNavigation } from "expo-router";
import { BackHandler } from "react-native";

const KomKomAktivnosti = () => {
  const navigation = useNavigation();
  const { state, dispatch } = useStateContext();
  const [finalnaLokacija, setFinalnaLokacija] = useState("");
  const [drugaLokacija, setDrugaLokacija] = useState("");
  const [napomena, setNapomena] = useState("");
  const [km, setKm] = useState(0);
  const [kmKraj, setKmKraj] = useState("");
  const [zapoceto, setZapoceto] = useState(false);
  const [procitanaAdresa, setProcitanaAdresa] = useState(false);
  const [btnClicked, setBtnClicked] = useState(false);
  const { latitude, longitude, getUserLocation } = useLocation();

  const zapocni = async () => {
    setZapoceto(true);
    await getUserLocation().then((resolve) => {
      setProcitanaAdresa(true);
      console.warn("Adresa je procitana");
      let tempLok = finalnaLokacija;
      if (finalnaLokacija == "0") tempLok = drugaLokacija;
      let action = {
        type: ACTIONS.KOMAKTIVNOSTI_START,
        data: {
          pocetnaAdresa: resolve[0].formattedAddress,
          odabranaLokacija: tempLok,
          kmPocetak: km,
        },
      };
      dispatch(action);
    });
  };

  const unesi = async () => {
    let resolve = await getUserLocation();
    //Dispatch the action
    let action = {
      type: ACTIONS.KOMAKTIVNOSTI_END,
      data: {
        zavrsnaLokacija: resolve[0].formattedAddress,
        kmKraj: kmKraj,
        napomena: napomena,
      },
    };
    dispatch(action);
    console.warn("Sta se ovde desilo?");
    // console.warn("Unesi fja u komAktivnost, dispatch gotov");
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
      {!zapoceto && (
        <ScrollView
          style={{ flex: 1, width: "100%" }}
          contentContainerStyle={{ paddingBottom: 25 }}
        >
          <Dropdown
            label="Lokacija"
            placeholder=""
            labelStyle={styles.label}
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
                  { backgroundColor: Colors.darkRed, color: "white" },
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
            value={km}
            keyboardType="numeric"
            onChangeText={(value) => setKm(Number(value))}
          ></TextInput>
          <Pressable
            style={styles.startBtn}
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
          >
            <DefaultText style={styles.startBtnTxt}>Započni</DefaultText>
          </Pressable>
        </ScrollView>
      )}
      {zapoceto && (
        <ScrollView
          style={{ flex: 1, width: "100%" }}
          contentContainerStyle={{ paddingBottom: 25 }}
        >
          <Text style={[styles.label, { color: Colors.white }]}>
            Kilometraža na kolima na kraju puta:
          </Text>
          <TextInput
            style={styles.txtInput}
            value={kmKraj}
            keyboardType="numeric"
            onChangeText={setKmKraj}
          ></TextInput>
          <Text style={styles.label}>Napomena:</Text>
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
                    `Kilometraža mora biti veća od unete kilometraže na početku puta: ${km}km`
                  );
                else if (Number(kmKraj) <= 0)
                  Alert.alert("Greška", "Unesite ispravnu završnu kilometražu");
                else if (!procitanaAdresa)
                  Alert.alert(
                    "Pažnja!",
                    "Podaci se šalju bazi podataka, proverite da je internet uključen, zatim pričekajte koji trenutak pa probajte ponovo!"
                  );
                else unesi();
                if (procitanaAdresa) setBtnClicked(true);
              }
            }}
          >
            <Text style={[styles.btnTxt, btnClicked && { color: "dark grey" }]}>
              Završi
            </Text>
          </Pressable>
        </ScrollView>
      )}
    </View>
  );
};

export default KomKomAktivnosti;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.lightRed,
    padding: 35,
    paddingBottom: 0,
    justifyContent: "space-between",
    alignItems: "center",
  },
  lokacijaView: {
    // flex: 1,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  label: {
    fontSize: 16,
    color: Colors.white,
    marginLeft: 5,
    alignSelf: "flex-start",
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
    backgroundColor: Colors.darkRed,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "white",
    padding: 20,
    paddingHorizontal: 40,
  },
  btnTxt: {
    fontSize: 20,
    color: Colors.white,
    fontWeight: "500",
  },
  startBtn: {
    marginTop: 30,
    alignSelf: "center",
    backgroundColor: Colors.lightBlue,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.blackGreen,
    padding: 20,
    paddingHorizontal: 40,
  },
  startBtnTxt: {
    fontSize: 20,
    color: Colors.blackGreen,
    fontWeight: "400",
  },
});
