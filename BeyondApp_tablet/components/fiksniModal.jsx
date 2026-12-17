import { useEffect, useRef, useState } from "react";
import {
  Modal,
  View,
  Pressable,
  Keyboard,
  TextInput,
  StyleSheet,
  useWindowDimensions,
  Dimensions,
} from "react-native";
import { boje } from "../constants/theme";

// Modal whose size does NOT change when the keyboard opens.
//
// Android shrinks a modal's window when the keyboard opens, so layouts in %
// shrink with it. Here everything is laid out in a frame with the fixed
// screen size instead. When the keyboard opens, the content slides up (without
// resizing) just enough to keep the focused input visible.
//
// Tapping outside the popup closes it: onBackdropPress, or else the same
// as the back button (onRequestClose). Popups without either (e.g. "Slanje
// podataka") can't be closed by tapping outside.
//
// props: visible, onRequestClose, onBackdropPress, pozadina (backdrop color),
//        animationType, children (the popup box, centered)
const FiksniModal = ({
  visible,
  onRequestClose,
  onBackdropPress,
  pozadina = boje.zatamnjenje,
  animationType = "fade",
  children,
}) => {
  const { width, height } = useWindowDimensions();
  // The dark backdrop covers the whole physical screen, including the area
  // behind the system navigation bar (the window can be smaller than that)
  const ekran = Dimensions.get("screen");
  const sirinaPozadine = Math.max(width, ekran.width);
  const visinaPozadine = Math.max(height, ekran.height);
  const zatvaranjeVan = onBackdropPress ?? onRequestClose;
  const [pomeraj, setPomeraj] = useState(0);
  const pomerajRef = useRef(0);

  const postaviPomeraj = (v) => {
    pomerajRef.current = v;
    setPomeraj(v);
  };

  useEffect(() => {
    if (!visible) {
      postaviPomeraj(0);
      return;
    }
    const showSub = Keyboard.addListener("keyboardDidShow", (e) => {
      // Only measure from the unshifted position
      if (pomerajRef.current !== 0) return;
      const input = TextInput.State.currentlyFocusedInput();
      if (!input?.measureInWindow) return;
      const vrhTastature = height - e.endCoordinates.height;
      input.measureInWindow((x, y, w, h) => {
        postaviPomeraj(Math.max(0, y + h + 20 - vrhTastature));
      });
    });
    const hideSub = Keyboard.addListener("keyboardDidHide", () => {
      postaviPomeraj(0);
      // Android keeps the input focused after the keyboard is closed with the
      // back button, and then tapping it doesn't reopen the keyboard.
      // Blurring it makes the next tap always open the keyboard again.
      const input = TextInput.State.currentlyFocusedInput();
      if (input) TextInput.State.blurTextInput(input);
    });
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, [visible, height]);

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType={animationType}
      statusBarTranslucent={true}
      navigationBarTranslucent={true}
      onRequestClose={onRequestClose ?? (() => {})}
    >
      <View
        style={[
          styles.okvir,
          {
            width: sirinaPozadine,
            height: visinaPozadine,
            backgroundColor: pozadina,
          },
        ]}
      >
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={zatvaranjeVan}
          disabled={!zatvaranjeVan}
        />
        <View
          pointerEvents="box-none"
          style={[
            styles.sadrzaj,
            { width, height, transform: [{ translateY: -pomeraj }] },
          ]}
        >
          {children}
        </View>
      </View>
    </Modal>
  );
};

export default FiksniModal;

const styles = StyleSheet.create({
  okvir: {
    position: "absolute",
    top: 0,
    left: 0,
  },
  sadrzaj: {
    position: "absolute",
    top: 0,
    left: 0,
    justifyContent: "center",
    alignItems: "center",
  },
});
