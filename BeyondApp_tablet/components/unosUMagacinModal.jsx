import { useRef, useState } from "react";
import { View, ScrollView, TextInput, Keyboard, StyleSheet } from "react-native";
import FiksniModal from "./fiksniModal";
import ZaglavljeModala, { stilModala } from "./zaglavljeModala";
import PadajuciMeni from "./padajuciMeni";
import PotvrdaModal from "./potvrdaModal";
import SlanjeModal from "./slanjeModal";
import Dugme from "./dugme";
import { DefaultText } from "./text";
import { useStateContext } from "../db/state";
import SirovinaLotPolja from "./sirovinaLotPolja";
import {
  opcijeRadnika,
  proveriRok,
  DRUGA_SIROVINA,
  imeSirovine,
  greskeSirovineILota,
  sirovinaRec,
} from "../db/magacin";
import {
  dodajURed,
  sacekajSlanje,
  javiAkoNijePoslato,
} from "../db/redSlanja";
import { boje, font, radijus, razmak } from "../constants/theme";

// "Unos u magacin" (Ulazni magacin): one or more raw materials, each with its
// LOT and expiry date, and the worker who did it. Saved as one entry.

let sledeciKljuc = 1;
const novaStavka = () => ({
  kljuc: sledeciKljuc++,
  sirovina: "",
  drugaNaziv: "",
  lot: "",
  rok: "",
  komentar: "",
});

// Errors of one item ({} = all good)
const greskeStavke = (s) => greskeSirovineILota(s);

const imaGresaka = (g) => Object.keys(g).length > 0;

// Anything typed / chosen (closing then asks first)
const popunjeno = (s) =>
  !!(s.sirovina || s.drugaNaziv || s.lot || s.rok || s.komentar);

const UnosUMagacinModal = ({ visible, onZatvori }) => {
  const { state } = useStateContext();
  const [stavke, setStavke] = useState(() => [novaStavka()]);
  const [radnik, setRadnik] = useState("");
  // Errors are shown after the first "Sačuvaj" and then update while typing
  const [pokusano, setPokusano] = useState(false);
  const [pitanjeOdustani, setPitanjeOdustani] = useState(false);
  const [slanje, setSlanje] = useState(false);
  const skrol = useRef(null);
  const naDno = useRef(false);

  const radnici = opcijeRadnika(state.radnici);

  const resetuj = () => {
    setStavke([novaStavka()]);
    setRadnik("");
    setPokusano(false);
  };

  const zatvori = () => {
    Keyboard.dismiss();
    setPitanjeOdustani(false);
    resetuj();
    onZatvori();
  };

  // ✕ / back button: ask first if something was already entered
  const pokusajZatvaranja = () => {
    if (stavke.some(popunjeno) || radnik) setPitanjeOdustani(true);
    else zatvori();
  };

  const promeni = (kljuc, polja) =>
    setStavke((prev) =>
      prev.map((s) => (s.kljuc === kljuc ? { ...s, ...polja } : s)),
    );

  const dodaj = () => {
    Keyboard.dismiss();
    naDno.current = true; // scroll to the new item once it's shown
    setStavke((prev) => [...prev, novaStavka()]);
  };

  const ukloni = (kljuc) =>
    setStavke((prev) => prev.filter((s) => s.kljuc !== kljuc));

  const greske = stavke.map((s) => (pokusano ? greskeStavke(s) : {}));
  const greskaRadnik = pokusano && !radnik ? "Molimo izaberite radnika" : "";

  const sacuvaj = async () => {
    Keyboard.dismiss();
    setPokusano(true);
    if (stavke.some((s) => imaGresaka(greskeStavke(s))) || !radnik) return;

    const izabrani = state.radnici.find((r) => r.id === radnik);
    const unos = {
      radnikId: radnik,
      radnikIme: izabrani?.ime ?? "",
      stavke: stavke.map((s) => {
        const druga = s.sirovina === DRUGA_SIROVINA;
        return {
          sirovinaId: druga ? "" : s.sirovina,
          sirovinaIme: imeSirovine(s),
          drugaSirovina: druga,
          lot: s.lot.trim(),
          rokTrajanja: proveriRok(s.rok), // "dd.mm.gggg."
          komentar: s.komentar.trim(),
        };
      }),
    };

    // Stored on the tablet first, then sent (waits max 10s; if there's no
    // internet it is sent automatically later)
    setSlanje(true);
    const { slanje: obecanje } = await dodajURed("magacinUlaz", unos);
    const rezultat = await sacekajSlanje(obecanje);
    setSlanje(false);
    zatvori();
    javiAkoNijePoslato(rezultat);
  };

  return (
    <>
      <FiksniModal visible={visible} onRequestClose={pokusajZatvaranja}>
        <View style={stilModala.kutija}>
          <ScrollView
            ref={skrol}
            contentContainerStyle={stilModala.sadrzaj}
            keyboardShouldPersistTaps="handled"
            bounces={false}
            onContentSizeChange={() => {
              if (naDno.current) {
                naDno.current = false;
                skrol.current?.scrollToEnd({ animated: true });
              }
            }}
          >
            <ZaglavljeModala
              naslov="Unos u magacin"
              onZatvori={pokusajZatvaranja}
            />

            {stavke.map((s, i) => {
              const g = greske[i];
              return (
                <View key={s.kljuc} style={styles.stavka}>
                  <View style={styles.stavkaZaglavlje}>
                    <DefaultText style={styles.stavkaNaslov}>
                      Sirovina {i + 1}
                    </DefaultText>
                    {stavke.length > 1 && (
                      <Dugme
                        naslov="Ukloni"
                        varijanta="opasno"
                        blago
                        onPress={() => ukloni(s.kljuc)}
                        style={styles.ukloni}
                      />
                    )}
                  </View>

                  <SirovinaLotPolja
                    stavka={s}
                    greske={g}
                    onPromeni={(polja) => promeni(s.kljuc, polja)}
                  />

                  <View style={styles.poslednjePolje}>
                    <DefaultText style={stilModala.labela}>
                      Komentar <DefaultText style={styles.opciono}>(opciono)</DefaultText>
                    </DefaultText>
                    <TextInput
                      style={[stilModala.unos, styles.komentar]}
                      value={s.komentar}
                      onChangeText={(t) => promeni(s.kljuc, { komentar: t })}
                      placeholder="Komentar"
                      placeholderTextColor={boje.tekstSporedni}
                      multiline
                    />
                  </View>
                </View>
              );
            })}

            <Dugme
              naslov="+ Dodaj još jednu sirovinu"
              varijanta="primarna"
              blago
              onPress={dodaj}
              style={styles.dodaj}
            />

            <View style={styles.razdelnik} />

            <PadajuciMeni
              label="Radnik"
              placeholder={
                radnici.length ? "Izaberite radnika..." : "Nema radnika na smeni"
              }
              options={radnici}
              selectedValue={radnik}
              onValueChange={(v) => setRadnik(v ?? "")}
              error={greskaRadnik}
            />

            <Dugme
              naslov={
                stavke.length > 1
                  ? `Sačuvaj unos (${stavke.length} ${sirovinaRec(stavke.length)})`
                  : "Sačuvaj unos"
              }
              varijanta="potvrdi"
              veliko
              onPress={sacuvaj}
              style={stilModala.glavnoDugme}
            />
          </ScrollView>
        </View>
      </FiksniModal>

      <PotvrdaModal
        visible={pitanjeOdustani}
        pitanje="Da li želite da odustanete od unosa? Uneti podaci neće biti sačuvani."
        onDa={zatvori}
        onNe={() => setPitanjeOdustani(false)}
      />
      <SlanjeModal visible={slanje} />
    </>
  );
};

export default UnosUMagacinModal;

const styles = StyleSheet.create({
  stavka: {
    backgroundColor: boje.pozadina,
    borderWidth: 1,
    borderColor: boje.ivica,
    borderRadius: radijus.m,
    padding: razmak.xl,
    marginBottom: razmak.l,
  },
  stavkaZaglavlje: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 54,
    marginBottom: razmak.m,
  },
  stavkaNaslov: {
    fontSize: font.podnaslov,
    fontWeight: "700",
    color: boje.navy,
  },
  ukloni: {
    paddingHorizontal: razmak.l,
  },
  poslednjePolje: {
    marginBottom: 0,
  },
  opciono: {
    fontSize: font.telo,
    fontWeight: "400",
    color: boje.tekstSporedni,
  },
  komentar: {
    maxHeight: 140,
    textAlignVertical: "top",
    paddingTop: razmak.m,
  },
  dodaj: {
    alignSelf: "flex-start",
  },
  razdelnik: {
    height: 1,
    backgroundColor: boje.ivica,
    marginVertical: razmak.xl,
  },
});
