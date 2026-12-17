import { useState } from "react";
import { View, ScrollView, TextInput, Keyboard, StyleSheet } from "react-native";
import FiksniModal from "./fiksniModal";
import ZaglavljeModala, { stilModala } from "./zaglavljeModala";
import PadajuciMeni from "./padajuciMeni";
import Brojac from "./brojac";
import Dugme from "./dugme";
import { DefaultText } from "./text";
import { ACTIONS, useStateContext } from "../db/state";
import { dodajURed } from "../db/redSlanja";
import { uBroj, prikaziBroj } from "../db/kolicina";
import {
  opcijeRadnika,
  obeKolicine,
  tekstKolicine,
  tekstObeKolicine,
  zaokruzi,
} from "../db/magacin";
import { boje, font, radijus, razmak } from "../constants/theme";

// Izlazni magacin: change the amount of one product (add or take away).
// The label under the counter shows the difference as it changes:
// "Dodato u magacin: ..." (green) or "Izneto iz magacina: ..." (red).
// Reason and worker are required. Rendered only while open (key = product),
// so every opening starts fresh.
// props: stavka (stock item, see db/magacin.js), onZatvori
const PromenaStanjaModal = ({ stavka, onZatvori }) => {
  const { state, dispatch } = useStateContext();
  const jedinica = stavka.jedinica === "kg" ? "kg" : "kom";
  // The amount when the popup was opened: the change is counted from it
  const [pocetno] = useState(stavka.kolicina);
  const [tekst, setTekst] = useState(prikaziBroj(stavka.kolicina));
  const [razlog, setRazlog] = useState("");
  const [radnik, setRadnik] = useState("");
  const [pokusano, setPokusano] = useState(false);

  const radnici = opcijeRadnika(state.radnici);
  const novo = zaokruzi(uBroj(tekst), jedinica);
  const razlika = zaokruzi(novo - pocetno, jedinica);
  // The new amount in the other unit (kg for pieces, pieces for kg)
  const obe = obeKolicine(jedinica, novo, stavka.kgPoKomadu);
  const uDrugojJedinici = jedinica === "kg" ? obe.komada : obe.kg;

  const greskaRazlog =
    pokusano && !razlog.trim() ? "Molimo unesite razlog promene stanja" : "";
  const greskaRadnik = pokusano && !radnik ? "Molimo izaberite radnika" : "";
  const greskaKolicina =
    pokusano && razlika === 0 ? "Količina nije promenjena" : "";

  const zatvori = () => {
    Keyboard.dismiss();
    onZatvori();
  };

  const sacuvaj = async () => {
    Keyboard.dismiss();
    setPokusano(true);
    if (razlika === 0 || !razlog.trim() || !radnik) return;
    const izabrani = state.radnici.find((r) => r.id === radnik);
    const promena = {
      izvor: "korekcija",
      proizvodId: stavka.id,
      ime: stavka.ime,
      jedinica,
      kgPoKomadu: stavka.kgPoKomadu,
      promena: razlika,
      staroStanje: pocetno,
      novoStanje: novo,
      razlog: razlog.trim(),
      radnikId: radnik,
      radnikIme: izabrani?.ime ?? "",
    };
    // Stored on the tablet first (sent now, or later without internet)
    await dodajURed("magacinPromena", promena);
    dispatch({ type: ACTIONS.MAGACIN_PROMENA, promena });
    zatvori();
  };

  return (
    <FiksniModal visible={true} onRequestClose={zatvori}>
      <View style={[stilModala.kutija, styles.kutija]}>
        <ScrollView
          contentContainerStyle={stilModala.sadrzaj}
          keyboardShouldPersistTaps="handled"
          bounces={false}
        >
          <ZaglavljeModala
            naslov={stavka.ime}
            podnaslov={`Trenutno stanje: ${tekstObeKolicine(pocetno, jedinica, stavka.kgPoKomadu)}`}
            onZatvori={zatvori}
          />

          <DefaultText style={styles.labelaBrojaca}>
            Novo stanje ({jedinica === "kg" ? "kg" : "komada"})
          </DefaultText>
          <Brojac
            vrednost={tekst}
            onChange={setTekst}
            decimale={jedinica === "kg"}
            maxLength={jedinica === "kg" ? 9 : 6}
          />
          {uDrugojJedinici !== null && (
            <DefaultText style={styles.drugaJedinica}>
              = {tekstKolicine(uDrugojJedinici, jedinica === "kg" ? "kom" : "kg")}
            </DefaultText>
          )}

          {/* Difference from the current stock, updates while changing */}
          <View
            style={[
              styles.razlika,
              razlika > 0 && styles.razlikaDodato,
              razlika < 0 && styles.razlikaIzneto,
            ]}
          >
            <DefaultText
              style={[
                styles.razlikaTekst,
                razlika > 0 && { color: boje.zelenaTekst },
                razlika < 0 && { color: boje.crvena },
              ]}
            >
              {razlika > 0
                ? `Dodato u magacin: ${tekstObeKolicine(razlika, jedinica, stavka.kgPoKomadu)}`
                : razlika < 0
                  ? `Izneto iz magacina: ${tekstObeKolicine(-razlika, jedinica, stavka.kgPoKomadu)}`
                  : "Bez promene"}
            </DefaultText>
          </View>
          {!!greskaKolicina && (
            <DefaultText style={[stilModala.greska, styles.centar]}>
              {greskaKolicina}
            </DefaultText>
          )}

          <View style={[stilModala.polje, styles.razlog]}>
            <DefaultText style={stilModala.labela}>
              Razlog promene stanja
            </DefaultText>
            <TextInput
              style={[
                stilModala.unos,
                styles.razlogUnos,
                !!greskaRazlog && stilModala.unosGreska,
              ]}
              value={razlog}
              onChangeText={setRazlog}
              placeholder="npr. prodaja, oštećeno, ispravka greške..."
              placeholderTextColor={boje.tekstSporedni}
              multiline
            />
            {!!greskaRazlog && (
              <DefaultText style={stilModala.greska}>{greskaRazlog}</DefaultText>
            )}
          </View>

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
            naslov="Sačuvaj promenu"
            varijanta="potvrdi"
            veliko
            onPress={sacuvaj}
            style={stilModala.glavnoDugme}
          />
        </ScrollView>
      </View>
    </FiksniModal>
  );
};

export default PromenaStanjaModal;

const styles = StyleSheet.create({
  kutija: {
    maxWidth: 900,
  },
  labelaBrojaca: {
    fontSize: font.telo,
    fontWeight: "600",
    color: boje.tekst,
    textAlign: "center",
    marginBottom: razmak.s,
  },
  drugaJedinica: {
    fontSize: font.telo,
    color: boje.tekstSporedni,
    textAlign: "center",
    marginTop: razmak.s,
  },
  razlika: {
    alignSelf: "center",
    marginTop: razmak.l,
    paddingVertical: razmak.s,
    paddingHorizontal: razmak.xl,
    borderRadius: radijus.m,
    borderWidth: 1,
    borderColor: boje.ivica,
    backgroundColor: boje.pozadina,
  },
  razlikaDodato: {
    backgroundColor: boje.zelenaSvetla,
    borderColor: boje.zelenaIvica,
  },
  razlikaIzneto: {
    backgroundColor: boje.crvenaSvetla,
    borderColor: boje.crvenaIvica,
  },
  razlikaTekst: {
    fontSize: font.veliki + 2,
    fontWeight: "700",
    color: boje.tekstSporedni,
    textAlign: "center",
  },
  centar: {
    textAlign: "center",
  },
  razlog: {
    marginTop: razmak.xl,
  },
  razlogUnos: {
    maxHeight: 140,
    textAlignVertical: "top",
    paddingTop: razmak.m,
  },
});
