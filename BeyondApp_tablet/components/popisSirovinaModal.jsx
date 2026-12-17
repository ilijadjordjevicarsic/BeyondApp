import { useRef, useState } from "react";
import { View, ScrollView, Keyboard, StyleSheet } from "react-native";
import FiksniModal from "./fiksniModal";
import ZaglavljeModala, { stilModala } from "./zaglavljeModala";
import SirovinaLotPolja from "./sirovinaLotPolja";
import IzborJedinice from "./izborJedinice";
import PadajuciMeni from "./padajuciMeni";
import PotvrdaModal from "./potvrdaModal";
import SlanjeModal from "./slanjeModal";
import Brojac from "./brojac";
import Dugme from "./dugme";
import { DefaultText } from "./text";
import { useStateContext } from "../db/state";
import {
  dodajURed,
  sacekajSlanje,
  javiAkoNijePoslato,
} from "../db/redSlanja";
import { uBroj, uKomade } from "../db/kolicina";
import {
  opcijeRadnika,
  proveriRok,
  zaokruzi,
  DRUGA_SIROVINA,
  imeSirovine,
  greskeSirovineILota,
} from "../db/magacin";
import { boje, font, radijus, razmak } from "../constants/theme";

// "Popis magacina" for the Sirovina (Ulazni) magacin: a snapshot of what is
// in the warehouse, one item per LOT (sirovina, LOT, rok trajanja, količina
// in kg or pieces) and the worker who did it. On "Sačuvaj popis" it REPLACES
// the previous stock of raw materials. Closing without saving changes nothing.

let sledeciKljuc = 1;
const novaStavka = () => ({
  kljuc: sledeciKljuc++,
  sirovina: "",
  drugaNaziv: "",
  lot: "",
  rok: "",
  jedinica: "kg",
  kolicina: "0",
});

// "sirovina|lot" (lower case) to find the same LOT entered twice
const kljucLota = (s) =>
  `${imeSirovine(s).toLowerCase()}|${String(s.lot).trim().toLowerCase()}`;

// Errors of every item ({} = all good)
const greskeSvih = (stavke) =>
  stavke.map((s, i) => {
    const g = greskeSirovineILota(s);
    if (!g.lot && !g.sirovina && !g.drugaNaziv) {
      const ranije = stavke
        .slice(0, i)
        .some((x) => imeSirovine(x) && kljucLota(x) === kljucLota(s));
      if (ranije) g.lot = "Ova sirovina sa ovim LOT-om je već uneta";
    }
    if (!(uBroj(s.kolicina) > 0)) g.kolicina = "Unesite količinu veću od 0";
    return g;
  });

// Anything typed / chosen (closing then asks first)
const popunjeno = (s) =>
  !!(s.sirovina || s.drugaNaziv || s.lot || s.rok || uBroj(s.kolicina) > 0);

const PopisSirovinaModal = ({ visible, onZatvori }) => {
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

  const zatvori = () => {
    Keyboard.dismiss();
    setPitanjeOdustani(false);
    setStavke([novaStavka()]);
    setRadnik("");
    setPokusano(false);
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

  // Pieces are whole numbers: switching to "komad" drops the decimal
  const izaberiJedinicu = (kljuc, jedinica) =>
    setStavke((prev) =>
      prev.map((s) =>
        s.kljuc === kljuc
          ? {
              ...s,
              jedinica,
              kolicina: jedinica === "kom" ? uKomade(s.kolicina) : s.kolicina,
            }
          : s,
      ),
    );

  const dodaj = () => {
    Keyboard.dismiss();
    naDno.current = true; // scroll to the new item once it's shown
    setStavke((prev) => [...prev, novaStavka()]);
  };

  const ukloni = (kljuc) =>
    setStavke((prev) => prev.filter((s) => s.kljuc !== kljuc));

  const greske = pokusano ? greskeSvih(stavke) : stavke.map(() => ({}));
  const greskaRadnik = pokusano && !radnik ? "Molimo izaberite radnika" : "";

  const sacuvaj = async () => {
    Keyboard.dismiss();
    setPokusano(true);
    const sveGreske = greskeSvih(stavke);
    if (sveGreske.some((g) => Object.keys(g).length > 0) || !radnik) return;

    const izabrani = state.radnici.find((r) => r.id === radnik);
    const popis = {
      radnikId: radnik,
      radnikIme: izabrani?.ime ?? "",
      stavke: stavke.map((s) => {
        const jedinica = s.jedinica === "kom" ? "kom" : "kg";
        return {
          sirovinaId: s.sirovina === DRUGA_SIROVINA ? "" : s.sirovina,
          sirovinaIme: imeSirovine(s),
          drugaSirovina: s.sirovina === DRUGA_SIROVINA,
          lot: s.lot.trim(),
          rokTrajanja: proveriRok(s.rok), // "dd.mm.gggg."
          kolicina: zaokruzi(uBroj(s.kolicina), jedinica),
          jedinica,
        };
      }),
    };

    // Stored on the tablet first, then sent (waits max 10s; without internet
    // it is sent automatically later)
    setSlanje(true);
    const { slanje: obecanje } = await dodajURed("magacinSirovinaPopis", popis);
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
              naslov="Popis magacina sirovina"
              podnaslov="Staro stanje se briše tek kada pritisnete „Sačuvaj popis“."
              onZatvori={pokusajZatvaranja}
            />

            {stavke.map((s, i) => {
              const g = greske[i];
              return (
                <View key={s.kljuc} style={styles.stavka}>
                  <View style={styles.stavkaZaglavlje}>
                    <DefaultText style={styles.stavkaNaslov}>
                      Stavka {i + 1}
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

                  {/* Količina: unit (kg / komad) and − / + */}
                  <DefaultText style={stilModala.labela}>Količina</DefaultText>
                  <View style={styles.kolicinaRed}>
                    <IzborJedinice
                      jedinica={s.jedinica}
                      onChange={(j) => izaberiJedinicu(s.kljuc, j)}
                    />
                    <Brojac
                      vrednost={s.kolicina}
                      onChange={(t) => promeni(s.kljuc, { kolicina: t })}
                      decimale={s.jedinica === "kg"}
                      maxLength={s.jedinica === "kg" ? 9 : 6}
                      malo
                    />
                  </View>
                  {!!g.kolicina && (
                    <DefaultText style={stilModala.greska}>{g.kolicina}</DefaultText>
                  )}
                </View>
              );
            })}

            <Dugme
              naslov="+ Dodaj još jednu stavku"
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
              naslov="Sačuvaj popis"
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
        pitanje="Da li želite da odustanete od popisa? Stanje magacina ostaje nepromenjeno."
        onDa={zatvori}
        onNe={() => setPitanjeOdustani(false)}
      />
      <SlanjeModal visible={slanje} />
    </>
  );
};

export default PopisSirovinaModal;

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
  kolicinaRed: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: razmak.xl,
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
