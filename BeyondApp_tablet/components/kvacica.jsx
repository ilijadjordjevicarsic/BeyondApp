import { View } from "react-native";

// Checkmark drawn with two lines (not a font character), so it is always
// exactly centered in its box and looks the same on every device.
// props: velicina (size of the square it sits in), boja (line color)
const Kvacica = ({ velicina = 18, boja = "#FFFFFF" }) => {
  const debljina = Math.max(2, Math.round(velicina * 0.14));
  return (
    <View
      style={{
        width: velicina,
        height: velicina,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {/* A tall "L" (right + bottom border) turned 45°, nudged up a little so
          the visible tick sits in the optical center */}
      <View
        style={{
          width: Math.round(velicina * 0.34),
          height: Math.round(velicina * 0.62),
          borderRightWidth: debljina,
          borderBottomWidth: debljina,
          borderColor: boja,
          transform: [{ translateY: -velicina * 0.07 }, { rotate: "45deg" }],
        }}
      />
    </View>
  );
};

export default Kvacica;
