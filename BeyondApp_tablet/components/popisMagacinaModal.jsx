import { useRef, useState } from "react";
import { View, ScrollView, Keyboard, StyleSheet } from "react-native";
import FiksniModal from "./fiksniModal";
import ZaglavljeModala, { stilModala } from "./zaglavljeModala";
import PadajuciMeni from "./padajuciMeni";
import PotvrdaModal from "./potvrdaModal";
import SlanjeModal from "./slanjeModal";
import Brojac, { VISINA_MALO } from "./brojac";
import Dugme from "./dugme";
import Iks from "./iks";
import { DefaultText } from "./text";
import { ACTIONS, useStateContext } from "../db/state";
import {
  dodajURed,
  sacekajSlanje,
  javiAkoNijePoslato,
} from "../db/redSlanja";
import { uBroj } from "../db/kolicina";
import {
  proizvodiIzlaznog,
  nadjiProizvod,
  jedinicaProizvoda,
  stavkaIzProizvoda,
} from "../db/magacin";
import { boje, font, razmak } from "../constants/theme";

// "Novi popis magacina": the workers pick each product and type how much of
// it is in the warehouse. On "Sačuvaj popis" this list REPLACES the whole
// Izlazni magacin. Closing without saving changes nothing.

const SVE_OPCIJE = proizvodiIzlaznog.map((p) => ({
  label: p.ime,
  value: String(p.id),
}));

let sledeciKljuc = 1;
const noviRed = () => ({ kljuc: sledeciKljuc++, proizvodId: "", kolicina: "0" });

// Errors of one row: { proizvod, kolicina } ("" = all good)
const greskeReda = (r) => ({
  proizvod: r.proizvodId ? "" : "Molimo izaberite proizvod",
  kolicina: uBroj(r.kolicina) > 0 ? "" : "Unesite količinu veću od 0",
});
const imaGreske = (r) => {
  const g = greskeReda(r);
  return !!(g.proizvod || g.kolicina);
};

const PopisMagacinaModal = ({ visible, onZatvori }) => {
  const { dispatch } = useStateContext();
  const [redovi, setRedovi] = useState(() => [noviRed()]);
  const [pokusano, setPokusano] = useState(false);
  const [pitanjeOdustani, setPitanjeOdustani] = useState(false);
  const [slanje, setSlanje] = useState(false);
  const skrol = useRef(null);
  const naDno = useRef(false);

  const zatvori = () => {
    Keyboard.dismiss();
    setPitanjeOdustani(false);
    setRedovi([noviRed()]);
    setPokusano(false);
    onZatvori();
  };

  // ✕ / back button: ask first if something was already entered
  const pokusajZatvaranja = () => {
    if (redovi.some((r) => r.proizvodId || uBroj(r.kolicina) > 0))
      setPitanjeOdustani(true);
    else zatvori();
  };

  const promeni = (kljuc, polja) =>
    setRedovi((prev) =>
      prev.map((r) => (r.kljuc === kljuc ? { ...r, ...polja } : r)),
    );

  // Choosing another product of a different unit: pieces have no decimals
  const izaberiProizvod = (kljuc, id) =>
    setRedovi((prev) =>
      prev.map((r) => {
        if (r.kljuc !== kljuc) return r;
        const p = id ? nadjiProizvod(id) : null;
        const kolicina =
          p && jedinicaProizvoda(p) === "kom"
            ? String(Math.floor(uBroj(r.kolicina)))
            : r.kolicina;
        return { ...r, proizvodId: id ?? "", kolicina };
      }),
    );

  const dodaj = () => {
    Keyboard.dismiss();
    naDno.current = true; // scroll to the new row once it's shown
    setRedovi((prev) => [...prev, noviRed()]);
  };

  const ukloni = (kljuc) =>
    setRedovi((prev) => prev.filter((r) => r.kljuc !== kljuc));

  const sacuvaj = async () => {
    Keyboard.dismiss();
    setPokusano(true);
    if (redovi.some(imaGreske)) return;

    const popis = {
      stavke: redovi.map((r) => {
        const s = stavkaIzProizvoda(nadjiProizvod(r.proizvodId), uBroj(r.kolicina));
        return {
          proizvodId: s.id,
          ime: s.ime,
          jedinica: s.jedinica,
          kgPoKomadu: s.kgPoKomadu,
          kolicina: s.kolicina,
        };
      }),
    };

    // Stored on the tablet first, the tablet's stock is replaced right away,
    // then it is sent (waits max 10s; without internet it's sent later)
    setSlanje(true);
    const { slanje: obecanje } = await dodajURed("magacinPopis", popis);
    dispatch({ type: ACTIONS.MAGACIN_POPIS, popis });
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
              naslov="Novi popis magacina"
              podnaslov="Staro stanje se briše tek kada pritisnete „Sačuvaj popis“."
              onZatvori={pokusajZatvaranja}
            />

            <View style={styles.naslovi}>
              <DefaultText style={[styles.kolonaNaslov, styles.kolonaProizvod]}>
                Proizvod
              </DefaultText>
              <DefaultText style={[styles.kolonaNaslov, styles.kolonaKolicina]}>
                Količina
              </DefaultText>
            </View>

            {redovi.map((r, i) => {
              // A product can be counted only once: hide the ones chosen in
              // the other rows
              const zauzeti = redovi
                .filter((x) => x.kljuc !== r.kljuc && x.proizvodId)
                .map((x) => x.proizvodId);
              const opcije = SVE_OPCIJE.filter((o) => !zauzeti.includes(o.value));
              const p = r.proizvodId ? nadjiProizvod(r.proizvodId) : null;
              const jedinica = p ? jedinicaProizvoda(p) : "kom";
              const g = pokusano ? greskeReda(r) : { proizvod: "", kolicina: "" };
              return (
                <View key={r.kljuc} style={styles.red}>
                  <DefaultText style={styles.broj}>{i + 1}.</DefaultText>
                  <View style={styles.kolonaProizvod}>
                    <PadajuciMeni
                      placeholder="Izaberite proizvod..."
                      options={opcije}
                      selectedValue={r.proizvodId}
                      onValueChange={(v) => izaberiProizvod(r.kljuc, v)}
                      isSearchable
                      error={g.proizvod}
                      dropdownContainerStyle={styles.padajuci}
                    />
                  </View>
                  <View style={styles.kolonaKolicina}>
                    <View style={styles.kolicinaRed}>
                      <Brojac
                        vrednost={r.kolicina}
                        onChange={(t) => promeni(r.kljuc, { kolicina: t })}
                        decimale={jedinica === "kg"}
                        maxLength={jedinica === "kg" ? 9 : 6}
                        malo
                      />
                      <DefaultText style={styles.jedinica}>{jedinica}</DefaultText>
                    </View>
                    {!!g.kolicina && (
                      <DefaultText style={stilModala.greska}>{g.kolicina}</DefaultText>
                    )}
                  </View>
                  {redovi.length > 1 ? (
                    <Dugme
                      ikona={(boja) => <Iks velicina={18} boja={boja} />}
                      varijanta="opasno"
                      blago
                      onPress={() => ukloni(r.kljuc)}
                      style={styles.ukloni}
                    />
                  ) : (
                    <View style={styles.ukloniMesto} />
                  )}
                </View>
              );
            })}

            <Dugme
              naslov="+ Dodaj još jedan proizvod"
              varijanta="primarna"
              blago
              onPress={dodaj}
              style={styles.dodaj}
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

export default PopisMagacinaModal;

const SIRINA_UKLONI = 58;

const styles = StyleSheet.create({
  naslovi: {
    flexDirection: "row",
    paddingLeft: 44,
    paddingRight: SIRINA_UKLONI + razmak.m,
    marginBottom: razmak.s,
    gap: razmak.m,
  },
  kolonaNaslov: {
    fontSize: font.telo,
    fontWeight: "600",
    color: boje.tekstSporedni,
  },
  red: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: razmak.m,
    paddingVertical: razmak.m,
    borderTopWidth: 1,
    borderTopColor: boje.ivica,
  },
  broj: {
    width: 32,
    lineHeight: VISINA_MALO,
    fontSize: font.veliki,
    fontWeight: "700",
    color: boje.tekstSporedni,
    textAlign: "right",
  },
  kolonaProizvod: {
    flex: 1,
  },
  kolonaKolicina: {
    width: 330,
  },
  padajuci: {
    marginBottom: 0,
  },
  kolicinaRed: {
    flexDirection: "row",
    alignItems: "center",
    gap: razmak.m,
  },
  jedinica: {
    width: 44,
    fontSize: font.veliki,
    fontWeight: "600",
    color: boje.tekstSporedni,
  },
  ukloni: {
    width: SIRINA_UKLONI,
    minHeight: VISINA_MALO,
    paddingHorizontal: 0,
  },
  ukloniMesto: {
    width: SIRINA_UKLONI,
  },
  dodaj: {
    alignSelf: "flex-start",
    marginTop: razmak.m,
  },
});
