import { View, ActivityIndicator, StyleSheet } from "react-native";
import { DefaultText } from "./text";
import { Colors } from "../constants/colors";
import FiksniModal from "./fiksniModal";

// Blocking popup shown while data is being sent to the database.
// It can't be dismissed by tapping or with the back button.
const SlanjeModal = ({ visible, tekst = "Slanje podataka u bazu..." }) => {
  return (
    <FiksniModal visible={visible} pozadina="rgba(0, 0, 0, 0.5)">
      <View style={styles.kutija}>
        <ActivityIndicator size="large" color={Colors.darkBlue} />
        <DefaultText style={styles.tekst}>{tekst}</DefaultText>
        <DefaultText style={styles.podtekst}>Molimo sačekajte</DefaultText>
      </View>
    </FiksniModal>
  );
};

export default SlanjeModal;

const styles = StyleSheet.create({
  kutija: {
    backgroundColor: Colors.lightBlue,
    borderRadius: 30,
    borderWidth: 2,
    borderColor: Colors.darkBlue,
    paddingVertical: 40,
    paddingHorizontal: 60,
    alignItems: "center",
    minWidth: 360,
  },
  tekst: {
    fontSize: 26,
    fontWeight: "600",
    color: Colors.darkBlue,
    marginTop: 20,
    textAlign: "center",
  },
  podtekst: {
    fontSize: 18,
    color: Colors.darkBlue,
    marginTop: 8,
    textAlign: "center",
  },
});
