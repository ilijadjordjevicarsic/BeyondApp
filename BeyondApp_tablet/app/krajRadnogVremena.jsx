import {
  View,
  ScrollView,
  StyleSheet,
  Pressable,
  TextInput,
  Keyboard,
  useWindowDimensions,
} from "react-native";
import { useEffect, useRef, useState } from "react";
import { router, useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Dropdown from "react-native-input-select";
import { ACTIONS, useStateContext, napraviZavrsenuSmenu } from "../db/state";
import { DefaultText } from "../components/text";
import FiksniModal from "../components/fiksniModal";
import SlanjeModal from "../components/slanjeModal";
import { Colors } from "../constants/colors";
import {
  dodajURed,
  posalji,
  sacekajSlanje,
  javiAkoNijePoslato,
} from "../db/redSlanja";
import {
  formatTrajanje,
  napraviZavrsenTask,
  pregledSmene,
} from "../db/izvestaj";

const HACCP_OPCIJE = [
  { label: "Popunio", value: "popunio" },
  { label: "Nisam popunio", value: "nisam_popunio" },
  { label: "Proces ne zahteva dokumentaciju", value: "ne_zahteva" },
];

const bojaEfikasnosti = (e) =>
  e >= 100 ? Colors.darkGreen : e >= 80 ? "#C77700" : Colors.lightRed;

// End of shift: the worker's report for the day + HACCP, then confirm.
// Opened from radniciPage with ?id=<radnik id>. Everything top to bottom.
const KrajRadnogVremena = () => {
  const { id } = useLocalSearchParams();
  const { state, dispatch } = useStateContext();
  const { height: screenH } = useWindowDimensions();
  // Space taken by the system navigation bar (home, back...), which the app
  // draws behind (edge-to-edge)
  const insets = useSafeAreaInsets();

  const radnik = state.radnici.find((r) => r.id == id);
  const zavrseni = (state.zavrseniTaskovi || []).filter(
    (t) => t.radnikId == id,
  );
  const uToku = state.trenutniTaskovi.find((t) => t.radnikId == id);

  const [haccp, setHaccp] = useState("");
  const [komentar, setKomentar] = useState("");
  const [greska, setGreska] = useState("");
  const [potvrda, setPotvrda] = useState(false);
  const [slanje, setSlanje] = useState(false);

  // Live overview (shift, processes, pauses, time outside both), every second
  const [sada, setSada] = useState(Date.now());
  useEffect(() => {
    const timer = setInterval(() => setSada(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  const pregled = radnik ? pregledSmene(radnik, zavrseni, uToku, sada) : null;

  // The comment field is at the bottom: when the keyboard opens, add room
  // below and scroll just enough to keep the field above the keyboard.
  const scrollRef = useRef(null);
  const scrollY = useRef(0);
  const komentarRef = useRef(null);
  const [visinaTastature, setVisinaTastature] = useState(0);
  useEffect(() => {
    const showSub = Keyboard.addListener("keyboardDidShow", (e) => {
      const visina = e.endCoordinates.height;
      setVisinaTastature(visina);
      // Wait a moment for the extra room to be laid out
      setTimeout(() => {
        komentarRef.current?.measureInWindow((x, y, w, h) => {
          const preklapanje = y + h + 20 - (screenH - visina);
          if (preklapanje > 0)
            scrollRef.current?.scrollTo({
              y: scrollY.current + preklapanje,
              animated: true,
            });
        });
      }, 100);
    });
    const hideSub = Keyboard.addListener("keyboardDidHide", () => {
      setVisinaTastature(0);
      // So that tapping the field again always reopens the keyboard
      komentarRef.current?.blur();
    });
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, [screenH]);

  const trebaKomentar = haccp === "nisam_popunio" || haccp === "ne_zahteva";
  const spremno =
    haccp !== "" && (!trebaKomentar || komentar.trim().length > 0);

  const proveri = () => {
    if (!haccp) {
      setGreska("Odaberite stanje HACCP dokumentacije.");
      return;
    }
    if (trebaKomentar && !komentar.trim()) {
      setGreska("Komentar je obavezan. Unesite komentar da biste završili.");
      return;
    }
    Keyboard.dismiss();
    setGreska("");
    setPotvrda(true);
  };

  const zavrsi = async () => {
    setPotvrda(false);
    setSlanje(true);

    const smena = napraviZavrsenuSmenu(state, {
      id: radnik.id,
      haccp: {
        dokumentacija: HACCP_OPCIJE.find((o) => o.value === haccp).label,
        komentar: trebaKomentar ? komentar.trim() : "",
      },
    });

    // Everything is stored on the device first, then sent (max 10s wait here;
    // whatever doesn't get through is sent automatically later).
    // A process still running is closed with quantity 0 (as before).
    const slanja = [];
    if (uToku) {
      const zavrsenTask = napraviZavrsenTask(uToku, 0);
      // Stored on the device before it's removed from the running tasks
      const { slanje } = await dodajURed("task", zavrsenTask);
      slanja.push(sacekajSlanje(slanje));
      dispatch({
        type: ACTIONS.TASK_END,
        trenutniTask: uToku,
        zavrsenTask: zavrsenTask,
      });
    }
    slanja.push(posalji("smena", smena));
    const rezultati = await Promise.all(slanja);
    setSlanje(false);
    javiAkoNijePoslato(rezultati);

    dispatch({ type: ACTIONS.RV_END, id: radnik.id });
    router.back();
  };

  // Shift already ended (we're navigating back)
  if (!radnik) return <View style={styles.container} />;

  return (
    <View style={styles.container}>
      <ScrollView
        ref={scrollRef}
        onScroll={(e) => (scrollY.current = e.nativeEvent.contentOffset.y)}
        scrollEventThrottle={16}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          padding: 20,
          paddingLeft: 20 + insets.left,
          paddingRight: 20 + insets.right,
          // While the keyboard is open it covers the navigation bar anyway
          paddingBottom:
            40 + (visinaTastature > 0 ? visinaTastature : insets.bottom),
        }}
      >
        {/* 1. Shift */}
        <View style={styles.zaglavlje}>
          <DefaultText style={styles.ime}>{radnik.ime}</DefaultText>
          <DefaultText style={styles.info}>
            Početak radnog vremena: {radnik.pocetak}
          </DefaultText>
          <View style={styles.zbirovi}>
            <View style={styles.zbir}>
              <DefaultText style={styles.zbirNaziv}>Radno vreme</DefaultText>
              <DefaultText style={styles.zbirVrednost}>
                {formatTrajanje(pregled.ukupno)}
              </DefaultText>
            </View>
            <View style={styles.zbir}>
              <DefaultText style={styles.zbirNaziv}>Na procesima</DefaultText>
              <DefaultText style={styles.zbirVrednost}>
                {formatTrajanje(pregled.naProcesima)}
              </DefaultText>
            </View>
            <View style={[styles.zbir, styles.zbirPauza]}>
              <DefaultText style={styles.zbirNaziv}>
                Pauze ({pregled.pauze.length})
              </DefaultText>
              <DefaultText style={styles.zbirVrednost}>
                {formatTrajanje(pregled.naPauzi)}
              </DefaultText>
            </View>
            <View style={[styles.zbir, pregled.van > 0 && styles.zbirVan]}>
              <DefaultText style={styles.zbirNaziv}>
                Van procesa i pauza
              </DefaultText>
              <DefaultText style={styles.zbirVrednost}>
                {formatTrajanje(pregled.van)}
              </DefaultText>
            </View>
          </View>
        </View>

        {/* 2. What was done today */}
        <DefaultText style={styles.sekcija}>Danas urađeno</DefaultText>
        {radnik.pauza && (
          <View style={styles.upozorenje}>
            <DefaultText style={styles.upozorenjeTxt}>
              Radnik je trenutno na pauzi. Pauza će biti završena kada završite
              radno vreme.
            </DefaultText>
          </View>
        )}
        {uToku && (
          <View style={styles.upozorenje}>
            <DefaultText style={styles.upozorenjeTxt}>
              Proces u toku: {uToku.sirovinaIme} - {uToku.taskIme}. Biće
              završen sa količinom 0 kada završite radno vreme.
            </DefaultText>
          </View>
        )}
        {zavrseni.length === 0 && (
          <DefaultText style={styles.prazno}>
            Danas nema završenih procesa.
          </DefaultText>
        )}
        {zavrseni.map((z) => (
          <View key={z.grupaId} style={styles.kartica}>
            <View style={styles.karticaZaglavlje}>
              <DefaultText style={styles.proizvod}>{z.sirovinaIme}</DefaultText>
              <DefaultText style={styles.vreme}>
                {z.pocetak} - {z.kraj} ({formatTrajanje(z.trajanjeSekundi)})
              </DefaultText>
            </View>
            <DefaultText style={styles.kolicina}>
              Količina: {z.kolicina} kom
              {z.pauzaSekundi > 0
                ? `   ·   pauza tokom procesa: ${formatTrajanje(z.pauzaSekundi)} (ne računa se)`
                : ""}
            </DefaultText>
            {z.procesi.map((p) => (
              <View key={p.id} style={styles.procesRed}>
                <DefaultText style={styles.procesIme}>
                  {p.ime}
                  {z.procesi.length > 1
                    ? `  (${formatTrajanje(p.udeoSekundi)})`
                    : ""}
                </DefaultText>
                {p.efikasnost !== null && p.efikasnost !== undefined && (
                  <DefaultText
                    style={[
                      styles.efikasnost,
                      { color: bojaEfikasnosti(p.efikasnost) },
                    ]}
                  >
                    Efikasnost: {p.efikasnost}%
                  </DefaultText>
                )}
              </View>
            ))}
          </View>
        ))}

        {/* Pauses */}
        <DefaultText style={[styles.sekcija, { marginTop: 25 }]}>
          Pauze
        </DefaultText>
        {pregled.pauze.length === 0 ? (
          <DefaultText style={styles.prazno}>Danas nije bilo pauza.</DefaultText>
        ) : (
          <View style={[styles.kartica, styles.pauzeKartica]}>
            {pregled.pauze.map((p, i) => (
              <View key={`${p.odMs}-${i}`} style={styles.pauzaRed}>
                <DefaultText style={styles.procesIme}>
                  Pauza {i + 1}
                  {p.uToku ? " (u toku)" : ""}
                </DefaultText>
                <DefaultText style={styles.pauzaTrajanje}>
                  {formatTrajanje(p.trajanjeSekundi)}
                </DefaultText>
              </View>
            ))}
            <View style={[styles.pauzaRed, styles.pauzaUkupno]}>
              <DefaultText style={styles.procesIme}>Ukupno</DefaultText>
              <DefaultText style={styles.pauzaTrajanje}>
                {formatTrajanje(pregled.naPauzi)}
              </DefaultText>
            </View>
          </View>
        )}

        {/* 3. HACCP */}
        <DefaultText style={[styles.sekcija, { marginTop: 25 }]}>
          HACCP
        </DefaultText>
        <View style={styles.haccpKartica}>
          <Dropdown
            label="HACCP dokumentacija"
            placeholder="Odaberite..."
            labelStyle={styles.label}
            options={HACCP_OPCIJE}
            selectedValue={haccp}
            onValueChange={(v) => {
              setHaccp(v ?? "");
              setGreska("");
            }}
          />
          {trebaKomentar && (
            <>
              <DefaultText style={styles.label}>Komentar</DefaultText>
              <TextInput
                ref={komentarRef}
                style={[
                  styles.komentar,
                  greska !== "" &&
                    !komentar.trim() && {
                      borderColor: Colors.lightRed,
                      borderWidth: 2,
                    },
                ]}
                value={komentar}
                onChangeText={(t) => {
                  setKomentar(t);
                  setGreska("");
                }}
                placeholder="Obavezno polje"
                placeholderTextColor="grey"
                multiline={true}
              />
            </>
          )}
          {greska !== "" && (
            <DefaultText style={styles.greska}>{greska}</DefaultText>
          )}
        </View>

        {/* 4. Finish */}
        <Pressable
          style={[styles.zavrsiBtn, !spremno && styles.zavrsiBtnSiv]}
          onPress={proveri}
        >
          <DefaultText style={styles.zavrsiTxt}>Završi</DefaultText>
        </Pressable>
      </ScrollView>

      {/* Confirmation */}
      <FiksniModal visible={potvrda} onRequestClose={() => setPotvrda(false)}>
        <View style={styles.potvrdaBox}>
          <DefaultText style={styles.potvrdaTxt}>
            Jeste li sigurni da želite da završite radno vreme za:
          </DefaultText>
          <DefaultText style={styles.potvrdaIme}>{radnik.ime}?</DefaultText>
          <View style={styles.potvrdaDugmici}>
            <Pressable
              style={[
                styles.potvrdaBtn,
                { backgroundColor: Colors.lightRed, borderColor: Colors.darkRed },
              ]}
              onPress={zavrsi}
            >
              <DefaultText style={styles.potvrdaBtnTxt}>Da</DefaultText>
            </Pressable>
            <Pressable
              style={[
                styles.potvrdaBtn,
                {
                  backgroundColor: Colors.lightGreen,
                  borderColor: Colors.darkBlue,
                },
              ]}
              onPress={() => setPotvrda(false)}
            >
              <DefaultText style={styles.potvrdaBtnTxt}>Ne</DefaultText>
            </Pressable>
          </View>
        </View>
      </FiksniModal>
      <SlanjeModal visible={slanje} />
    </View>
  );
};

export default KrajRadnogVremena;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  zaglavlje: {
    backgroundColor: Colors.lightBlue,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.darkBlue,
    padding: 20,
    marginBottom: 20,
  },
  ime: {
    fontSize: 28,
    fontWeight: "bold",
    color: Colors.darkBlue,
    marginBottom: 5,
  },
  info: {
    fontSize: 18,
    color: Colors.darkBlue,
  },
  zbirovi: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: 12,
  },
  zbir: {
    backgroundColor: "white",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.blue,
    paddingVertical: 10,
    paddingHorizontal: 16,
    marginRight: 10,
    marginTop: 8,
    minWidth: 170,
  },
  zbirPauza: {
    backgroundColor: "#FFF4B8",
    borderColor: "#D4B13F",
  },
  zbirVan: {
    backgroundColor: "#FFF1D6",
    borderColor: "#C77700",
  },
  zbirNaziv: {
    fontSize: 15,
    color: Colors.darkBlue,
  },
  zbirVrednost: {
    fontSize: 22,
    fontWeight: "bold",
    color: Colors.darkBlue,
  },
  pauzeKartica: {
    backgroundColor: "#FFFBE6",
    borderColor: "#D4B13F",
  },
  pauzaRed: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 4,
  },
  pauzaUkupno: {
    borderTopWidth: 1,
    borderTopColor: "#D4B13F",
    marginTop: 6,
    paddingTop: 8,
  },
  pauzaTrajanje: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#5C4A00",
  },
  sekcija: {
    fontSize: 22,
    fontWeight: "600",
    color: Colors.darkBlue,
    marginBottom: 10,
  },
  upozorenje: {
    backgroundColor: "#FFF1D6",
    borderColor: "#C77700",
    borderWidth: 1,
    borderRadius: 15,
    padding: 15,
    marginBottom: 10,
  },
  upozorenjeTxt: {
    fontSize: 16,
    color: "#7A4A00",
  },
  prazno: {
    fontSize: 18,
    color: "grey",
    marginBottom: 10,
  },
  kartica: {
    backgroundColor: "white",
    borderRadius: 15,
    borderWidth: 1,
    borderColor: Colors.blue,
    padding: 15,
    marginBottom: 10,
  },
  karticaZaglavlje: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
  },
  proizvod: {
    fontSize: 20,
    fontWeight: "600",
  },
  vreme: {
    fontSize: 16,
    color: Colors.darkBlue,
  },
  kolicina: {
    fontSize: 16,
    marginTop: 4,
    marginBottom: 6,
  },
  procesRed: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 4,
    paddingLeft: 10,
    borderLeftWidth: 3,
    borderLeftColor: Colors.lightBlue,
    marginTop: 4,
  },
  procesIme: {
    fontSize: 17,
  },
  efikasnost: {
    fontSize: 17,
    fontWeight: "bold",
  },
  haccpKartica: {
    backgroundColor: "white",
    borderRadius: 15,
    borderWidth: 1,
    borderColor: Colors.blue,
    padding: 15,
  },
  label: {
    fontSize: 16,
    color: "black",
    marginLeft: 5,
  },
  komentar: {
    backgroundColor: "white",
    minHeight: 110,
    borderRadius: 10,
    borderWidth: 1.1,
    borderColor: Colors.darkBlue,
    marginTop: 8,
    marginBottom: 10,
    padding: 15,
    fontSize: 16,
    textAlignVertical: "top",
    color: "black",
  },
  greska: {
    color: Colors.lightRed,
    fontSize: 16,
    fontWeight: "600",
    marginTop: 5,
  },
  zavrsiBtn: {
    marginTop: 25,
    alignSelf: "center",
    backgroundColor: Colors.lightRed,
    borderColor: Colors.darkRed,
    borderWidth: 1,
    borderRadius: 15,
    paddingVertical: 18,
    paddingHorizontal: 80,
  },
  zavrsiBtnSiv: {
    backgroundColor: "lightgray",
    borderColor: "grey",
  },
  zavrsiTxt: {
    fontSize: 22,
    fontWeight: "600",
    color: Colors.white,
  },
  potvrdaBox: {
    width: "60%",
    backgroundColor: Colors.lightBlue,
    borderRadius: 40,
    borderWidth: 2,
    borderColor: Colors.darkBlue,
    paddingVertical: 50,
    paddingHorizontal: 30,
    alignItems: "center",
  },
  potvrdaTxt: {
    fontSize: 26,
    textAlign: "center",
  },
  potvrdaIme: {
    fontSize: 36,
    fontWeight: "bold",
    textAlign: "center",
    marginTop: 10,
  },
  potvrdaDugmici: {
    flexDirection: "row",
    justifyContent: "space-evenly",
    width: "100%",
    marginTop: 35,
  },
  potvrdaBtn: {
    paddingVertical: 18,
    paddingHorizontal: 50,
    borderRadius: 15,
    borderWidth: 1,
  },
  potvrdaBtnTxt: {
    fontSize: 20,
    fontWeight: "500",
  },
});
