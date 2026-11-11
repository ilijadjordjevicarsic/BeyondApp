import { useEffect, useState } from "react";
import { View, Pressable, StyleSheet } from "react-native";
import { DefaultText } from "./text";
import { Colors } from "../constants/colors";
import { formatTrajanje } from "../db/izvestaj";

export const PASTELNO_ZUTA = "#FFF4B8"; // whole row while the worker is on a pause
const ZUTO_DUGME = "#FBE38E";
const ZUTO_IVICA = "#D4B13F";
const ZUTO_TEKST = "#5C4A00";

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
      style={({ pressed }) => [
        styles.red,
        naPauzi && styles.redPauza,
        pressed && { opacity: 0.85 },
      ]}
      onPress={onOtvori}
    >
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
          <Pressable style={[styles.dugme, styles.zuto]} onPress={onZavrsiPauzu}>
            <DefaultText style={[styles.dugmeTxt, { color: ZUTO_TEKST }]}>
              Završi pauzu
            </DefaultText>
          </Pressable>
        ) : (
          <>
            <Pressable style={[styles.dugme, styles.zuto]} onPress={onPauza}>
              <DefaultText style={[styles.dugmeTxt, { color: ZUTO_TEKST }]}>
                Pauza
              </DefaultText>
            </Pressable>
            <Pressable style={[styles.dugme, styles.crveno]} onPress={onKraj}>
              <DefaultText style={[styles.dugmeTxt, { color: Colors.white }]}>
                Kraj
              </DefaultText>
            </Pressable>
          </>
        )}
      </View>
    </Pressable>
  );
};

export default RadnikRed;

const styles = StyleSheet.create({
  red: {
    margin: 5,
    paddingHorizontal: 45,
    paddingVertical: 20,
    backgroundColor: Colors.lightBlue,
    borderRadius: 25,
    borderColor: Colors.darkBlue,
    borderWidth: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  redPauza: {
    backgroundColor: PASTELNO_ZUTA,
    borderColor: ZUTO_IVICA,
  },
  imeView: {
    flex: 1,
    flexShrink: 1,
    flexDirection: "row",
    alignItems: "baseline", // timer text sits on the same line as the name
    marginRight: 20,
  },
  ime: {
    fontSize: 20,
    flexShrink: 1,
  },
  pauzaTxt: {
    fontSize: 16,
    fontWeight: "600",
    color: ZUTO_TEKST,
    marginLeft: 15,
    flexShrink: 0,
    fontVariant: ["tabular-nums"], // digits same width, so the text doesn't jump
  },
  dugmici: {
    flexDirection: "row",
    alignItems: "center",
    flexShrink: 0,
  },
  dugme: {
    paddingVertical: 12,
    paddingHorizontal: 22,
    borderRadius: 10,
    borderWidth: 1,
    marginLeft: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  zuto: {
    backgroundColor: ZUTO_DUGME,
    borderColor: ZUTO_IVICA,
  },
  crveno: {
    backgroundColor: Colors.lightRed,
    borderColor: Colors.darkRed,
  },
  dugmeTxt: {
    fontSize: 16,
    fontWeight: "bold",
    textAlign: "center",
  },
});
