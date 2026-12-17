import { View, Pressable, StyleSheet } from "react-native";
import { DefaultText } from "./text";
import Iks from "./iks";
import { boje, font, radijus, razmak } from "../constants/theme";

// Popup title, centered, with a round ✕ (close) button on the right
const ZaglavljeModala = ({ naslov, podnaslov, onZatvori }) => (
  <View style={styles.zaglavlje}>
    <DefaultText style={styles.naslov}>{naslov}</DefaultText>
    {!!podnaslov && (
      <DefaultText style={styles.podnaslov}>{podnaslov}</DefaultText>
    )}
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Zatvori"
      hitSlop={8}
      style={({ pressed }) => [
        styles.x,
        pressed && { backgroundColor: boje.plavaSvetla },
      ]}
      onPress={onZatvori}
    >
      <Iks velicina={16} boja={boje.tekstSporedni} />
    </Pressable>
  </View>
);

export default ZaglavljeModala;

// Shared look of the warehouse popups (box + scrolling content)
export const stilModala = StyleSheet.create({
  kutija: {
    width: "86%",
    maxWidth: 1100,
    maxHeight: "92%",
    backgroundColor: boje.povrsina,
    borderRadius: radijus.l,
    borderWidth: 1,
    borderColor: boje.ivica,
    overflow: "hidden",
  },
  sadrzaj: {
    paddingVertical: razmak.xxl,
    paddingHorizontal: razmak.xxl,
  },
  labela: {
    fontSize: font.telo,
    fontWeight: "600",
    color: boje.tekst,
    marginBottom: razmak.s,
  },
  unos: {
    minHeight: 62,
    backgroundColor: boje.povrsina,
    borderWidth: 1,
    borderColor: boje.ivicaJaka,
    borderRadius: radijus.m,
    paddingHorizontal: razmak.l,
    paddingVertical: razmak.s,
    fontSize: font.veliki,
    fontFamily: "Quicksand-Medium",
    color: boje.tekst,
  },
  unosGreska: {
    borderColor: boje.crvena,
  },
  greska: {
    color: boje.crvena,
    fontSize: font.telo,
    fontWeight: "600",
    marginTop: razmak.xs,
  },
  polje: {
    marginBottom: razmak.l,
  },
  glavnoDugme: {
    marginTop: razmak.xl,
    alignSelf: "center",
    minWidth: "60%",
  },
});

const styles = StyleSheet.create({
  zaglavlje: {
    alignItems: "center",
    justifyContent: "center",
    minHeight: 46,
    marginBottom: razmak.xl,
    paddingHorizontal: 64,
  },
  naslov: {
    fontSize: font.naslov,
    fontWeight: "700",
    color: boje.navy,
    textAlign: "center",
  },
  podnaslov: {
    fontSize: font.telo,
    color: boje.tekstSporedni,
    textAlign: "center",
    marginTop: razmak.xs,
  },
  x: {
    position: "absolute",
    right: 0,
    top: 0,
    width: 46,
    height: 46,
    borderRadius: radijus.pill,
    backgroundColor: boje.pozadina,
    alignItems: "center",
    justifyContent: "center",
  },
});
