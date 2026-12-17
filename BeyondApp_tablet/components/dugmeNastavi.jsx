import { useEffect, useRef } from "react";
import { Animated, Easing, Pressable, StyleSheet } from "react-native";
import { DefaultText } from "./text";
import { boje, font, radijus, razmak, visina } from "../constants/theme";

export const POCETAK_PUNJENJA = 750; // ms of holding before the bar starts
export const TRAJANJE_PUNJENJA = 1000; // ms for the bar to fill up
const PUNO_VIDLJIVO = 150; // the full bar stays visible this long, then it starts

// "Nastavi" for a paused process, same look as the green Dugme.
//  - press (let go within 0.75s): onPress (continue this one, the running
//    one is paused)
//  - hold: after 0.75s a darker green starts filling the button from left
//    to right; only when it is completely full does onDrzi run (continue this
//    one, the running one keeps going too). Letting go while it fills
//    cancels it: nothing happens.
const DugmeNastavi = ({ naslov = "Nastavi", onPress, onDrzi, style }) => {
  const napredak = useRef(new Animated.Value(0)).current;
  const zavrseno = useRef(false); // bar full: the hold counts
  const tajmer = useRef(null);
  const onDrziRef = useRef(onDrzi);
  onDrziRef.current = onDrzi;

  // Held for 0.75s: the bar starts filling
  const pocniPunjenje = () => {
    zavrseno.current = false;
    napredak.setValue(0);
    Animated.timing(napredak, {
      toValue: 1,
      duration: TRAJANJE_PUNJENJA,
      easing: Easing.linear,
      useNativeDriver: false,
    }).start(({ finished }) => {
      if (!finished) return; // let go before the bar was full
      zavrseno.current = true;
      tajmer.current = setTimeout(() => {
        onDrziRef.current?.();
        // Ready for the next time (normally the card moves away anyway)
        zavrseno.current = false;
        napredak.setValue(0);
      }, PUNO_VIDLJIVO);
    });
  };

  // Let go: an unfinished bar goes back (nothing happens)
  const prekini = () => {
    if (zavrseno.current) return; // full: keep it full until it starts
    napredak.stopAnimation();
    Animated.timing(napredak, {
      toValue: 0,
      duration: 150,
      useNativeDriver: false,
    }).start();
  };

  useEffect(
    () => () => {
      napredak.stopAnimation();
      if (tajmer.current) clearTimeout(tajmer.current);
    },
    [],
  );

  return (
    <Pressable
      accessibilityRole="button"
      // Let go within 0.75s: a normal press. After that it's a hold (onPress
      // is then not called), and the bar starts filling
      onPress={onPress}
      onLongPress={pocniPunjenje}
      delayLongPress={POCETAK_PUNJENJA}
      onPressOut={prekini}
      style={[styles.dugme, style]}
    >
      <Animated.View
        pointerEvents="none"
        style={[
          styles.punjenje,
          {
            width: napredak.interpolate({
              inputRange: [0, 1],
              outputRange: ["0%", "100%"],
            }),
          },
        ]}
      />
      <DefaultText style={styles.tekst}>{naslov}</DefaultText>
    </Pressable>
  );
};

export default DugmeNastavi;

const styles = StyleSheet.create({
  dugme: {
    minHeight: visina.dugme,
    paddingHorizontal: razmak.xl,
    paddingVertical: razmak.s,
    borderRadius: radijus.dugme,
    borderWidth: 1,
    borderColor: boje.zelenaPritisnuta,
    backgroundColor: boje.zelena,
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
  },
  punjenje: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    backgroundColor: boje.zelenaPritisnuta,
  },
  tekst: {
    fontSize: font.veliki - 1,
    fontWeight: "600",
    color: boje.naZelenoj,
    textAlign: "center",
    letterSpacing: 0.2,
  },
});
