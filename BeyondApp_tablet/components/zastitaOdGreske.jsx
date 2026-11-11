import { Component } from "react";
import { View, Pressable, StyleSheet, Alert, ScrollView } from "react-native";
import { DefaultText } from "./text";
import Dugme from "./dugme";
import { boje, font, radijus, razmak, senka } from "../constants/theme";
import { resetujSacuvanoStanje } from "../db/trajno";

// Catches errors while a screen is drawn. Instead of the app closing (and
// maybe failing again on every start because of a bad saved state), it shows
// an error screen with "Pokušaj ponovo" and "Resetuj stanje aplikacije".
// props: onReset (called after the saved state was deleted)
export default class ZastitaOdGreske extends Component {
  state = { greska: null };

  static getDerivedStateFromError(greska) {
    return { greska };
  }

  componentDidCatch(greska, info) {
    console.warn("Greška u aplikaciji: ", greska, info?.componentStack);
  }

  pokusajPonovo = () => this.setState({ greska: null });

  resetuj = () => {
    Alert.alert(
      "Resetovanje stanja",
      "Biće obrisani radnici na smeni, procesi u toku i današnji izveštaji na ovom tabletu. Podaci koji čekaju slanje u bazu se NE brišu i biće poslati.",
      [
        { text: "Odustani", style: "cancel" },
        {
          text: "Resetuj",
          style: "destructive",
          onPress: async () => {
            await resetujSacuvanoStanje();
            this.props.onReset?.();
            this.setState({ greska: null });
          },
        },
      ],
    );
  };

  render() {
    if (!this.state.greska) return this.props.children;
    return (
      <View style={styles.container}>
        <View style={styles.kutija}>
          <DefaultText style={styles.naslov}>
            Došlo je do greške u aplikaciji
          </DefaultText>
          <DefaultText style={styles.tekst}>
            Pokušajte ponovo. Ako se greška ponavlja, resetujte stanje
            aplikacije.
          </DefaultText>
          <ScrollView style={styles.detalji}>
            <DefaultText style={styles.detaljiTxt}>
              {String(this.state.greska?.message ?? this.state.greska)}
            </DefaultText>
          </ScrollView>
          <View style={styles.dugmici}>
            <Dugme
              naslov="Pokušaj ponovo"
              varijanta="potvrdi"
              veliko
              onPress={this.pokusajPonovo}
              style={styles.dugme}
            />
            <Dugme
              naslov="Resetuj stanje aplikacije"
              varijanta="opasno"
              veliko
              onPress={this.resetuj}
              style={styles.dugme}
            />
          </View>
        </View>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: boje.pozadina,
    justifyContent: "center",
    alignItems: "center",
    padding: razmak.xxl,
  },
  kutija: {
    width: "70%",
    maxWidth: 900,
    backgroundColor: boje.povrsina,
    borderRadius: radijus.l,
    padding: razmak.xxl,
    alignItems: "center",
    ...senka,
  },
  naslov: {
    fontSize: font.naslov,
    fontWeight: "700",
    color: boje.navy,
    textAlign: "center",
  },
  tekst: {
    fontSize: font.telo,
    textAlign: "center",
    marginTop: razmak.m,
  },
  detalji: {
    maxHeight: 100,
    alignSelf: "stretch",
    backgroundColor: boje.pozadina,
    borderRadius: radijus.s,
    padding: razmak.m,
    marginTop: razmak.l,
  },
  detaljiTxt: {
    fontSize: font.mali,
    color: boje.tekstSporedni,
  },
  dugmici: {
    flexDirection: "row",
    alignSelf: "stretch",
    gap: razmak.l,
    marginTop: razmak.xl,
  },
  dugme: {
    flex: 1,
  },
});
