import { useEffect, useRef } from "react";
import { View, Pressable, TextInput, StyleSheet } from "react-native";
import { DefaultText } from "./text";
import { boje, font, radijus, razmak } from "../constants/theme";
import {
  ocistiKom,
  ocistiKg,
  korakGore,
  korakDole,
  zavrsiUnos,
} from "../db/kolicina";

// Quantity stepper:  [ − ] [ 12 ] [ + ]
// Tap − / + for one step, hold to keep going (faster and faster). The value
// is text, so the field can be empty while typing (see db/kolicina.js).
// props:
//   vrednost   text shown in the field ("12", "12,5")
//   onChange   called with the new text
//   decimale   true = kg (decimals can be typed), false = whole pieces
//   malo       smaller version (for rows in a list)
//   maxLength  max characters in the field (default 6)
//   style
const Brojac = ({
  vrednost,
  onChange,
  decimale = false,
  malo = false,
  maxLength = 6,
  style,
}) => {
  // Hold-to-repeat runs on a timer, so it reads the latest value / callback
  const vrednostRef = useRef(vrednost);
  vrednostRef.current = vrednost;
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const postavi = (nova) => {
    vrednostRef.current = nova;
    onChangeRef.current(nova);
  };

  // One step (whole numbers: + on 2,3 gives 3, − on 2,3 gives 2)
  const korak = (smer) =>
    postavi(
      smer > 0 ? korakGore(vrednostRef.current) : korakDole(vrednostRef.current),
    );

  const ponavljanje = useRef(null);
  const zaustavi = () => {
    if (ponavljanje.current) clearTimeout(ponavljanje.current);
    ponavljanje.current = null;
  };
  const pokreni = (smer) => {
    zaustavi();
    let koraka = 0;
    const tik = () => {
      korak(smer);
      koraka += 1;
      // ~5 steps per second at first, speeding up to ~30 per second
      const pauza = Math.max(33, 200 * Math.pow(0.92, koraka));
      ponavljanje.current = setTimeout(tik, pauza);
    };
    tik();
  };
  // Stop when the popup closes while a button is still held
  useEffect(() => zaustavi, []);

  const visinaKontrole = malo ? VISINA_MALO : VISINA;

  // A plain function (not a component), so the button being held is never
  // re-created while the value changes (that would lose the "press out")
  const dugme = (smer) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={smer > 0 ? "Povećaj" : "Smanji"}
      onPress={() => korak(smer)}
      onLongPress={() => pokreni(smer)}
      delayLongPress={350}
      onPressOut={zaustavi}
      style={({ pressed }) => [
        styles.dugme,
        { width: visinaKontrole, height: visinaKontrole },
        smer > 0 ? styles.desno : styles.levo,
        pressed && { backgroundColor: boje.primarnaPritisnuta },
      ]}
    >
      <DefaultText style={[styles.znak, malo && styles.znakMalo]}>
        {smer > 0 ? "+" : "−"}
      </DefaultText>
    </Pressable>
  );

  return (
    <View style={[styles.brojac, { height: visinaKontrole }, style]}>
      {dugme(-1)}
      <TextInput
        style={[
          styles.polje,
          { height: visinaKontrole },
          malo && styles.poljeMalo,
        ]}
        value={vrednost}
        onChangeText={(t) => postavi(decimale ? ocistiKg(t) : ocistiKom(t))}
        // An empty field becomes 0 only once typing is done
        onBlur={() => {
          const gotovo = zavrsiUnos(vrednostRef.current);
          if (gotovo !== vrednostRef.current) postavi(gotovo);
        }}
        placeholder="0"
        placeholderTextColor={boje.tekstSporedni}
        // Decimal key only for kg
        keyboardType={decimale ? "decimal-pad" : "number-pad"}
        selectTextOnFocus={true}
        maxLength={maxLength}
      />
      {dugme(1)}
    </View>
  );
};

export default Brojac;

const VISINA = 72; // big, for older users
export const VISINA_MALO = 62; // same height as a dropdown field

const styles = StyleSheet.create({
  brojac: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  polje: {
    width: 240,
    paddingVertical: 0,
    paddingHorizontal: razmak.m,
    backgroundColor: boje.povrsina,
    borderTopWidth: 2,
    borderBottomWidth: 2,
    borderColor: boje.primarna,
    textAlign: "center",
    textAlignVertical: "center",
    includeFontPadding: false,
    fontSize: font.broj,
    fontFamily: "Quicksand-Bold",
    color: boje.navy,
  },
  poljeMalo: {
    width: 130,
    fontSize: font.naslov,
  },
  dugme: {
    backgroundColor: boje.primarna,
    justifyContent: "center",
    alignItems: "center",
  },
  levo: {
    borderTopLeftRadius: radijus.m,
    borderBottomLeftRadius: radijus.m,
  },
  desno: {
    borderTopRightRadius: radijus.m,
    borderBottomRightRadius: radijus.m,
  },
  znak: {
    fontSize: font.broj,
    fontWeight: "700",
    color: boje.bela,
    textAlign: "center",
    textAlignVertical: "center",
    includeFontPadding: false,
  },
  znakMalo: {
    fontSize: font.naslov,
  },
});
