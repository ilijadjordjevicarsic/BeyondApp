import {
  View,
  StyleSheet,
  TextInput,
  ScrollView,
  Text,
  Pressable,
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

const KomTransport = () => {
  const navigation = useNavigation();
  const { state, dispatch } = useStateContext();
  const [finalnaLokacija, setFinalnaLokacija] = useState("");
  const [firma, setFirma] = useState("");
  const [faktura, setFaktura] = useState("");
  const [vrednostFakture, setVrednostFakture] = useState("");
  const [drugaLokacija, setDrugaLokacija] = useState("");
  const [napomena, setNapomena] = useState("");
  const [km, setKm] = useState(0);
  const [kmKraj, setKmKraj] = useState("");
  const [zapoceto, setZapoceto] = useState(false);
  const [procitanaAdresa, setProcitanaAdresa] = useState(false);
  const [btnClicked, setBtnClicked] = useState(false);
  const { latitude, longitude, getUserLocation } = useLocation();

  const unesi = async () => {
    await getUserLocation().then((resolve) => {
      //Dispatch the action
      let action = {
        type: ACTIONS.TRANSPORT_END,
        data: {
          zavrsnaLokacija: resolve[0].formattedAddress,
          kmKraj: kmKraj,
          napomena: napomena,
        },
      };
      dispatch(action);
      //Reset the values
      setDrugaLokacija("");
      setFaktura("");
      setFirma("");
      setKm("");
      setKmKraj("");
      setNapomena("");
      setVrednostFakture("");
      setFinalnaLokacija("");
      setZapoceto(false);
      setProcitanaAdresa(false);
      setBtnClicked(false);

      //Gp back
      // router.dismissAll();
      router.replace("/komercijalistaPage");
    });
  };

  useEffect(() => {
    if (zapoceto) {
      if (finalnaLokacija == "0")
        navigation.setOptions({
          headerTitle: `Započet transport ka ${drugaLokacija}, faktura br. ${faktura}`,
          gestureEnabled: false,
          headerBackVisible: false,
        });
      else
        navigation.setOptions({
          headerTitle: `Započet transport ka ${finalnaLokacija}, faktura br. ${faktura}`,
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
    let temp = await getUserLocation().then((resolve) => {
      setProcitanaAdresa(true);
      console.warn("Procitana je adresa");
      let tempLok = finalnaLokacija;
      if (finalnaLokacija == "0") tempLok = drugaLokacija;
      let action = {
        type: ACTIONS.TRANSPORT_START,
        data: {
          pocetnaAdresa: resolve[0].formattedAddress,
          faktura: faktura,
          vrednostFakture: vrednostFakture,
          firma: firma,
          odabranaLokacija: tempLok,
          kmPocetak: km,
        },
      };
      dispatch(action);
    });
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
              label="Firma"
              placeholder=""
              labelStyle={styles.label}
              options={[
                { label: "Beyond d.o.o.", value: "BeyondDOO" },
                { label: "Beyond p.r.", value: "BeyondPR" },
                { label: "SuperFood", value: "SuperFood" },
              ]}
              selectedValue={firma}
              onValueChange={(item) => setFirma(item)}
              // isSearchable
            ></Dropdown>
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
            <Text style={styles.label}>Faktura</Text>
            <TextInput
              style={styles.txtInput}
              value={faktura}
              onChangeText={setFaktura}
            ></TextInput>

            <Text style={styles.label}>Vrednost fakture</Text>
            <TextInput
              style={styles.txtInput}
              value={vrednostFakture}
              keyboardType="numeric"
              onChangeText={setVrednostFakture}
            ></TextInput>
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
              style={styles.btn}
              onPress={() => {
                if (
                  firma == "" ||
                  finalnaLokacija == "" ||
                  faktura == "" ||
                  vrednostFakture == "0" ||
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
                      `Kilometraža mora biti veća od unete kilometraže na početku puta: ${km}km`
                    );
                  else if (Number(kmKraj) <= 0)
                    Alert.alert(
                      "Greška",
                      "Unesite ispravnu završnu kilometražu"
                    );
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
