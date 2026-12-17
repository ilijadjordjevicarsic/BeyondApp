import { View, Pressable, StyleSheet } from "react-native";
import { DefaultText } from "./text";
import { boje, font, radijus, razmak, visina } from "../constants/theme";

const JEDINICE = [
  ["kg", "kg"],
  ["kom", "komad"],
];

// Unit choice: two radio buttons, "kg" and "komad".
// props: jedinica ("kg" | "kom"), onChange(nova), style
const IzborJedinice = ({ jedinica, onChange, style }) => (
  <View style={[styles.jedinice, style]}>
    {JEDINICE.map(([vrednost, naziv]) => {
      const izabrana = jedinica === vrednost;
      return (
        <Pressable
          key={vrednost}
          accessibilityRole="radio"
          accessibilityState={{ checked: izabrana }}
          onPress={() => onChange(vrednost)}
          style={({ pressed }) => [
            styles.jedinica,
            izabrana && styles.jedinicaIzabrana,
            pressed && !izabrana && { backgroundColor: boje.plavaSvetla },
          ]}
        >
          <View style={[styles.radio, izabrana && styles.radioIzabran]}>
            {izabrana && <View style={styles.radioTacka} />}
          </View>
          <DefaultText
            style={[styles.jedinicaTxt, izabrana && styles.jedinicaTxtIzabran]}
          >
            {naziv}
          </DefaultText>
        </Pressable>
      );
    })}
  </View>
);

export default IzborJedinice;

const styles = StyleSheet.create({
  jedinice: {
    flexDirection: "row",
    justifyContent: "center",
    gap: razmak.m,
  },
  jedinica: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: visina.dugme,
    paddingHorizontal: razmak.xl,
    backgroundColor: boje.povrsina,
    borderWidth: 1,
    borderColor: boje.ivicaJaka,
    borderRadius: radijus.m,
  },
  jedinicaIzabrana: {
    backgroundColor: boje.plavaSvetla,
    borderColor: boje.primarna,
  },
  radio: {
    width: 26,
    height: 26,
    borderRadius: radijus.pill,
    borderWidth: 2,
    borderColor: boje.ivicaJaka,
    alignItems: "center",
    justifyContent: "center",
    marginRight: razmak.m,
  },
  radioIzabran: {
    borderColor: boje.primarna,
  },
  radioTacka: {
    width: 12,
    height: 12,
    borderRadius: radijus.pill,
    backgroundColor: boje.primarna,
  },
  jedinicaTxt: {
    fontSize: font.veliki,
    fontWeight: "600",
    color: boje.tekstSporedni,
  },
  jedinicaTxtIzabran: {
    color: boje.primarna,
  },
});
