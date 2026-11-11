import { Component } from "react";
import { View, Pressable, StyleSheet, Alert, ScrollView } from "react-native";
import { DefaultText } from "./text";
import { Colors } from "../constants/colors";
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
            <Pressable
              style={[styles.dugme, styles.ponovo]}
              onPress={this.pokusajPonovo}
            >
              <DefaultText style={styles.dugmeTxt}>Pokušaj ponovo</DefaultText>
            </Pressable>
            <Pressable
              style={[styles.dugme, styles.reset]}
              onPress={this.resetuj}
            >
              <DefaultText style={[styles.dugmeTxt, { color: Colors.white }]}>
                Resetuj stanje aplikacije
              </DefaultText>
            </Pressable>
          </View>
        </View>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.white,
    justifyContent: "center",
    alignItems: "center",
    padding: 30,
  },
  kutija: {
    width: "70%",
    backgroundColor: Colors.lightBlue,
    borderRadius: 30,
    borderWidth: 2,
    borderColor: Colors.darkBlue,
    padding: 35,
    alignItems: "center",
  },
  naslov: {
    fontSize: 28,
    fontWeight: "bold",
    color: Colors.darkBlue,
    textAlign: "center",
  },
  tekst: {
    fontSize: 18,
    textAlign: "center",
    marginTop: 12,
  },
  detalji: {
    maxHeight: 90,
    alignSelf: "stretch",
    backgroundColor: "white",
    borderRadius: 10,
    padding: 10,
    marginTop: 15,
  },
  detaljiTxt: {
    fontSize: 13,
    color: "grey",
  },
  dugmici: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 25,
  },
  dugme: {
    paddingVertical: 16,
    paddingHorizontal: 28,
    borderRadius: 15,
    borderWidth: 1,
    marginHorizontal: 10,
  },
  ponovo: {
    backgroundColor: Colors.lightGreen,
    borderColor: Colors.darkGreen,
  },
  reset: {
    backgroundColor: Colors.lightRed,
    borderColor: Colors.darkRed,
  },
  dugmeTxt: {
    fontSize: 18,
    fontWeight: "600",
    textAlign: "center",
  },
});
