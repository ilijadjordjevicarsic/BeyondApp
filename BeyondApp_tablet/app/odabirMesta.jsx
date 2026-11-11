import { Pressable, StyleSheet, View, Image } from "react-native";
import { DefaultText } from "../components/text";
import { router } from "expo-router";

import { useStateContext } from "../db/state";
import { ACTIONS } from "../db/state";
import { boje, font, radijus, razmak, senka } from "../constants/theme";

// First screen: choose the location (two big tiles)
const OdabirMesta = (props) => {
  const { dispatch } = useStateContext();
  // Commercial workers already on shift are listed at the top of the Teren
  // screen (unosRadnika), so they can always get back to their page.

  const changeLocation = (location) => {
    let action = {
      location: location,
      type: ACTIONS.CHANGE_LOCATION,
    };
    dispatch(action);
  };

  const Plocica = ({ naslov, opis, onPress }) => (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.plocica, pressed && styles.pritisnuto]}
    >
      <DefaultText style={styles.plocicaNaslov}>{naslov}</DefaultText>
      {!!opis && <DefaultText style={styles.plocicaOpis}>{opis}</DefaultText>}
    </Pressable>
  );

  return (
    <View style={styles.container}>
      <Image
        source={require("../assets/logo.png")}
        style={styles.logo}
        resizeMode="contain"
      />
      <DefaultText style={styles.naslov}>Odaberite lokaciju</DefaultText>
      <View style={styles.plocice}>
        <Plocica
          naslov="Niš"
          opis="Proizvodnja"
          onPress={() => {
            changeLocation("Nis");
            router.push("/radniciPage");
          }}
        />
        <Plocica
          naslov="Teren"
          onPress={() => {
            if (props.errorExists == true) alert(props.errorMessage);
            else {
              changeLocation("Teren");
              router.push("/unosRadnika");
            }
          }}
        />
      </View>
    </View>
  );
};

export default OdabirMesta;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: razmak.xxl,
    backgroundColor: boje.pozadina,
  },
  logo: {
    width: 110,
    height: 110,
    borderRadius: radijus.m,
    marginBottom: razmak.l,
  },
  naslov: {
    fontSize: font.naslov,
    fontWeight: "700",
    color: boje.navy,
    marginBottom: razmak.xxl,
  },
  plocice: {
    flexDirection: "row",
    gap: razmak.xxl,
  },
  plocica: {
    width: 320,
    height: 220,
    backgroundColor: boje.povrsina,
    borderRadius: radijus.l,
    borderWidth: 1,
    borderColor: boje.ivica,
    justifyContent: "center",
    alignItems: "center",
    ...senka,
  },
  pritisnuto: {
    backgroundColor: boje.plavaSvetla,
    borderColor: boje.plava,
  },
  plocicaNaslov: {
    fontSize: font.broj,
    fontWeight: "700",
    color: boje.primarna,
  },
  plocicaOpis: {
    fontSize: font.veliki,
    color: boje.tekstSporedni,
    marginTop: razmak.s,
  },
});
