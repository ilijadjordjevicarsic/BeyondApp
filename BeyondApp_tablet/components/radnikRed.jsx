import { useEffect, useState } from "react";
import { View, Pressable, StyleSheet } from "react-native";
import { DefaultText } from "./text";
import Dugme from "./dugme";
import { formatTrajanje } from "../db/izvestaj";
import { boje, font, radijus, razmak, senka, visina } from "../constants/theme";

// One worker on the "Trenutni Radnici" list.
// Not on a pause: [Pauza] [Kraj]. On a pause: yellow row, pause timer, [Završi pauzu].
// props: radnik, onOtvori (tap on the row), onPauza, onZavrsiPauzu, onKraj
const RadnikRed = ({ radnik, onOtvori, onPauza, onZavrsiPauzu, onKraj }) => {
  const naPauzi = !!radnik.pauza;
  const [trajanjePauze, setTrajanjePauze] = useState("00:00:00");

  useEffect(() => {
    if (!naPauzi) return;
    const osvezi = () =>
      setTrajanjePauze(formatTrajanje((Date.now() - radnik.pauza.odMs) / 1000));
    osvezi();
    const timer = setInterval(osvezi, 1000);
    return () => clearInterval(timer);
  }, [naPauzi, radnik.pauza?.odMs]);

  return (
    <Pressable
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.red,
        naPauzi && styles.redPauza,
        pressed && (naPauzi ? styles.redPauzaPritisnut : styles.redPritisnut),
      ]}
      onPress={onOtvori}
    >
      {/* Colored stripe on the left: blue normally, yellow on a pause */}
      <View style={[styles.traka, naPauzi && { backgroundColor: boje.pauza }]} />

      {/* Name and pause timer on one line, so the row height never changes */}
      <View style={styles.imeView}>
        <DefaultText style={styles.ime} numberOfLines={1}>
          {radnik.ime}
        </DefaultText>
        {naPauzi && (
          <DefaultText style={styles.pauzaTxt}>
            Pauza: {trajanjePauze}
          </DefaultText>
        )}
      </View>

      <View style={styles.dugmici}>
        {naPauzi ? (
          <Dugme naslov="Završi pauzu" varijanta="primarna" onPress={onZavrsiPauzu} />
        ) : (
          <>
            <Dugme naslov="Pauza" varijanta="pauza" onPress={onPauza} />
            <Dugme naslov="Kraj" varijanta="opasno" onPress={onKraj} />
          </>
        )}
      </View>
    </Pressable>
  );
};

export default RadnikRed;

const styles = StyleSheet.create({
  red: {
    minHeight: visina.red,
    paddingVertical: razmak.m,
    paddingLeft: razmak.xl + 6,
    paddingRight: razmak.l,
    backgroundColor: boje.povrsina,
    borderRadius: radijus.m,
    borderWidth: 1,
    borderColor: boje.ivica,
    flexDirection: "row",
    alignItems: "center",
    overflow: "hidden",
    ...senka,
  },
  redPritisnut: {
    backgroundColor: boje.plavaSvetla,
  },
  redPauza: {
    backgroundColor: boje.pauzaSvetla,
    borderColor: boje.pauzaIvica,
  },
  redPauzaPritisnut: {
    backgroundColor: boje.pauzaIvica,
  },
  traka: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: 6,
    backgroundColor: boje.plava,
  },
  imeView: {
    flex: 1,
    flexShrink: 1,
    flexDirection: "row",
    alignItems: "baseline", // timer text sits on the same line as the name
    marginRight: razmak.l,
  },
  ime: {
    fontSize: font.podnaslov - 2,
    fontWeight: "600",
    color: boje.navy,
    flexShrink: 1,
  },
  pauzaTxt: {
    fontSize: font.telo,
    fontWeight: "700",
    color: boje.pauzaTekst,
    marginLeft: razmak.l,
    flexShrink: 0,
    fontVariant: ["tabular-nums"], // digits same width, so the text doesn't jump
  },
  dugmici: {
    flexDirection: "row",
    alignItems: "center",
    gap: razmak.m,
    flexShrink: 0,
  },
});
