import { Pressable, StyleSheet } from "react-native";
import { DefaultText } from "./text";
import { boje, font, radijus, razmak, senka } from "../constants/theme";

// Big tile button for choice screens (Magacin, Ulazni magacin).
// onemoguceno: grey and can't be pressed (a feature that isn't ready yet)
const Plocica = ({ naslov, onPress, onemoguceno = false, style }) => (
  <Pressable
    accessibilityRole="button"
    accessibilityState={{ disabled: onemoguceno }}
    disabled={onemoguceno}
    onPress={onPress}
    style={({ pressed }) => [
      styles.plocica,
      pressed && styles.pritisnuto,
      onemoguceno && styles.onemoguceno,
      style,
    ]}
  >
    <DefaultText
      style={[styles.naslov, onemoguceno && styles.naslovOnemogucen]}
    >
      {naslov}
    </DefaultText>
  </Pressable>
);

export default Plocica;

// Screen with tiles centered in the middle (scrolls if it doesn't fit)
export const ekranPlocica = StyleSheet.create({
  ekran: {
    flex: 1,
    backgroundColor: boje.pozadina,
  },
  sadrzaj: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingTop: razmak.xxl,
  },
  plocice: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: razmak.xxl,
  },
});

const styles = StyleSheet.create({
  plocica: {
    width: 360,
    height: 220,
    paddingHorizontal: 24,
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
  onemoguceno: {
    backgroundColor: boje.onemoguceno,
    borderColor: boje.onemoguceno,
    elevation: 0,
    shadowOpacity: 0,
  },
  naslov: {
    fontSize: font.naslov,
    fontWeight: "700",
    color: boje.primarna,
    textAlign: "center",
  },
  naslovOnemogucen: {
    color: boje.onemogucenoTekst,
  },
});
