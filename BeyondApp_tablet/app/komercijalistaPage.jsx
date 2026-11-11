import { View, StyleSheet, Pressable, Alert } from "react-native";
import {
  ACTIONS,
  useStateContext,
  napraviZavrsenuSmenu,
} from "../db/state";
import { DefaultText } from "../components/text";
import { boje, font, radijus, razmak, senka } from "../constants/theme";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Dugme from "../components/dugme";
import { router } from "expo-router";
import { useState, useEffect } from "react";
import useLocation, { procitajAdresuSigurno } from "../hooks/useLocation";
import { posalji, javiAkoNijePoslato } from "../db/redSlanja";
import SlanjeModal from "../components/slanjeModal";
import { formatTrajanje, pocetakUMs } from "../db/izvestaj";

const KomercijalistaPage = (props) => {
  const { state, dispatch } = useStateContext();
  const { latitude, longitude, getUserLocation } = useLocation();
  const [krajRVBtnClicked, setKrajRVBtnClicked] = useState(true);
  const [slanje, setSlanje] = useState(false);
  const insets = useSafeAreaInsets();

  // The logged-in person's running shift: start time and how long it's been
  const smena = state.radnici.find((r) => r.id == state.trenutniRadnik?.id);
  const [trajanjeSmene, setTrajanjeSmene] = useState("00:00:00");
  useEffect(() => {
    if (!smena) return;
    const osvezi = () =>
      setTrajanjeSmene(formatTrajanje((Date.now() - pocetakUMs(smena)) / 1000));
    osvezi();
    const timer = setInterval(osvezi, 1000);
    return () => clearInterval(timer);
  }, [smena?.id, smena?.pocetakMs]);

  const izloguj = async () => {
    setSlanje(true);
    const id = state.trenutniRadnik.id;
    const smena = napraviZavrsenuSmenu(state, {
      id: id,
      komercijalista: true,
      zavrsna_lokacija: await procitajAdresuSigurno(getUserLocation),
    });

    // Stored on the device first, then sent (max 10s wait with the
    // "Slanje podataka" popup); if there's no internet it's sent later
    const rezultat = await posalji("smena", smena);
    setSlanje(false);
    javiAkoNijePoslato(rezultat);

    dispatch({ type: ACTIONS.RV_END, id: id });
    router.replace("/");
  };
  useEffect(() => {
    if (state.trenutniRadnik) setKrajRVBtnClicked(false);
  }, [state.trenutniRadnik]);

  // Tile for one activity; shows "U TOKU" when that activity is running
  const Plocica = ({ naslov, uToku, onPress }) => (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.plocica,
        uToku && styles.plocicaUToku,
        pressed && styles.pritisnuto,
      ]}
    >
      {uToku && (
        <View style={styles.oznaka}>
          <DefaultText style={styles.oznakaTxt}>U TOKU</DefaultText>
        </View>
      )}
      <DefaultText style={styles.plocicaNaslov}>{naslov}</DefaultText>
    </Pressable>
  );

  return (
    <View
      id="container"
      style={[
        styles.container,
        {
          // No header on this screen: keep clear of the status / navigation bars
          paddingTop: razmak.xl + insets.top,
          paddingBottom: razmak.xl + insets.bottom,
          paddingLeft: razmak.xxl + insets.left,
          paddingRight: razmak.xxl + insets.right,
        },
      ]}
    >
      <View id="naslovILogOut" style={styles.naslovILogOut}>
        <View style={{ flex: 1 }}>
          <DefaultText style={styles.header}>
            {state.trenutniRadnik?.ime ?? "Komercijalista"}
          </DefaultText>
          {smena && (
            <View style={styles.smena}>
              <View style={styles.smenaTacka} />
              <DefaultText style={styles.smenaTxt}>
                Na smeni od {String(smena.pocetak).slice(0, 5)} ·{" "}
                {trajanjeSmene}
              </DefaultText>
            </View>
          )}
          <DefaultText style={styles.podnaslov}>Odaberite aktivnost</DefaultText>
        </View>

        <Dugme
          naslov="Kraj radnog vremena"
          varijanta="opasno"
          onemoguceno={krajRVBtnClicked}
          onPress={() => {
            if (!krajRVBtnClicked && state.trenutniRadnik) {
              izloguj();
              setKrajRVBtnClicked(true);
            }
          }}
        />
      </View>

      <View id="odabirTransportKomercijalne" style={styles.btnView}>
        <Plocica
          naslov="Transport"
          uToku={!!state.transport}
          onPress={() => router.push("/komTransport")}
        />
        <Plocica
          naslov="Komercijalne aktivnosti"
          uToku={!!state.komAktivnosti}
          onPress={() => router.push("/komKomAktivnosti")}
        />
      </View>
      <SlanjeModal visible={slanje} />
    </View>
  );
};

export default KomercijalistaPage;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: boje.pozadina,
  },
  naslovILogOut: {
    flexDirection: "row",
    alignItems: "center",
    gap: razmak.xl,
  },
  header: {
    fontSize: font.naslov,
    fontWeight: "700",
    color: boje.navy,
  },
  podnaslov: {
    fontSize: font.telo,
    color: boje.tekstSporedni,
    marginTop: razmak.xs,
  },
  smena: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    backgroundColor: boje.zelenaSvetla,
    borderRadius: radijus.s,
    paddingVertical: razmak.xs + 2,
    paddingHorizontal: razmak.m,
    marginTop: razmak.s,
  },
  smenaTacka: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: boje.zelena,
    marginRight: razmak.s,
  },
  smenaTxt: {
    fontSize: font.telo,
    fontWeight: "700",
    color: boje.zelenaPritisnuta,
    fontVariant: ["tabular-nums"],
  },
  btnView: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: razmak.xxl,
  },
  plocica: {
    width: 380,
    height: 240,
    padding: razmak.xl,
    backgroundColor: boje.povrsina,
    borderRadius: radijus.l,
    borderWidth: 1,
    borderColor: boje.ivica,
    justifyContent: "center",
    alignItems: "center",
    ...senka,
  },
  plocicaUToku: {
    borderColor: boje.zelena,
  },
  pritisnuto: {
    backgroundColor: boje.plavaSvetla,
    borderColor: boje.plava,
  },
  oznaka: {
    position: "absolute",
    top: razmak.l,
    right: razmak.l,
    backgroundColor: boje.zelenaSvetla,
    borderRadius: radijus.s,
    paddingHorizontal: razmak.m,
    paddingVertical: razmak.xs,
  },
  oznakaTxt: {
    fontSize: font.mali,
    fontWeight: "700",
    color: boje.zelenaPritisnuta,
    letterSpacing: 1,
  },
  plocicaNaslov: {
    fontSize: font.naslov,
    fontWeight: "700",
    color: boje.primarna,
    textAlign: "center",
  },
});
