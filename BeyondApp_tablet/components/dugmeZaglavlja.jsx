import { Pressable, StyleSheet } from "react-native";
import { DefaultText } from "./text";
import { boje, font, radijus, razmak } from "../constants/theme";

// Button in the header bar (top right), e.g. "Magacin".
// White on the sky-blue header, so it reads clearly as a button.
// varijanta="zuta": gold with navy text (e.g. "Paketi")
const DugmeZaglavlja = ({ naslov, onPress, varijanta }) => {
  const zuta = varijanta === "zuta";
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      hitSlop={8}
      style={({ pressed }) => [
        styles.dugme,
        zuta && styles.zuta,
        pressed && (zuta ? styles.zutaPritisnuta : styles.pritisnuto),
      ]}
    >
      <DefaultText style={[styles.tekst, zuta && styles.tekstZuta]}>
        {naslov}
      </DefaultText>
    </Pressable>
  );
};

export default DugmeZaglavlja;

const styles = StyleSheet.create({
  dugme: {
    height: 46,
    paddingVertical: 0,
    paddingHorizontal: razmak.xl,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: boje.povrsina,
    borderRadius: radijus.dugme,
    borderWidth: 1,
    borderColor: boje.plavaIvica,
  },
  pritisnuto: {
    backgroundColor: boje.plavaSvetla,
    borderColor: boje.primarna,
  },
  zuta: {
    backgroundColor: boje.pauza,
    borderColor: boje.pauzaPritisnuta,
  },
  zutaPritisnuta: {
    backgroundColor: boje.pauzaPritisnuta,
  },
  tekstZuta: {
    color: boje.naPauzi,
  },
  // Android adds extra font padding that is uneven for Quicksand (much more
  // room above the letters than below), which pushed the word down. Without
  // it the word sits in the middle: equal space above and below.
  tekst: {
    fontSize: font.veliki,
    fontWeight: "700",
    color: boje.primarna,
    includeFontPadding: false,
    textAlignVertical: "center",
  },
});
