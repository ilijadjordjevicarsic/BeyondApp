import { fonts } from "../constants/fonts";
import { Text } from "react-native";

export const DefaultText = ({ children, style={}, ...rest }) => {
  const { fontWeight = "normal", ...restStyle } = style;

  const fontMap = {
    bold: fonts.bold,
    normal: fonts.defaultFont,
  };

  const resolvedFontFamily = fontMap[fontWeight] || fonts.defaultFont;

  return (
    <Text style={[{ fontFamily: resolvedFontFamily }, restStyle]} {...rest}>
      {children}
    </Text>
  );
};
