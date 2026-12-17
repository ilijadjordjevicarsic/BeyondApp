import { View, TextInput, StyleSheet } from "react-native";
import PadajuciMeni from "./padajuciMeni";
import { DefaultText } from "./text";
import { stilModala } from "./zaglavljeModala";
import {
  DRUGA_SIROVINA,
  opcijeSirovina,
  formatirajRok,
  proveriRok,
} from "../db/magacin";
import { boje, razmak } from "../constants/theme";

// Fields of one raw material (Unos u magacin, Popis magacina sirovina):
// Sirovina (dropdown, "Unesi drugu sirovinu" shows a name field), LOT and
// Rok trajanja side by side.
// props:
//   stavka    { sirovina, drugaNaziv, lot, rok }
//   greske    { sirovina, drugaNaziv, lot, rok } (messages, "" / missing = ok)
//   onPromeni called with the changed fields, e.g. { lot: "A12" }
const SirovinaLotPolja = ({ stavka: s, greske: g = {}, onPromeni }) => (
  <>
    <PadajuciMeni
      label="Sirovina"
      placeholder="Izaberite sirovinu..."
      options={opcijeSirovina}
      selectedValue={s.sirovina}
      onValueChange={(v) => onPromeni({ sirovina: v ?? "" })}
      isSearchable={opcijeSirovina.length > 10}
      error={g.sirovina}
    />

    {s.sirovina === DRUGA_SIROVINA && (
      <View style={stilModala.polje}>
        <DefaultText style={stilModala.labela}>Naziv sirovine</DefaultText>
        <TextInput
          style={[stilModala.unos, !!g.drugaNaziv && stilModala.unosGreska]}
          value={s.drugaNaziv}
          onChangeText={(t) => onPromeni({ drugaNaziv: t })}
          placeholder="Unesite naziv sirovine"
          placeholderTextColor={boje.tekstSporedni}
        />
        {!!g.drugaNaziv && (
          <DefaultText style={stilModala.greska}>{g.drugaNaziv}</DefaultText>
        )}
      </View>
    )}

    {/* LOT and Rok trajanja side by side */}
    <View style={styles.red}>
      <View style={[stilModala.polje, styles.kolona]}>
        <DefaultText style={stilModala.labela}>LOT</DefaultText>
        <TextInput
          style={[stilModala.unos, !!g.lot && stilModala.unosGreska]}
          value={s.lot}
          onChangeText={(t) => onPromeni({ lot: t })}
          placeholder="Unesite LOT"
          placeholderTextColor={boje.tekstSporedni}
          autoCapitalize="characters"
          autoCorrect={false}
        />
        {!!g.lot && <DefaultText style={stilModala.greska}>{g.lot}</DefaultText>}
      </View>
      <View style={[stilModala.polje, styles.kolona]}>
        <DefaultText style={stilModala.labela}>Rok trajanja</DefaultText>
        <TextInput
          style={[stilModala.unos, !!g.rok && stilModala.unosGreska]}
          value={s.rok}
          // Dots are added automatically while typing
          onChangeText={(t) => onPromeni({ rok: formatirajRok(t) })}
          // A valid date is shown as dd.mm.gggg.
          onBlur={() => {
            const ispravno = proveriRok(s.rok);
            if (ispravno && ispravno !== s.rok) onPromeni({ rok: ispravno });
          }}
          placeholder="dd.mm.gggg."
          placeholderTextColor={boje.tekstSporedni}
          keyboardType="number-pad"
          maxLength={11}
        />
        {!!g.rok && <DefaultText style={stilModala.greska}>{g.rok}</DefaultText>}
      </View>
    </View>
  </>
);

export default SirovinaLotPolja;

const styles = StyleSheet.create({
  red: {
    flexDirection: "row",
    gap: razmak.l,
  },
  kolona: {
    flex: 1,
  },
});
