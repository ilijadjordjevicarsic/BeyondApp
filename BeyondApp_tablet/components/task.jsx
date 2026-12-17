import { useState } from "react";
import {
  View,
  Pressable,
  ScrollView,
  StyleSheet,
  Alert,
  Image,
} from "react-native";
import { ACTIONS } from "../db/state";
import { useStateContext } from "../db/state";
import { DefaultText } from "./text";
import FiksniModal from "./fiksniModal";
import Kvacica from "./kvacica";
import Iks from "./iks";
import Dugme from "./dugme";
import IzborPaketaModal from "./izborPaketaModal";
import { boje, font, radijus, razmak, senka, visina } from "../constants/theme";

// props = ime, procesi, item, osoba, callback

const Task = (props) => {
  const [modalVisible, setModalVisible] = useState(false);
  const [odabrani, setOdabrani] = useState([]); // ids of the selected processes

  const { dispatch } = useStateContext();

  // Products without processes (e.g. "Ostalo") are their own single process
  const procesi =
    props.procesi && props.procesi.length > 0
      ? props.procesi
      : [
          {
            id: props.item.id,
            ime: props.ime,
            normativ: props.item.normativ ?? 0,
            mernaJedinica: props.item.mernaJedinica ?? "kom",
          },
        ];
  const imaProcese = props.procesi && props.procesi.length > 0;

  const zatvori = () => {
    setModalVisible(false);
    setOdabrani([]);
  };

  const toggle = (id) => {
    setOdabrani((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const zapocni = () => {
    // Keep the product's process order, not the click order
    const izabrani = imaProcese
      ? procesi.filter((p) => odabrani.includes(p.id))
      : procesi;
    if (izabrani.length === 0) {
      Alert.alert("Proces nije odabran", "Molimo odaberite bar jedan proces!");
      return;
    }
    dispatch({
      type: ACTIONS.TASK_START,
      radnikId: props.osoba.id,
      radnikIme: props.osoba.ime,
      sirovinaIme: props.ime,
      // Prerada / Pakovanje products go into the Izlazni magacin when finished
      proizvodId: props.item.id,
      kgPoKomadu: props.item.kgPoKomadu,
      mernaJedinica: props.item.mernaJedinica,
      nacinUnosa: props.item.nacinUnosa, // e.g. "prostor" for Čišćenje
      procesi: izabrani,
    });
    zatvori();
    props.callback();
  };

  const p = props.item || {};
  const velicina = velicinaTekst(p.kgPoKomadu);
  const ambalaza = [p.ambalaza, p.tipAmbalaze].filter(Boolean).join(" · ");

  // Pakovanje paketa: pick who the package is for (a started one is joined)
  if (p.nacinUnosa === "paket")
    return (
      <Pressable
        accessibilityRole="button"
        style={({ pressed }) => [styles.task, pressed && styles.taskPritisnut]}
        onPress={() => setModalVisible(true)}
      >
        <DefaultText style={styles.taskText} numberOfLines={1}>
          {props.ime}
        </DefaultText>
        <DefaultText style={styles.strelica}>›</DefaultText>
        <IzborPaketaModal
          visible={modalVisible}
          osoba={props.osoba}
          onZatvori={() => setModalVisible(false)}
          onZapoceto={props.callback}
        />
      </Pressable>
    );

  return (
    <Pressable
      accessibilityRole="button"
      style={({ pressed }) => [styles.task, pressed && styles.taskPritisnut]}
      onPress={() => setModalVisible(true)}
    >
      <DefaultText style={styles.taskText} numberOfLines={1}>
        {props.ime}
      </DefaultText>
      <DefaultText style={styles.strelica}>›</DefaultText>

      <FiksniModal visible={modalVisible} onRequestClose={zatvori}>
        <View style={styles.modal}>
          {/* Everything scrolls together (header too), so there is room for the processes */}
          <ScrollView
            style={styles.modalScroll}
            contentContainerStyle={styles.modalSadrzaj}
            bounces={false}
          >
          {/* Product header: picture, full name, size, packaging, type */}
          <View style={styles.zaglavlje}>
            <View style={styles.slikaOkvir}>
              {p.source ? (
                <Image source={p.source} style={styles.slika} resizeMode="contain" />
              ) : (
                <DefaultText style={styles.slikaInicijal}>
                  {String(props.ime).charAt(0)}
                </DefaultText>
              )}
            </View>
            <View style={styles.zaglavljeTekst}>
              <DefaultText style={styles.naslov}>
                {p.punNaziv || props.ime}
              </DefaultText>
              <View style={styles.cipovi}>
                {velicina && <Cip tekst={velicina} jak />}
                {!!ambalaza && <Cip tekst={ambalaza} />}
                {!!p.tipProizvoda && <Cip tekst={p.tipProizvoda} />}
                {p.organski === true && <Cip tekst="Organski" zeleno />}
              </View>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Zatvori"
              style={({ pressed }) => [
                styles.xBtnView,
                pressed && { backgroundColor: boje.plavaSvetla },
              ]}
              onPress={zatvori}
            >
              <Iks velicina={16} boja={boje.tekstSporedni} />
            </Pressable>
          </View>

          <View style={styles.razdelnik} />

          {imaProcese ? (
            <>
              <DefaultText style={styles.uputstvo}>
                Odaberite jedan ili više procesa
              </DefaultText>
              <View style={styles.procesiLista}>
                {procesi.map((item) => {
                  const izabran = odabrani.includes(item.id);
                  return (
                    <Pressable
                      key={item.id}
                      accessibilityRole="checkbox"
                      accessibilityState={{ checked: izabran }}
                      style={({ pressed }) => [
                        styles.proces,
                        pressed && !izabran && styles.procesPritisnut,
                        izabran && styles.procesIzabran,
                      ]}
                      onPress={() => toggle(item.id)}
                    >
                      <View style={[styles.kruzic, izabran && styles.kruzicIzabran]}>
                        {izabran && (
                          <Kvacica velicina={18} boja={boje.bela} />
                        )}
                      </View>
                      <DefaultText
                        style={[styles.procesTxt, izabran && styles.procesTxtIzabran]}
                      >
                        {item.ime}
                      </DefaultText>
                    </Pressable>
                  );
                })}
              </View>
            </>
          ) : (
            <DefaultText style={styles.uputstvo}>
              Pritisnite "Započni" da započnete.
            </DefaultText>
          )}

          <Dugme
            naslov={
              odabrani.length > 1
                ? `Započni (${odabrani.length} procesa)`
                : "Započni"
            }
            varijanta="potvrdi"
            veliko
            onPress={zapocni}
            style={styles.startBtn}
          />
          </ScrollView>
        </View>
      </FiksniModal>
    </Pressable>
  );
};

export default Task;

// Small rounded label in the product header
const Cip = ({ tekst, jak, zeleno }) => (
  <View style={[styles.cip, jak && styles.cipJak, zeleno && styles.cipZeleno]}>
    <DefaultText
      style={[
        styles.cipTxt,
        jak && styles.cipTxtJak,
        zeleno && styles.cipTxtZeleno,
      ]}
    >
      {tekst}
    </DefaultText>
  </View>
);

// 0.25 -> "250 g", 1.5 -> "1,5 kg"
const velicinaTekst = (kg) => {
  const n = Number(kg);
  if (!n) return null;
  if (n < 1) return `${Math.round(n * 1000)} g`;
  return `${String(n).replace(".", ",")} kg`;
};

const styles = StyleSheet.create({
  // One full-width row per product
  task: {
    minHeight: visina.red - 8,
    marginBottom: razmak.s + 2,
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: razmak.xl,
    backgroundColor: boje.povrsina,
    borderRadius: radijus.m,
    borderWidth: 1,
    borderColor: boje.ivica,
    ...senka,
  },
  taskPritisnut: {
    backgroundColor: boje.plavaSvetla,
    borderColor: boje.plavaSrednja,
  },
  taskText: {
    flex: 1,
    fontSize: font.veliki + 1,
    fontWeight: "600",
    color: boje.navy,
  },
  strelica: {
    fontSize: font.naslov,
    color: boje.ivicaJaka,
    marginLeft: razmak.m,
  },
  modal: {
    width: "82%",
    maxWidth: 1000,
    maxHeight: "92%",
    backgroundColor: boje.povrsina,
    borderRadius: radijus.l,
    borderWidth: 1,
    borderColor: boje.ivica,
    overflow: "hidden",
    ...senka,
  },
  modalScroll: {
    flexGrow: 0,
  },
  modalSadrzaj: {
    padding: razmak.xl + 4,
  },
  zaglavlje: {
    flexDirection: "row",
    alignItems: "center",
    paddingRight: 56,
  },
  slikaOkvir: {
    width: 120,
    height: 120,
    borderRadius: radijus.m,
    backgroundColor: boje.pozadina,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    marginRight: razmak.xl,
  },
  slika: {
    width: 104,
    height: 104,
  },
  slikaInicijal: {
    fontSize: font.broj,
    fontWeight: "700",
    color: boje.plava,
  },
  zaglavljeTekst: {
    flex: 1,
  },
  naslov: {
    fontSize: font.podnaslov + 2,
    fontWeight: "700",
    color: boje.navy,
  },
  cipovi: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: razmak.s,
    marginTop: razmak.m,
  },
  cip: {
    backgroundColor: boje.pozadina,
    borderWidth: 1,
    borderColor: boje.ivica,
    borderRadius: radijus.s,
    paddingVertical: razmak.xs + 1,
    paddingHorizontal: razmak.m,
  },
  cipJak: {
    backgroundColor: boje.plavaSvetla,
    borderColor: boje.plavaIvica,
  },
  cipZeleno: {
    backgroundColor: boje.zelenaSvetla,
    borderColor: boje.zelenaIvica,
  },
  cipTxt: {
    fontSize: font.mali,
    fontWeight: "600",
    color: boje.tekstSporedni,
  },
  cipTxtJak: {
    color: boje.primarna,
    fontWeight: "700",
  },
  cipTxtZeleno: {
    color: boje.zelenaPritisnuta,
  },
  xBtnView: {
    position: "absolute",
    right: 0,
    top: 0,
    width: 46,
    height: 46,
    borderRadius: radijus.pill,
    backgroundColor: boje.pozadina,
    alignItems: "center",
    justifyContent: "center",
  },
  razdelnik: {
    height: 1,
    backgroundColor: boje.ivica,
    marginVertical: razmak.xl,
  },
  uputstvo: {
    fontSize: font.telo,
    fontWeight: "600",
    color: boje.tekstSporedni,
    marginBottom: razmak.m,
  },
  procesiLista: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: razmak.m,
  },
  proces: {
    width: "48.5%",
    minHeight: visina.dugme + 4,
    paddingVertical: razmak.s,
    paddingHorizontal: razmak.l,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: boje.povrsina,
    borderRadius: radijus.m,
    borderWidth: 1,
    borderColor: boje.ivica,
  },
  procesPritisnut: {
    backgroundColor: boje.pozadina,
  },
  procesIzabran: {
    backgroundColor: boje.plavaSvetla,
    borderColor: boje.plava,
  },
  kruzic: {
    width: 26,
    height: 26,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: boje.ivicaJaka,
    backgroundColor: boje.povrsina,
    alignItems: "center",
    justifyContent: "center",
    marginRight: razmak.m,
  },
  kruzicIzabran: {
    backgroundColor: boje.plava,
    borderColor: boje.plava,
  },
  procesTxt: {
    flex: 1,
    fontSize: font.veliki,
    fontWeight: "600",
    color: boje.navy,
  },
  procesTxtIzabran: {
    color: boje.primarna,
  },
  startBtn: {
    alignSelf: "flex-end",
    minWidth: 280,
    marginTop: razmak.xl,
  },
});
