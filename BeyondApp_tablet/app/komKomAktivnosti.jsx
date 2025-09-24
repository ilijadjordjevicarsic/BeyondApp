import { View, TextInput, Pressable, StyleSheet, Text } from "react-native";
import { DefaultText } from "../components/text";
import { useState } from "react";
import { Colors } from "../constants/colors";
import lokacije from "../db/transportLocations";

const KomKomAktivnosti = () => {
  const [lokacija, setLokacija] = useState("");
  const lokacije = [
    {
      name: "",
    },
  ];
  const [napomena, setNapomena] = useState("");
  return (
    <View style={styles.container}>
      <Text style={styles.label}>Napomena:</Text>
      <TextInput
        style={styles.txtInput}
        value={napomena}
        keyboardType="numeric"
        onChangeText={setNapomena}
      ></TextInput>
    </View>
  );
};

export default KomKomAktivnosti;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.lightRed,
    padding: 25,
    // paddingBottom: 0,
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
