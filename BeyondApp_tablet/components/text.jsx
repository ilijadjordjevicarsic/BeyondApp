import { fonts } from "../constants/fonts";
import { boje } from "../constants/theme";
import { StyleSheet, Text } from "react-native";

// Text in the app font (Quicksand). fontWeight picks the matching font file.
//
// The style is flattened first, so combined styles (style={[a, b]}) work.
// Before, combined styles were silently dropped. The default is Regular (400),
// not Light, so text is readable on a tablet.
export const DefaultText = ({ children, style, ...rest }) => {
  const { fontWeight = "400", ...restStyle } = StyleSheet.flatten(style) || {};

  const fontMap = fonts.Quicksand;
  const tezina = String(fontWeight);
  const broj = Number(tezina);
  const resolvedFontFamily =
    fontMap[tezina] ||
    (tezina === "bold" || broj >= 700
      ? fontMap[700]
      : broj > 0 && broj < 300
        ? fontMap[300]
        : fontMap[400]);

  return (
    <Text
      style={[{ fontFamily: resolvedFontFamily, color: boje.tekst }, restStyle]}
      {...rest}
    >
      {children}
    </Text>
  );
};
