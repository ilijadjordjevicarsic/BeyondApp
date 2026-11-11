import { useEffect, useState } from "react";
import { View, StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { DefaultText } from "./text";
import { boje, font, radijus, razmak } from "../constants/theme";
import { pratiBrojNaCekanju } from "../db/redSlanja";

// Small label in the corner while records are waiting to be sent (no
// internet). Disappears once everything is in the database. Doesn't block taps.
const NaCekanju = () => {
  const [broj, setBroj] = useState(0);
  const insets = useSafeAreaInsets();

  useEffect(() => pratiBrojNaCekanju(setBroj), []);

  if (broj === 0) return null;
  return (
    <View
      pointerEvents="none"
      style={[
        styles.oznaka,
        { bottom: 10 + insets.bottom, left: 10 + insets.left },
      ]}
    >
      <DefaultText style={styles.tekst}>
        Čeka slanje u bazu: {broj}
      </DefaultText>
    </View>
  );
};

export default NaCekanju;

const styles = StyleSheet.create({
  oznaka: {
    position: "absolute",
    backgroundColor: boje.upozorenjeSvetla,
    borderColor: boje.upozorenjeIvica,
    borderWidth: 1,
    borderRadius: radijus.m,
    paddingVertical: razmak.s,
    paddingHorizontal: razmak.l,
    opacity: 0.97,
  },
  tekst: {
    fontSize: font.mali + 2,
    color: boje.upozorenjeTekst,
    fontWeight: "700",
  },
});
