import { fonts } from "../constants/fonts";
import { Text } from "react-native";

export const DefaultText = ({ children, style={}, ...rest }) => {
  const { fontWeight = "normal", ...restStyle } = style;

  const fontMap = fonts.Quicksand;

  const resolvedFontFamily = fontMap[fontWeight] || (fontWeight<300?fontMap[300]:fontMap[700]);

  return (
    <Text style={[{ fontFamily: resolvedFontFamily }, restStyle]} {...rest}>
      {children}
    </Text>
  );
};
