import { Pressable, StyleSheet } from "react-native";
import { DefaultText } from "../components/text";
import { View } from "react-native";
import { router } from "expo-router";
import { Colors } from "../constants/colors";
import { useState, useEffect } from "react";
import { useStateContext } from "../db/state";
import { ACTIONS } from "../db/state";

const OdabirMesta = (props) => {
  const [pressed, setPressed] = useState([false, false, false]);
  const { state, dispatch } = useStateContext();

  useEffect(() => {
    if (state.lokacija == "Teren" && state.radnici)
      router.push("/komercijalistaPage");
  }, []);

  const changeLocation = (location) => {
    let action = {
      location: location,
      type: ACTIONS.CHANGE_LOCATION,
    };
    dispatch(action);
  };

  return (
    <View style={styles.container}>
      <Pressable
        style={[
          styles.btn,
          pressed[0] && { backgroundColor: Colors.darkGreen },
        ]}
        onPress={() => {
          changeLocation("Nis");
          router.push("/radniciPage");
        }}
        onPressIn={() => {
          setPressed([true, false, false]);
        }}
        onPressOut={() => {
          setPressed([false, false, false]);
        }}
      >
        <DefaultText style={pressed[0] ? styles.txtHighlight : styles.txt}>
          Niš
        </DefaultText>
      </Pressable>

      <Pressable
        style={[
          styles.btn,
          pressed[1] && { backgroundColor: Colors.darkGreen },
        ]}
        onPress={() => {
          changeLocation("Beograd");
          router.push("/radniciPage");
        }}
        onPressIn={() => {
          setPressed([false, true, false]);
        }}
        onPressOut={() => {
          setPressed([false, false, false]);
        }}
      >
        <DefaultText style={pressed[1] ? styles.txtHighlight : styles.txt}>
          Beograd
        </DefaultText>
      </Pressable>
      <Pressable
        style={[
          styles.btn,
          pressed[2] && { backgroundColor: Colors.darkGreen },
        ]}
        onPress={() => {
          if (props.errorExists == true) alert(props.errorMessage);
          else {
            changeLocation("Teren");
            router.push("/unosRadnika");
          }
        }}
        onPressIn={() => {
          setPressed([false, false, true]);
        }}
        onPressOut={() => {
          setPressed([false, false, false]);
        }}
      >
        <DefaultText style={pressed[2] ? styles.txtHighlight : styles.txt}>
          Teren
        </DefaultText>
      </Pressable>
    </View>
  );
};

export default OdabirMesta;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    backgroundColor: Colors.lightGreen,
  },
  btn: {
    backgroundColor: Colors.white,
    padding: 20,
    paddingHorizontal: 50,
    // width: "25%",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.darkGreen,
    margin: 15,
  },
  txt: {
    fontSize: 23,
    fontWeight: "600",
    color: Colors.darkGreen,
    textAlign: "center",
  },
  txtHighlight: {
    fontSize: 23,
    fontWeight: "600",
    color: Colors.white,
  },
});
