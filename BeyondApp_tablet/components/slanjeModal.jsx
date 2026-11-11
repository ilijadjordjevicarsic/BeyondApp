import { View, ActivityIndicator, StyleSheet } from "react-native";
import { DefaultText } from "./text";
import { boje, font, radijus, razmak, senka } from "../constants/theme";
import FiksniModal from "./fiksniModal";

// Blocking popup shown while data is being sent to the database.
// It can't be dismissed by tapping or with the back button.
const SlanjeModal = ({ visible, tekst = "Slanje podataka u bazu..." }) => {
  return (
    <FiksniModal visible={visible}>
      <View style={styles.kutija}>
        <ActivityIndicator size="large" color={boje.primarna} />
        <DefaultText style={styles.tekst}>{tekst}</DefaultText>
        <DefaultText style={styles.podtekst}>Molimo sačekajte</DefaultText>
      </View>
    </FiksniModal>
  );
};

export default SlanjeModal;

const styles = StyleSheet.create({
  kutija: {
    backgroundColor: boje.povrsina,
    borderRadius: radijus.l,
    paddingVertical: razmak.xxxl,
    paddingHorizontal: razmak.xxxl + razmak.l,
    alignItems: "center",
    minWidth: 460,
    ...senka,
  },
  tekst: {
    fontSize: font.podnaslov,
    fontWeight: "700",
    color: boje.navy,
    marginTop: razmak.xl,
    textAlign: "center",
  },
  podtekst: {
    fontSize: font.telo,
    color: boje.tekstSporedni,
    marginTop: razmak.s,
    textAlign: "center",
  },
});
