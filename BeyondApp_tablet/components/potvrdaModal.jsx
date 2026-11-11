import { View, StyleSheet } from "react-native";
import FiksniModal from "./fiksniModal";
import Dugme, { RedDugmica } from "./dugme";
import { DefaultText } from "./text";
import { boje, font, radijus, razmak, senka } from "../constants/theme";

// Yes/No question popup, e.g. "Jeste li sigurni ... za: / Ime?".
// "Da" stays on the left, as it always was in the app.
// props: visible, pitanje, ime, daNaslov, neNaslov, daVarijanta, onDa, onNe
const PotvrdaModal = ({
  visible,
  pitanje,
  ime,
  daNaslov = "Da",
  neNaslov = "Ne",
  daVarijanta = "potvrdi",
  onDa,
  onNe,
}) => (
  <FiksniModal visible={visible} onRequestClose={onNe} onBackdropPress={onNe}>
    <View style={styles.kutija}>
      <DefaultText style={styles.pitanje}>{pitanje}</DefaultText>
      {ime ? <DefaultText style={styles.ime}>{ime}</DefaultText> : null}
      <RedDugmica style={styles.dugmici}>
        <Dugme
          naslov={daNaslov}
          varijanta={daVarijanta}
          onPress={onDa}
          veliko
          style={styles.dugme}
        />
        <Dugme
          naslov={neNaslov}
          varijanta="sekundarna"
          onPress={onNe}
          veliko
          style={styles.dugme}
        />
      </RedDugmica>
    </View>
  </FiksniModal>
);

export default PotvrdaModal;

export const styles = StyleSheet.create({
  kutija: {
    width: "60%",
    maxWidth: 760,
    backgroundColor: boje.povrsina,
    borderRadius: radijus.l,
    paddingVertical: razmak.xxxl,
    paddingHorizontal: razmak.xxl,
    alignItems: "center",
    ...senka,
  },
  pitanje: {
    fontSize: font.podnaslov,
    textAlign: "center",
    color: boje.tekst,
  },
  ime: {
    fontSize: font.naslov + 4,
    fontWeight: "700",
    textAlign: "center",
    color: boje.navy,
    marginTop: razmak.m,
  },
  dugmici: {
    alignSelf: "stretch",
    marginTop: razmak.xxl,
  },
  dugme: {
    flex: 1,
  },
});
