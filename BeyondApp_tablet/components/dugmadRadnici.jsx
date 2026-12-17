import { useState } from "react";
import { View, StyleSheet } from "react-native";
import { router } from "expo-router";
import DugmeZaglavlja from "./dugmeZaglavlja";
import PaketiModal from "./paketiModal";
import { useStateContext } from "../db/state";
import { razmak } from "../constants/theme";

// Buttons at the top right of the Trenutni Radnici header: the yellow
// "Paketi" (only while there are started packages) and "Magacin"
const DugmadRadnici = () => {
  const { state } = useStateContext();
  const [paketi, setPaketi] = useState(false);
  const broj = Object.keys(state.paketi || {}).length;

  return (
    <View style={styles.red}>
      {broj > 0 && (
        <DugmeZaglavlja
          naslov={`Paketi (${broj})`}
          varijanta="zuta"
          onPress={() => setPaketi(true)}
        />
      )}
      <DugmeZaglavlja naslov="Magacin" onPress={() => router.push("/magacin")} />
      <PaketiModal visible={paketi} onZatvori={() => setPaketi(false)} />
    </View>
  );
};

export default DugmadRadnici;

const styles = StyleSheet.create({
  red: {
    flexDirection: "row",
    alignItems: "center",
    gap: razmak.m,
  },
});
