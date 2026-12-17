import { useEffect, useRef, useState } from "react";
import {
  View,
  ScrollView,
  Pressable,
  RefreshControl,
  ActivityIndicator,
  StyleSheet,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { DefaultText } from "../components/text";
import Dugme from "../components/dugme";
import PotvrdaModal from "../components/potvrdaModal";
import PromenaStanjaModal from "../components/promenaStanjaModal";
import PopisMagacinaModal from "../components/popisMagacinaModal";
import { ACTIONS, useStateContext } from "../db/state";
import { procitajIzlazniMagacin, saRokom } from "../db/backend";
import { imaNaCekanju } from "../db/redSlanja";
import { prikaziBroj } from "../db/kolicina";
import { vremeHMS } from "../db/izvestaj";
import { listaStanja, obeKolicine } from "../db/magacin";
import {
  boje,
  font,
  radijus,
  razmak,
  senka,
  visina,
} from "../constants/theme";

// Izlazni magacin: finished products (Prerada and Pakovanje) and how many of
// each there are, in pieces and kg. Finished tasks add to it automatically.
// Tap a product to change its amount; "Novi popis magacina" replaces it all.
const IzlazniMagacin = () => {
  const { state, dispatch } = useStateContext();
  const insets = useSafeAreaInsets();
  const [izabrana, setIzabrana] = useState(null); // product being changed
  const [pitanjePopisa, setPitanjePopisa] = useState(false);
  const [popis, setPopis] = useState(false);
  const [ucitavanje, setUcitavanje] = useState(false);
  const [osvezavanje, setOsvezavanje] = useState(false); // pull to refresh

  const magacin = state.magacin;
  const magacinRef = useRef(magacin);
  magacinRef.current = magacin;
  const stavke = listaStanja(magacin);

  // Reads the stock from the database (other tablets may have changed it).
  // The tablet keeps its own stock while its changes aren't in the database
  // yet, and when it changed while reading.
  const osvezi = async () => {
    const pocetak = Date.now();
    const izBaze = await saRokom(procitajIzlazniMagacin(), 10000);
    if (!izBaze || izBaze === "timeout") return;
    if (await imaNaCekanju(["magacinPromena", "magacinPopis"])) return;
    if ((magacinRef.current?.azuriranoMs || 0) >= pocetak) return;
    dispatch({ type: ACTIONS.MAGACIN_UCITAJ, magacin: izBaze });
  };

  useEffect(() => {
    setUcitavanje(true);
    osvezi().finally(() => setUcitavanje(false));
  }, []);

  const povuciZaOsvezavanje = () => {
    setOsvezavanje(true);
    osvezi().finally(() => setOsvezavanje(false));
  };

  const poslednjiPopis = magacin?.popisMs
    ? (() => {
        const d = new Date(magacin.popisMs);
        return `${d.getDate()}.${d.getMonth() + 1}.${d.getFullYear()}. u ${vremeHMS(d).slice(0, 5)}`;
      })()
    : null;

  return (
    <View
      style={[
        styles.ekran,
        {
          paddingLeft: razmak.xl + insets.left,
          paddingRight: razmak.xl + insets.right,
        },
      ]}
    >
      <ScrollView
        style={styles.lista}
        contentContainerStyle={[
          styles.listaSadrzaj,
          // Room for the floating button, so it never covers the last row
          { paddingBottom: visina.dugmeVeliko + razmak.xxxl + insets.bottom },
        ]}
        refreshControl={
          <RefreshControl
            refreshing={osvezavanje}
            onRefresh={povuciZaOsvezavanje}
            colors={[boje.primarna]}
          />
        }
      >
        <View style={styles.pregled}>
          <DefaultText style={styles.pregledTekst}>
            Proizvoda u magacinu:{" "}
            <DefaultText style={styles.pregledBroj}>
              {stavke.filter((s) => s.kolicina > 0).length}
            </DefaultText>
          </DefaultText>
          {ucitavanje && (
            <ActivityIndicator size="small" color={boje.primarna} />
          )}
          <View style={styles.razmakPregleda} />
          {poslednjiPopis && (
            <DefaultText style={styles.pregledTekst}>
              Poslednji popis: {poslednjiPopis}
            </DefaultText>
          )}
        </View>

        {stavke.length === 0 ? (
          <View style={styles.prazno}>
            <DefaultText style={styles.praznoNaslov}>Magacin je prazan</DefaultText>
            <DefaultText style={styles.praznoTekst}>
              Završeni procesi iz Prerade i Pakovanja se ovde dodaju automatski.
            </DefaultText>
          </View>
        ) : (
          <View style={styles.tabela}>
            <View style={styles.zaglavljeTabele}>
              <DefaultText style={[styles.kolonaNaslov, styles.kolonaIme]}>
                Proizvod
              </DefaultText>
              <DefaultText style={[styles.kolonaNaslov, styles.kolonaBroj]}>
                Komada
              </DefaultText>
              <DefaultText style={[styles.kolonaNaslov, styles.kolonaBroj]}>
                Kg
              </DefaultText>
              <View style={styles.kolonaStrelica} />
            </View>
            {stavke.map((s, i) => {
              const { komada, kg } = obeKolicine(s.jedinica, s.kolicina, s.kgPoKomadu);
              return (
                <Pressable
                  key={s.id}
                  accessibilityRole="button"
                  onPress={() => setIzabrana(s)}
                  style={({ pressed }) => [
                    styles.red,
                    i > 0 && styles.redIvica,
                    pressed && styles.redPritisnut,
                  ]}
                >
                  <DefaultText style={[styles.ime, styles.kolonaIme]}>
                    {s.ime}
                  </DefaultText>
                  <DefaultText
                    style={[
                      styles.broj,
                      styles.kolonaBroj,
                      s.jedinica === "kom" && styles.brojGlavni,
                    ]}
                  >
                    {komada === null ? "–" : prikaziBroj(komada)}
                  </DefaultText>
                  <DefaultText
                    style={[
                      styles.broj,
                      styles.kolonaBroj,
                      s.jedinica === "kg" && styles.brojGlavni,
                    ]}
                  >
                    {kg === null ? "–" : prikaziBroj(kg)}
                  </DefaultText>
                  <DefaultText style={[styles.strelica, styles.kolonaStrelica]}>
                    ›
                  </DefaultText>
                </Pressable>
              );
            })}
          </View>
        )}
      </ScrollView>

      {/* Floating button, always at the bottom right */}
      <Dugme
        naslov="Novi popis magacina"
        varijanta="primarna"
        veliko
        onPress={() => setPitanjePopisa(true)}
        style={[
          styles.plutajuce,
          {
            right: razmak.xl + insets.right,
            bottom: razmak.xl + insets.bottom,
          },
        ]}
      />

      {izabrana && (
        <PromenaStanjaModal
          key={izabrana.id}
          stavka={izabrana}
          onZatvori={() => setIzabrana(null)}
        />
      )}

      <PotvrdaModal
        visible={pitanjePopisa}
        pitanje="Da li ste sigurni da želite da obrišete stanje celog magacina i unesete novo?"
        daVarijanta="opasno"
        onDa={() => {
          setPitanjePopisa(false);
          setPopis(true);
        }}
        onNe={() => setPitanjePopisa(false)}
      />

      <PopisMagacinaModal visible={popis} onZatvori={() => setPopis(false)} />
    </View>
  );
};

export default IzlazniMagacin;

const styles = StyleSheet.create({
  ekran: {
    flex: 1,
    backgroundColor: boje.pozadina,
  },
  lista: {
    flex: 1,
  },
  listaSadrzaj: {
    paddingTop: razmak.xl,
  },
  pregled: {
    flexDirection: "row",
    alignItems: "center",
    gap: razmak.m,
    marginBottom: razmak.l,
  },
  pregledTekst: {
    fontSize: font.telo,
    color: boje.tekstSporedni,
  },
  pregledBroj: {
    fontWeight: "700",
    color: boje.navy,
  },
  razmakPregleda: {
    flex: 1,
  },
  tabela: {
    backgroundColor: boje.povrsina,
    borderRadius: radijus.m,
    borderWidth: 1,
    borderColor: boje.ivica,
    overflow: "hidden",
    ...senka,
  },
  zaglavljeTabele: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: razmak.xl,
    paddingVertical: razmak.m,
    backgroundColor: boje.plavaSvetla,
    borderBottomWidth: 1,
    borderBottomColor: boje.ivica,
  },
  kolonaNaslov: {
    fontSize: font.telo,
    fontWeight: "700",
    color: boje.navy,
  },
  kolonaIme: {
    flex: 1,
    paddingRight: razmak.l,
  },
  kolonaBroj: {
    width: 170,
    textAlign: "right",
  },
  kolonaStrelica: {
    width: 48,
    textAlign: "right",
  },
  red: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: visina.red,
    paddingHorizontal: razmak.xl,
    paddingVertical: razmak.s,
  },
  redIvica: {
    borderTopWidth: 1,
    borderTopColor: boje.ivica,
  },
  redPritisnut: {
    backgroundColor: boje.plavaSvetla,
  },
  ime: {
    fontSize: font.veliki,
    fontWeight: "600",
    color: boje.navy,
  },
  broj: {
    fontSize: font.veliki,
    color: boje.tekstSporedni,
    fontVariant: ["tabular-nums"],
  },
  // The unit the product is counted in
  brojGlavni: {
    fontSize: font.podnaslov,
    fontWeight: "700",
    color: boje.navy,
  },
  strelica: {
    fontSize: font.naslov,
    color: boje.plava,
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
  plutajuce: {
    position: "absolute",
    minWidth: 300,
    shadowColor: "#132A4E",
    shadowOpacity: 0.25,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
});
