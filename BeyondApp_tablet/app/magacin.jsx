import { ScrollView, View } from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Plocica, { ekranPlocica as styles } from "../components/plocica";
import { razmak } from "../constants/theme";

// Magacin: "Sirovina" (Ulazni magacin, raw materials in) or "Proizvod"
// (Izlazni magacin, finished products)
const Magacin = () => {
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      style={styles.ekran}
      contentContainerStyle={[
        styles.sadrzaj,
        {
          paddingLeft: razmak.xxl + insets.left,
          paddingRight: razmak.xxl + insets.right,
          paddingBottom: razmak.xxl + insets.bottom,
        },
      ]}
    >
      <View style={styles.plocice}>
        <Plocica
          naslov="Sirovina"
          onPress={() => router.push("/ulazniMagacin")}
        />
        <Plocica
          naslov="Proizvod"
          onPress={() => router.push("/izlazniMagacin")}
        />
      </View>
    </ScrollView>
  );
};

export default Magacin;
