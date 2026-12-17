import { useState } from "react";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Plocica, { ekranPlocica as styles } from "../components/plocica";
import UnosUMagacinModal from "../components/unosUMagacinModal";
import PopisSirovinaModal from "../components/popisSirovinaModal";
import PotvrdaModal from "../components/potvrdaModal";
import { razmak } from "../constants/theme";

// Sirovina (Ulazni) magacin: "Unos u magacin" (raw materials with LOT and
// expiry date) and "Popis magacina" (snapshot of the whole stock, per LOT).
// "Iznos iz magacina" is not ready yet, so its tile is disabled.
const UlazniMagacin = () => {
  const insets = useSafeAreaInsets();
  const [unos, setUnos] = useState(false);
  const [pitanjePopisa, setPitanjePopisa] = useState(false);
  const [popis, setPopis] = useState(false);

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
        <Plocica naslov="Unos u magacin" onPress={() => setUnos(true)} />
        <Plocica naslov="Iznos iz magacina" onemoguceno />
        <Plocica
          naslov="Popis magacina"
          onPress={() => setPitanjePopisa(true)}
        />
      </View>

      <UnosUMagacinModal visible={unos} onZatvori={() => setUnos(false)} />

      <PotvrdaModal
        visible={pitanjePopisa}
        pitanje="Da li ste sigurni da želite da obrišete stanje celog magacina sirovina i unesete novo?"
        daVarijanta="opasno"
        onDa={() => {
          setPitanjePopisa(false);
          setPopis(true);
        }}
        onNe={() => setPitanjePopisa(false)}
      />

      <PopisSirovinaModal visible={popis} onZatvori={() => setPopis(false)} />
    </ScrollView>
  );
};

export default UlazniMagacin;
