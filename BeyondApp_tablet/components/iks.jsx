import { View } from "react-native";

// "X" (close / remove) drawn with two crossed lines instead of the "✕"
// character. A character comes from a fallback font with uneven padding on
// Android, so it never sat in the middle of its button; this always does.
// props: velicina (width and height of the X), boja, debljina (line width)
const Iks = ({ velicina = 16, boja = "#53688C", debljina }) => {
  const d = debljina ?? Math.max(2, velicina * 0.15);
  const duzina = velicina * Math.SQRT2; // a diagonal spans the whole square
  const krak = {
    position: "absolute",
    left: (velicina - duzina) / 2,
    top: (velicina - d) / 2,
    width: duzina,
    height: d,
    borderRadius: d / 2,
    backgroundColor: boja,
  };
  return (
    <View style={{ width: velicina, height: velicina }}>
      <View style={[krak, { transform: [{ rotate: "45deg" }] }]} />
      <View style={[krak, { transform: [{ rotate: "-45deg" }] }]} />
    </View>
  );
};

export default Iks;
