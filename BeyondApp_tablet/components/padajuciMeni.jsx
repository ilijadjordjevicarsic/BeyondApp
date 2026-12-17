import { View, StyleSheet } from "react-native";
import Dropdown from "react-native-input-select";
import { boje, font, radijus, razmak, visina } from "../constants/theme";
import Kvacica from "./kvacica";

// Dropdown (react-native-input-select) with the app's big, readable styling.
// Same props as the library's Dropdown; anything passed in overrides these.

const VISINA_LABELE = 30; // lineHeight of the label
const RAZMAK_LABELE = razmak.s;
// The field is always exactly VISINA_POLJA tall: text line + equal padding
// above and below + 1px border. The arrow is centered in that same height.
const VISINA_POLJA = 62;
const VISINA_REDA = 28; // line height of the text in the field
const IVICA = 1;
const RAZMAK_U_POLJU = (VISINA_POLJA - VISINA_REDA - 2 * IVICA) / 2; // 16
const VELICINA_STRELICE = 12; // the "⌄" is a 12x12 corner turned 45°

const VELICINA_KRUGA = 24;

// Tick shown inside the chosen option's circle
const KvacicaOpcije = () => (
  <Kvacica velicina={VELICINA_KRUGA} boja={boje.bela} />
);

// Arrow "⌄" drawn with two lines (the "▼" character came from a fallback
// font: stretched and off-center). Nudged up so the V sits in the middle.
const Strelica = () => (
  <View style={styles.strelica}>
    <View style={styles.strelicaV} />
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
    // error="..." : red border and a red message under the field
    dropdownErrorStyle={styles.poljeGreska}
    dropdownErrorTextStyle={styles.greska}
    // isSearchable: big search field at the top of the list
    searchControls={{
      textInputStyle: styles.pretraga,
      textInputContainerStyle: styles.pretragaOkvir,
      textInputProps: {
        placeholder: "Pretraga...",
        placeholderTextColor: boje.tekstSporedni,
      },
    }}
    listControls={{ emptyListMessage: "Nema rezultata" }}
    listComponentStyles={{ listEmptyComponentStyle: styles.prazno }}
    dropdownIcon={<Strelica />}
    // Arrow area as tall as the field, arrow in its middle
    dropdownIconStyle={{
      top: props.label ? VISINA_LABELE + RAZMAK_LABELE : 0,
      height: VISINA_POLJA,
      justifyContent: "center",
      right: razmak.xl,
    }}
    // Light checkbox: white square with a thin border, blue with a white tick when chosen
    checkboxControls={{
      checkboxSize: VELICINA_KRUGA,
      checkboxStyle: styles.krug,
      checkboxUnselectedColor: boje.povrsina,
      checkboxComponent: <KvacicaOpcije />,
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
    paddingVertical: RAZMAK_U_POLJU,
    backgroundColor: boje.povrsina,
    borderRadius: radijus.m,
    borderWidth: IVICA,
    borderColor: boje.ivicaJaka,
    paddingHorizontal: razmak.xl,
    paddingRight: 64,
  },
  placeholder: {
    fontSize: font.veliki,
    lineHeight: VISINA_REDA,
    fontFamily: "Quicksand-Regular",
    color: boje.tekstSporedni,
  },
  izabrano: {
    fontSize: font.veliki,
    lineHeight: VISINA_REDA,
    fontFamily: "Quicksand-SemiBold",
    color: boje.navy,
  },
  poljeGreska: {
    borderColor: boje.crvena,
  },
  greska: {
    color: boje.crvena,
    fontSize: font.telo,
    fontFamily: "Quicksand-SemiBold",
    marginTop: razmak.xs,
  },
  pretragaOkvir: {
    marginBottom: razmak.m,
  },
  pretraga: {
    minHeight: visina.unos,
    backgroundColor: boje.povrsina,
    borderRadius: radijus.m,
    borderWidth: 1,
    borderColor: boje.ivicaJaka,
    paddingHorizontal: razmak.l,
    fontSize: font.veliki,
    fontFamily: "Quicksand-Medium",
    color: boje.tekst,
  },
  prazno: {
    fontSize: font.veliki,
    fontFamily: "Quicksand-Medium",
    color: boje.tekstSporedni,
  },
  strelica: {
    width: 24,
    height: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  strelicaV: {
    width: VELICINA_STRELICE,
    height: VELICINA_STRELICE,
    borderRightWidth: 2.5,
    borderBottomWidth: 2.5,
    borderColor: boje.plava,
    transform: [{ translateY: -VELICINA_STRELICE * 0.35 }, { rotate: "45deg" }],
  },
  // Rounded-square checkbox, thin light-blue border, blue fill when chosen
  krug: {
    borderRadius: 4,
    borderWidth: 1,
    borderColor: boje.plavaIvica,
    padding: 2,
    backgroundColor: boje.plava, // fill when chosen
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
