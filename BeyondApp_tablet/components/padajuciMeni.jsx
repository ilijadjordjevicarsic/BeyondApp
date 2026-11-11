import { View, Text, StyleSheet } from "react-native";
import Dropdown from "react-native-input-select";
import { boje, font, radijus, razmak } from "../constants/theme";

// Dropdown (react-native-input-select) with the app's big, readable styling.
// Same props as the library's Dropdown; anything passed in overrides these.

const VISINA_LABELE = 26; // lineHeight of the label
const RAZMAK_LABELE = razmak.s;
const VISINA_POLJA = 62;
const VISINA_STRELICE = 32;

const VELICINA_KRUGA = 24;

// Tick shown inside the chosen option's circle
const Kvacica = () => (
  <View style={styles.kvacica}>
    <Text style={styles.kvacicaTxt}>✓</Text>
  </View>
);

const Strelica = () => (
  <View style={styles.strelica}>
    <Text style={styles.strelicaTxt}>▼</Text>
  </View>
);

const PadajuciMeni = (props) => (
  <Dropdown
    primaryColor={boje.primarna}
    dropdownContainerStyle={styles.okvir}
    labelStyle={styles.labela}
    dropdownStyle={styles.polje}
    placeholderStyle={styles.placeholder}
    selectedItemStyle={styles.izabrano}
    dropdownIcon={<Strelica />}
    // Arrow vertically centered in the field (the library expects small fields)
    dropdownIconStyle={{
      top:
        (props.label ? VISINA_LABELE + RAZMAK_LABELE : 0) +
        (VISINA_POLJA - VISINA_STRELICE) / 2,
      right: razmak.xl,
    }}
    // Light checkbox: white square with a thin border, blue with a white tick when chosen
    checkboxControls={{
      checkboxSize: VELICINA_KRUGA,
      checkboxStyle: styles.krug,
      checkboxUnselectedColor: boje.povrsina,
      checkboxComponent: <Kvacica />,
      checkboxLabelStyle: styles.opcija,
    }}
    modalControls={{
      modalBackgroundStyle: { backgroundColor: boje.zatamnjenje },
      modalOptionsContainerStyle: styles.lista,
    }}
    {...props}
  />
);

export default PadajuciMeni;

const styles = StyleSheet.create({
  okvir: {
    marginBottom: razmak.l,
  },
  labela: {
    fontSize: font.telo,
    lineHeight: VISINA_LABELE,
    fontFamily: "Quicksand-SemiBold",
    color: boje.tekst,
    marginBottom: RAZMAK_LABELE,
  },
  polje: {
    minHeight: VISINA_POLJA,
    backgroundColor: boje.povrsina,
    borderRadius: radijus.m,
    borderWidth: 1,
    borderColor: boje.ivicaJaka,
    paddingHorizontal: razmak.xl,
    paddingRight: 64,
  },
  placeholder: {
    fontSize: font.veliki,
    fontFamily: "Quicksand-Regular",
    color: boje.tekstSporedni,
  },
  izabrano: {
    fontSize: font.veliki,
    fontFamily: "Quicksand-SemiBold",
    color: boje.navy,
  },
  strelica: {
    height: VISINA_STRELICE,
    justifyContent: "center",
  },
  strelicaTxt: {
    fontSize: 16,
    color: boje.plava,
  },
  // Rounded-square checkbox, thin light-blue border, blue fill when chosen
  krug: {
    borderRadius: 4,
    borderWidth: 1,
    borderColor: boje.plavaIvica,
    padding: 2,
    backgroundColor: boje.plava, // fill when chosen
  },
  kvacica: {
    width: VELICINA_KRUGA,
    height: VELICINA_KRUGA,
    alignItems: "center",
    justifyContent: "center",
  },
  kvacicaTxt: {
    color: boje.bela,
    fontSize: 16,
    fontWeight: "bold",
  },
  opcija: {
    fontSize: font.veliki,
    fontFamily: "Quicksand-Medium",
    color: boje.navy,
    paddingVertical: razmak.s,
  },
  lista: {
    padding: razmak.xl,
    borderTopLeftRadius: radijus.l,
    borderTopRightRadius: radijus.l,
  },
});
