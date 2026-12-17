import { Pressable, StyleSheet, View } from "react-native";
import { DefaultText } from "./text";
import { boje, font, radijus, razmak, visina } from "../constants/theme";

// Filled variants (strong) and their soft "tonal" versions (blago).
// Every button has a thin 1px border: a slightly darker shade of its color
// on filled buttons (crisp edge), the same hue on tonal ones.
// Text on a fill always uses its pair from the palette (naPrimarnoj, naPauzi...).
const VARIJANTE = {
  primarna: {
    puno: { pozadina: boje.primarna, pritisnuto: boje.primarnaPritisnuta, tekst: boje.naPrimarnoj, ivica: boje.primarnaPritisnuta },
    blago: { pozadina: boje.plavaSvetla, pritisnuto: boje.plavaSrednja, tekst: boje.primarna, ivica: boje.plavaIvica },
  },
  potvrdi: {
    puno: { pozadina: boje.zelena, pritisnuto: boje.zelenaPritisnuta, tekst: boje.naZelenoj, ivica: boje.zelenaPritisnuta },
    blago: { pozadina: boje.zelenaSvetla, pritisnuto: "#D7EEE2", tekst: boje.zelenaPritisnuta, ivica: boje.zelenaIvica },
  },
  opasno: {
    puno: { pozadina: boje.crvena, pritisnuto: boje.crvenaPritisnuta, tekst: boje.naCrvenoj, ivica: boje.crvenaPritisnuta },
    blago: { pozadina: boje.crvenaSvetla, pritisnuto: boje.crvenaSrednja, tekst: boje.crvenaPritisnuta, ivica: boje.crvenaIvica },
  },
  // Pause: filled sky, dark text (naPauzi)
  pauza: {
    puno: { pozadina: boje.pauza, pritisnuto: boje.pauzaPritisnuta, tekst: boje.naPauzi, ivica: boje.pauzaPritisnuta },
    blago: { pozadina: boje.pauzaSvetla, pritisnuto: boje.pauzaIvica, tekst: boje.pauzaTekst, ivica: boje.pauzaIvica },
  },
  sekundarna: {
    puno: { pozadina: boje.povrsina, pritisnuto: boje.plavaSvetla, tekst: boje.primarna, ivica: boje.ivicaJaka },
    blago: { pozadina: boje.povrsina, pritisnuto: boje.plavaSvetla, tekst: boje.primarna, ivica: boje.ivicaJaka },
  },
};

// The one button used everywhere. Comfortable touch target, moderate corners.
// props:
//   naslov       text on the button
//   varijanta    "primarna" | "potvrdi" | "opasno" | "pauza" | "sekundarna"
//   blago        soft (tonal) look instead of the strong filled one
//   veliko       a bit taller, for the main action on a screen
//   siroko       stretch to the full width
//   onemoguceno  grey look; onPress still runs, so the screen can explain why
//   ikona        function (color) => element, shown instead of the text
//                (e.g. an X drawn with lines, always centered)
//   style, tekstStyle  extra styles
const Dugme = ({
  naslov,
  onPress,
  varijanta = "primarna",
  blago = false,
  veliko = false,
  siroko = false,
  onemoguceno = false,
  ikona,
  style,
  tekstStyle,
}) => {
  const grupa = VARIJANTE[varijanta] || VARIJANTE.primarna;
  const v = blago ? grupa.blago : grupa.puno;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.dugme,
        { minHeight: veliko ? visina.dugmeVeliko : visina.dugme },
        {
          backgroundColor: onemoguceno
            ? boje.onemoguceno
            : pressed
              ? v.pritisnuto
              : v.pozadina,
          borderColor: onemoguceno
            ? boje.onemoguceno
            : v.ivica || (pressed ? v.pritisnuto : v.pozadina),
        },
        siroko && { alignSelf: "stretch" },
        style,
      ]}
    >
      {ikona ? (
        ikona(onemoguceno ? boje.onemogucenoTekst : v.tekst)
      ) : (
        <DefaultText
          style={[
            styles.tekst,
            { fontSize: veliko ? font.veliki + 1 : font.veliki - 1 },
            { color: onemoguceno ? boje.onemogucenoTekst : v.tekst },
            tekstStyle,
          ]}
        >
          {naslov}
        </DefaultText>
      )}
    </Pressable>
  );
};

export default Dugme;

// Row of buttons with equal widths (for Da / Ne etc.)
export const RedDugmica = ({ children, style }) => (
  <View style={[styles.red, style]}>{children}</View>
);

const styles = StyleSheet.create({
  dugme: {
    borderRadius: radijus.dugme,
    borderWidth: 1,
    paddingHorizontal: razmak.xl,
    paddingVertical: razmak.s,
    justifyContent: "center",
    alignItems: "center",
  },
  tekst: {
    fontWeight: "600",
    textAlign: "center",
    letterSpacing: 0.2,
  },
  red: {
    flexDirection: "row",
    gap: razmak.m,
  },
});
