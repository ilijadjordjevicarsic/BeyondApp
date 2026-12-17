import { Header, getHeaderTitle } from "expo-router/react-navigation";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { boje, razmak } from "../constants/theme";

// Taller header (for screens with a button in the header, e.g. "Magacin").
// The standard Android header has a fixed height that can't be changed, so
// this one is drawn in JS with the same colors, title font and back arrow.
// The button on the right is vertically centered: equal space above and below.
// Use as a screen option: header: (props) => <VisokoZaglavlje {...props} />
export const VISINA_ZAGLAVLJA = 80; // without the status bar

const VisokoZaglavlje = ({ options, route, back }) => {
  const insets = useSafeAreaInsets();
  return (
    <Header
      {...options}
      back={back}
      title={getHeaderTitle(options, route.name)}
      headerStatusBarHeight={insets.top}
      headerStyle={{
        backgroundColor: boje.nebo,
        height: VISINA_ZAGLAVLJA + insets.top,
      }}
      headerLeftContainerStyle={{ paddingStart: razmak.s }}
      headerRightContainerStyle={{ paddingEnd: razmak.xl }}
    />
  );
};

export default VisokoZaglavlje;
