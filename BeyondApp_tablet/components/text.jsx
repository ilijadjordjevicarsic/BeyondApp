import { fonts } from "../constants/fonts";
import { Text } from "react-native";

export const DefaultText = ({ children, style, ...rest }) => {
  const fontWeight = style?.fontWeight || 'normal';

  const fontMap = {
    normal: fonts.defaultFont,
    bold: fonts.bold
  };

  const resolvedFontFamily = fontMap[fontWeight] || fonts.defaultFont;

  return (
    <Text
      style={[{ fontFamily: resolvedFontFamily }, style && { ...style, fontWeight: undefined }]}
      {...rest}
    >
      {children}
    </Text>
  );
};
