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
import { ACTIONS, useStateContext, napraviZavrsenuSmenu } from "../db/state";
import { DefaultText } from "../components/text";
import PotvrdaModal from "../components/potvrdaModal";
import Dugme from "../components/dugme";
import PadajuciMeni from "../components/padajuciMeni";
import SlanjeModal from "../components/slanjeModal";
import { boje, font, radijus, razmak, senka } from "../constants/theme";
import { prikaziBroj } from "../db/kolicina";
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
import { zavrsenPaketnogTaska } from "../db/paketi";

const HACCP_OPCIJE = [
  { label: "Popunio", value: "popunio" },
  { label: "Nisam popunio", value: "nisam_popunio" },
  { label: "Proces ne zahteva dokumentaciju", value: "ne_zahteva" },
];

const bojaEfikasnosti = (e) =>
  e >= 100 ? boje.zelenaTekst : e >= 80 ? boje.tekstSporedni : boje.crvenaTekst;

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
  // Unfinished tasks: the active one and any paused ones
  const uToku = state.trenutniTaskovi.filter((t) => t.radnikId == id);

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
    // Unfinished tasks (active or paused) are closed with quantity 0 (as
    // before); a package task with what the worker put in the package
    // (the package itself stays open for the others).
    const slanja = [];
    for (const task of uToku) {
      const zavrsenTask = task.paketId
        ? zavrsenPaketnogTaska(task)
        : napraviZavrsenTask(task, 0);
      // Stored on the device before it's removed from the running tasks
      const { slanje } = await dodajURed("task", zavrsenTask);
      slanja.push(sacekajSlanje(slanje));
      dispatch({
        type: ACTIONS.TASK_END,
        trenutniTask: task,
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
          padding: razmak.xl,
          paddingLeft: razmak.xl + insets.left,
          paddingRight: razmak.xl + insets.right,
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
            <View style={[styles.zbir, styles.zbirUkupno]}>
              <DefaultText style={[styles.zbirNaziv, styles.naTamnoj]}>
                Radno vreme
              </DefaultText>
              <DefaultText style={[styles.zbirVrednost, styles.naTamnoj]}>
                {formatTrajanje(pregled.ukupno)}
              </DefaultText>
            </View>
            <View style={[styles.zbir, styles.zbirProcesi]}>
              <DefaultText style={[styles.zbirNaziv, styles.zelenTekst]}>
                Na procesima
              </DefaultText>
              <DefaultText style={[styles.zbirVrednost, styles.zelenTekst]}>
                {formatTrajanje(pregled.naProcesima)}
              </DefaultText>
            </View>
            <View style={[styles.zbir, styles.zbirPauza]}>
              <DefaultText style={[styles.zbirNaziv, styles.zlatanTekst]}>
                Pauze ({pregled.pauze.length})
              </DefaultText>
              <DefaultText style={[styles.zbirVrednost, styles.zlatanTekst]}>
                {formatTrajanje(pregled.naPauzi)}
              </DefaultText>
            </View>
            <View style={[styles.zbir, pregled.van > 0 && styles.zbirVan]}>
              <DefaultText
                style={[styles.zbirNaziv, pregled.van > 0 && styles.crvenTekst]}
              >
                Van procesa i pauza
              </DefaultText>
              <DefaultText
                style={[styles.zbirVrednost, pregled.van > 0 && styles.crvenTekst]}
              >
                {formatTrajanje(pregled.van)}
              </DefaultText>
            </View>
          </View>
        </View>

        {/* 2. What was done today */}
        <DefaultText style={[styles.sekcija, { marginTop: 0 }]}>
          Danas urađeno
        </DefaultText>
        {radnik.pauza && (
          <View style={styles.upozorenje}>
            <DefaultText style={styles.upozorenjeTxt}>
              Radnik je trenutno na pauzi. Pauza će biti završena kada završite
              radno vreme.
            </DefaultText>
          </View>
        )}
        {uToku.length > 0 && (
          <View style={styles.upozorenje}>
            <DefaultText style={styles.upozorenjeTxt}>
              {uToku.length === 1 ? "Nezavršen proces: " : "Nezavršeni procesi: "}
              {uToku
                .map(
                  (t) =>
                    `${t.sirovinaIme} - ${t.taskIme}${t.rucnoPauziran ? " (pauziran)" : ""}`,
                )
                .join(", ")}
              . {uToku.length === 1 ? "Biće završen" : "Biće završeni"} sa
              količinom 0 kada završite radno vreme.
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
              {z.nacinUnosa === "prostor"
                ? `Prostor: ${z.prostor || "-"}`
                : z.nacinUnosa === "vreme"
                  ? "Meri se samo vreme"
                  : z.nacinUnosa === "paket"
                    ? `Ubačeno u paket: ${z.kolicina} kom`
                  : `Količina: ${prikaziBroj(z.kolicinaUneta ?? z.kolicina)} ${
                    z.jedinica === "kg" ? "kg" : "kom"
                  }`}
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
        <DefaultText style={styles.sekcija}>
          Pauze
        </DefaultText>
        {pregled.pauze.length === 0 ? (
          <DefaultText style={styles.prazno}>Danas nije bilo pauza.</DefaultText>
        ) : (
          <View style={[styles.kartica, styles.pauzeKartica]}>
            {pregled.pauze.map((p, i) => (
              <View key={`${p.odMs}-${i}`} style={styles.pauzaRed}>
                <DefaultText style={[styles.procesIme, styles.zlatanTekst]}>
                  Pauza {i + 1}
                  {p.uToku ? " (u toku)" : ""}
                </DefaultText>
                <DefaultText style={styles.pauzaTrajanje}>
                  {formatTrajanje(p.trajanjeSekundi)}
                </DefaultText>
              </View>
            ))}
            <View style={[styles.pauzaRed, styles.pauzaUkupno]}>
              <DefaultText style={[styles.procesIme, styles.zlatanTekst]}>
                Ukupno
              </DefaultText>
              <DefaultText style={styles.pauzaTrajanje}>
                {formatTrajanje(pregled.naPauzi)}
              </DefaultText>
            </View>
          </View>
        )}

        {/* 3. HACCP */}
        <DefaultText style={styles.sekcija}>
          HACCP
        </DefaultText>
        <View style={styles.haccpKartica}>
          <PadajuciMeni
            label="HACCP dokumentacija"
            placeholder="Odaberite..."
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
                      borderColor: boje.crvena,
                    },
                ]}
                value={komentar}
                onChangeText={(t) => {
                  setKomentar(t);
                  setGreska("");
                }}
                placeholder="Obavezno polje"
                placeholderTextColor={boje.tekstSporedni}
                multiline={true}
              />
            </>
          )}
          {greska !== "" && (
            <DefaultText style={styles.greska}>{greska}</DefaultText>
          )}
        </View>

        {/* 4. Finish */}
        <Dugme
          naslov="Završi radno vreme"
          varijanta="opasno"
          veliko
          onemoguceno={!spremno}
          onPress={proveri}
          style={styles.zavrsiBtn}
        />
      </ScrollView>

      {/* Confirmation */}
      <PotvrdaModal
        visible={potvrda}
        pitanje="Jeste li sigurni da želite da završite radno vreme za:"
        ime={`${radnik.ime}?`}
        daVarijanta="opasno"
        onDa={zavrsi}
        onNe={() => setPotvrda(false)}
      />
      <SlanjeModal visible={slanje} />
    </View>
  );
};

export default KrajRadnogVremena;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: boje.pozadina,
  },
  zaglavlje: {
    backgroundColor: boje.plavaSvetla,
    borderRadius: radijus.l,
    borderWidth: 1,
    borderColor: boje.plavaIvica,
    padding: razmak.xl,
    marginBottom: razmak.xl,
    ...senka,
  },
  ime: {
    fontSize: font.naslov,
    fontWeight: "700",
    color: boje.navy,
  },
  info: {
    fontSize: font.telo,
    color: boje.primarna,
    marginTop: razmak.xs,
  },
  zbirovi: {
    flexDirection: "row",
    gap: razmak.m,
    marginTop: razmak.l,
  },
  zbir: {
    flex: 1,
    backgroundColor: boje.povrsina,
    borderWidth: 1,
    borderColor: boje.plavaIvica,
    borderRadius: radijus.m,
    paddingVertical: razmak.l,
    paddingHorizontal: razmak.l,
  },
  zbirPauza: {
    backgroundColor: boje.pauzaSvetla,
    borderColor: boje.pauzaIvica,
  },
  zbirVan: {
    backgroundColor: boje.crvenaSvetla,
    borderColor: boje.crvenaIvica,
  },
  zbirNaziv: {
    fontSize: font.mali + 2,
    fontWeight: "600",
    color: boje.tekstSporedni,
  },
  zbirVrednost: {
    fontSize: font.naslov,
    fontWeight: "700",
    color: boje.navy,
    marginTop: razmak.xs,
    fontVariant: ["tabular-nums"],
  },
  zbirUkupno: {
    backgroundColor: boje.primarna,
    borderColor: boje.primarnaPritisnuta,
  },
  zbirProcesi: {
    backgroundColor: boje.zelenaSvetla,
    borderColor: boje.zelenaIvica,
  },
  naTamnoj: {
    color: boje.naPrimarnoj,
  },
  zelenTekst: {
    color: boje.zelenaTekst,
  },
  zlatanTekst: {
    color: boje.pauzaTekst,
  },
  crvenTekst: {
    color: boje.crvenaTekst,
  },
  pauzeKartica: {
    backgroundColor: boje.pauzaSvetla,
    borderColor: boje.pauzaIvica,
  },
  pauzaRed: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: razmak.s,
  },
  pauzaUkupno: {
    borderTopWidth: 1,
    borderTopColor: boje.pauzaIvica,
    marginTop: razmak.s,
    paddingTop: razmak.m,
  },
  pauzaTrajanje: {
    fontSize: font.veliki,
    fontWeight: "700",
    color: boje.pauzaTekst,
    fontVariant: ["tabular-nums"],
  },
  sekcija: {
    fontSize: font.podnaslov,
    fontWeight: "700",
    color: boje.primarna,
    marginTop: razmak.xl,
    marginBottom: razmak.m,
  },
  upozorenje: {
    backgroundColor: boje.upozorenjeSvetla,
    borderColor: boje.upozorenjeIvica,
    borderWidth: 1,
    borderRadius: radijus.m,
    padding: razmak.l,
    marginBottom: razmak.m,
  },
  upozorenjeTxt: {
    fontSize: font.telo,
    color: boje.upozorenjeTekst,
  },
  prazno: {
    fontSize: font.telo,
    color: boje.tekstSporedni,
    marginBottom: razmak.m,
  },
  kartica: {
    backgroundColor: boje.povrsina,
    borderRadius: radijus.m,
    borderWidth: 1,
    borderColor: boje.plavaIvica,
    padding: razmak.l + 4,
    marginBottom: razmak.m,
  },
  karticaZaglavlje: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
  },
  proizvod: {
    fontSize: font.veliki + 2,
    fontWeight: "700",
    color: boje.navy,
  },
  vreme: {
    fontSize: font.telo,
    color: boje.primarna,
    fontVariant: ["tabular-nums"],
  },
  kolicina: {
    fontSize: font.telo,
    color: boje.zelenaTekst,
    marginTop: razmak.xs,
    marginBottom: razmak.s,
  },
  procesRed: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: razmak.s,
    paddingLeft: razmak.m,
    borderLeftWidth: 4,
    borderLeftColor: boje.zelena,
    backgroundColor: boje.aktivnoSvetla,
    borderTopRightRadius: radijus.s,
    borderBottomRightRadius: radijus.s,
    paddingRight: razmak.m,
    marginTop: razmak.s,
  },
  procesIme: {
    fontSize: font.telo,
    fontWeight: "500",
  },
  efikasnost: {
    fontSize: font.veliki,
    fontWeight: "700",
  },
  haccpKartica: {
    backgroundColor: boje.povrsina,
    borderRadius: radijus.m,
    borderWidth: 1,
    borderColor: boje.plavaIvica,
    padding: razmak.xl,
  },
  label: {
    fontSize: font.telo,
    fontWeight: "600",
    color: boje.primarna,
  },
  komentar: {
    backgroundColor: boje.povrsina,
    minHeight: 130,
    borderRadius: radijus.m,
    borderWidth: 1,
    borderColor: boje.ivicaJaka,
    marginTop: razmak.s,
    marginBottom: razmak.s,
    padding: razmak.l,
    fontSize: font.veliki,
    textAlignVertical: "top",
    color: boje.tekst,
  },
  greska: {
    color: boje.crvena,
    fontSize: font.telo,
    fontWeight: "700",
    marginTop: razmak.s,
  },
  zavrsiBtn: {
    marginTop: razmak.xxl,
    alignSelf: "center",
    minWidth: "50%",
  },
});
