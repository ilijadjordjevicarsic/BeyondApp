import { View, StyleSheet } from "react-native";
import { DefaultText } from "./text";
import { sadrzajPaketa, ukupnoKomada } from "../db/paketi";
import { boje, font, radijus, razmak } from "../constants/theme";

// What is in a package: one row per product with the number of pieces,
// and the total at the bottom
// prazno: text when nothing is in it
const SadrzajPaketa = ({ paket, style, prazno = "Paket je još prazan" }) => {
  const stavke = sadrzajPaketa(paket);
  if (stavke.length === 0)
    return (
      <DefaultText style={[styles.prazno, style]}>{prazno}</DefaultText>
    );
  return (
    <View style={[styles.tabela, style]}>
      {stavke.map((s, i) => (
        <View key={s.proizvodId} style={[styles.red, i > 0 && styles.ivica]}>
          <DefaultText style={styles.ime}>{s.ime}</DefaultText>
          <DefaultText style={styles.broj}>{s.kolicina} kom</DefaultText>
        </View>
      ))}
      <View style={[styles.red, styles.ukupno]}>
        <DefaultText style={styles.ukupnoTxt}>Ukupno</DefaultText>
        <DefaultText style={styles.ukupnoTxt}>
          {ukupnoKomada(stavke)} kom
        </DefaultText>
      </View>
    </View>
  );
};

export default SadrzajPaketa;

const styles = StyleSheet.create({
  tabela: {
    borderWidth: 1,
    borderColor: boje.ivica,
    borderRadius: radijus.m,
    backgroundColor: boje.povrsina,
    overflow: "hidden",
  },
  red: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: razmak.l,
    paddingVertical: razmak.s,
    gap: razmak.l,
  },
  ivica: {
    borderTopWidth: 1,
    borderTopColor: boje.ivica,
  },
  ime: {
    flex: 1,
    fontSize: font.telo,
    color: boje.tekst,
  },
  broj: {
    fontSize: font.telo,
    fontWeight: "700",
    color: boje.navy,
  },
  ukupno: {
    borderTopWidth: 1,
    borderTopColor: boje.ivicaJaka,
    backgroundColor: boje.plavaSvetla,
  },
  ukupnoTxt: {
    fontSize: font.telo,
    fontWeight: "700",
    color: boje.navy,
  },
  prazno: {
    fontSize: font.telo,
    color: boje.tekstSporedni,
    fontStyle: "italic",
  },
});
