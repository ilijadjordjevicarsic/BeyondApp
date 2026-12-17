import { StyleSheet, View, ScrollView } from "react-native";
import { useState, useEffect } from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import radnici from "../db/radnici";
import { ACTIONS, useStateContext } from "../db/state";
import { router } from "expo-router";
import { DefaultText } from "../components/text";
import { dodajSirovineUBazu } from "../db/backend";
import RadnikRed from "../components/radnikRed";
import Dugme from "../components/dugme";
import PotvrdaModal from "../components/potvrdaModal";
import { boje, font, razmak } from "../constants/theme";

const RadniciPage = () => {
  let { state, dispatch } = useStateContext();
  const insets = useSafeAreaInsets();
  const [pocetniIdRadnika, setPocetniIdRadnika] = useState();
  // "Završi pauzu?" popup: { radnik, nastavi } - nastavi = open the worker's
  // tasks afterwards (when the row itself was tapped)
  const [krajPauze, setKrajPauze] = useState(null);

  async function noviTask(radnik) {
    let action = { type: ACTIONS.ENTER_TASK, trenutniRadnik: radnik };
    dispatch(action);
  }

  const otvoriRadnika = (radnik) => {
    noviTask(radnik).then(() => {
      if (state.trenutnaLokacija == "Teren")
        router.push("/komercijalistaPage");
      else router.push("/odabirTaskova");
    });
  };

  const zavrsiPauzu = () => {
    const { radnik, nastavi } = krajPauze;
    setKrajPauze(null);
    dispatch({ type: ACTIONS.PAUZA_END, id: radnik.id });
    if (nastavi) otvoriRadnika({ ...radnik, pauza: null });
  };

  useEffect(() => {
    if (state.trenutnaLokacija == "Nis") setPocetniIdRadnika("1");
    else if (state.trenutnaLokacija == "Beograd") setPocetniIdRadnika("2");
    else setPocetniIdRadnika("3");
  }, [, state.trenutnaLokacija]);

  // Production list (Niš) shows only production workers; commercial workers
  // have their own flow (Teren) even if their id starts with the same digit
  const naSmeni = state.radnici.filter((item) => {
    let temp = radnici.find((nestedItem) => {
      return item.id == nestedItem.id;
    });
    const jeKomercijalista = temp?.komercijalista == true;
    if (pocetniIdRadnika == "3") return jeKomercijalista;
    return (
      !jeKomercijalista &&
      (item.id.startsWith(pocetniIdRadnika) ||
        (pocetniIdRadnika == "1" && temp?.iUNisu == true))
    );
  });

  return (
    <View
      id="sveobuhvatniContainer"
      style={[
        styles.container,
        {
          paddingLeft: razmak.xl + insets.left,
          paddingRight: razmak.xl + insets.right,
        },
      ]}
    >
      {/* Everything scrolls, the button too (nothing fixed on a landscape tablet) */}
      <ScrollView
        style={styles.lista}
        contentContainerStyle={[
          styles.listaSadrzaj,
          { paddingBottom: razmak.xl + insets.bottom },
        ]}
      >
        {naSmeni.length === 0 && (
          <View style={styles.prazno}>
            <DefaultText style={styles.praznoNaslov}>
              Nema radnika na smeni
            </DefaultText>
            <DefaultText style={styles.praznoTekst}>
              Pritisnite "Dodaj novog radnika" da započnete radno vreme.
            </DefaultText>
          </View>
        )}
        {naSmeni.map((radnik) => (
          <RadnikRed
            key={radnik.id}
            radnik={radnik}
            // On a pause, tapping the worker first asks to end the pause
            onOtvori={() =>
              radnik.pauza
                ? setKrajPauze({ radnik, nastavi: true })
                : otvoriRadnika(radnik)
            }
            onPauza={() => dispatch({ type: ACTIONS.PAUZA_START, id: radnik.id })}
            onZavrsiPauzu={() => setKrajPauze({ radnik, nastavi: false })}
            // Kraj: report + HACCP, then confirm
            onKraj={() =>
              router.push({
                pathname: "/krajRadnogVremena",
                params: { id: radnik.id },
              })
            }
          />
        ))}

        <Dugme
          naslov="Dodaj novog radnika"
          varijanta="potvrdi"
          veliko
          onPress={() => router.push("/unosRadnika")}
          style={styles.dodajBtn}
        />
      </ScrollView>
      {/* Dev only: upload products to the database
      <Dugme naslov="baza" varijanta="opasno" onPress={() => dodajSirovineUBazu()} /> */}

      <PotvrdaModal
        visible={krajPauze !== null}
        pitanje="Da li želite da završite pauzu za radnika:"
        ime={krajPauze ? `${krajPauze.radnik.ime}?` : ""}
        onDa={zavrsiPauzu}
        onNe={() => setKrajPauze(null)}
      />
    </View>
  );
};

export default RadniciPage;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: boje.pozadina,
  },
  lista: {
    flex: 1,
  },
  listaSadrzaj: {
    gap: razmak.m,
    paddingTop: razmak.xl,
  },
  prazno: {
    alignItems: "center",
    paddingVertical: razmak.xxxl,
  },
  praznoNaslov: {
    fontSize: font.podnaslov,
    fontWeight: "600",
    color: boje.navy,
  },
  praznoTekst: {
    fontSize: font.telo,
    color: boje.tekstSporedni,
    marginTop: razmak.s,
    textAlign: "center",
  },
  dodajBtn: {
    alignSelf: "center",
    minWidth: 360,
    marginTop: razmak.m,
  },
});
