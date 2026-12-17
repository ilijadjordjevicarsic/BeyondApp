import { useRef, useState } from "react";
import { View, ScrollView, Keyboard, StyleSheet } from "react-native";
import FiksniModal from "./fiksniModal";
import ZaglavljeModala, { stilModala } from "./zaglavljeModala";
import PadajuciMeni from "./padajuciMeni";
import Brojac, { VISINA_MALO } from "./brojac";
import Dugme, { RedDugmica } from "./dugme";
import Iks from "./iks";
import SadrzajPaketa from "./sadrzajPaketa";
import FinalnoZavrsiPaket from "./finalnoZavrsiPaket";
import { DefaultText } from "./text";
import { ACTIONS, useStateContext } from "../db/state";
import { uBroj } from "../db/kolicina";
import { proizvodiIzlaznog, opcijeRadnika } from "../db/magacin";
import { boje, font, razmak } from "../constants/theme";

// "Ubaci u paket": products and pieces put into a package.
//  - from a worker's own package task: radnik is that worker
//  - from the "Paketi" button: "Ko ubacuje" asks who: one of the workers who
//    have a started process for THIS package (running or paused); it is
//    counted in that worker's task
// "Dodaj" adds and closes; "Finalno završi paket" adds what is entered and
// then (after asking) ends the package for everyone.
// props: paketId, radnik ({ id, ime } or nothing), visible, onZatvori

const OPCIJE_PROIZVODA = proizvodiIzlaznog.map((p) => ({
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
const popunjen = (r) => !!r.proizvodId || uBroj(r.kolicina) > 0;

const UbaciUPaketModal = ({ paketId, radnik, visible, onZatvori }) => {
  const { state, dispatch } = useStateContext();
  const [redovi, setRedovi] = useState(() => [noviRed()]);
  const [koUbacuje, setKoUbacuje] = useState(""); // worker id
  const [pokusano, setPokusano] = useState(false);
  const [finalno, setFinalno] = useState(false);
  const skrol = useRef(null);
  const naDno = useRef(false);

  const paket = state.paketi?.[paketId];
  // Only the workers packing this package (a task for it)
  const radnici = opcijeRadnika(
    state.trenutniTaskovi
      .filter((t) => t.paketId === paketId)
      .map((t) => ({ id: t.radnikId, ime: t.radnikIme })),
  );

  const resetuj = () => {
    setRedovi([noviRed()]);
    setKoUbacuje("");
    setPokusano(false);
  };

  const zatvori = () => {
    Keyboard.dismiss();
    resetuj();
    setFinalno(false);
    onZatvori();
  };

  const promeni = (kljuc, polja) =>
    setRedovi((prev) =>
      prev.map((r) => (r.kljuc === kljuc ? { ...r, ...polja } : r)),
    );

  const dodajRed = () => {
    Keyboard.dismiss();
    naDno.current = true;
    setRedovi((prev) => [...prev, noviRed()]);
  };

  const ukloni = (kljuc) =>
    setRedovi((prev) => prev.filter((r) => r.kljuc !== kljuc));

  // Who it is counted for (one worker)
  const izabraniRadnici = () => {
    if (radnik) return [{ id: radnik.id, ime: radnik.ime }];
    const r = radnici.find((x) => x.value === koUbacuje);
    return r ? [{ id: r.value, ime: r.label }] : [];
  };

  // Puts the entered rows into the package. obavezno: at least one row is
  // required (Dodaj); for Finalno empty rows are fine (nothing to add).
  // Returns true when it's ok to go on.
  const ubaci = (obavezno) => {
    Keyboard.dismiss();
    const zaUnos = obavezno ? redovi : redovi.filter(popunjen);
    if (zaUnos.length === 0) return true;
    setPokusano(true);
    if (zaUnos.some(imaGreske)) return false;
    const ko = izabraniRadnici();
    if (ko.length === 0) return false;
    dispatch({
      type: ACTIONS.PAKET_UBACI,
      paketId,
      radnici: ko,
      stavke: zaUnos.map((r) => ({
        proizvodId: r.proizvodId,
        ime: OPCIJE_PROIZVODA.find((o) => o.value === r.proizvodId)?.label ?? "",
        kolicina: Math.floor(uBroj(r.kolicina)),
      })),
    });
    resetuj();
    return true;
  };

  const dodaj = () => {
    if (ubaci(true)) zatvori();
  };

  const finalnoZavrsi = () => {
    if (ubaci(false)) setFinalno(true);
  };

  const greskaKo =
    !radnik && pokusano && !koUbacuje ? "Molimo izaberite radnika" : "";

  if (!paket) return null; // finished meanwhile

  return (
    <>
      <FiksniModal visible={visible} onRequestClose={zatvori}>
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
              naslov="Ubaci u paket"
              podnaslov={`Paket za: ${paket.primalac}`}
              onZatvori={zatvori}
            />

            {radnik ? (
              <DefaultText style={styles.ko}>
                Ubacuje: <DefaultText style={styles.koIme}>{radnik.ime}</DefaultText>
              </DefaultText>
            ) : (
              <PadajuciMeni
                label="Ko ubacuje"
                placeholder={
                  radnici.length
                    ? "Izaberite radnika..."
                    : "Niko nije započeo ovaj paket"
                }
                options={radnici}
                selectedValue={koUbacuje}
                onValueChange={(v) => setKoUbacuje(v ?? "")}
                error={greskaKo}
              />
            )}

            <View style={styles.naslovi}>
              <DefaultText style={[styles.kolonaNaslov, styles.kolonaProizvod]}>
                Proizvod
              </DefaultText>
              <DefaultText style={[styles.kolonaNaslov, styles.kolonaKolicina]}>
                Komada
              </DefaultText>
            </View>
            {redovi.map((r) => {
              const g = pokusano ? greskeReda(r) : { proizvod: "", kolicina: "" };
              return (
                <View key={r.kljuc} style={styles.red}>
                  <View style={styles.kolonaProizvod}>
                    <PadajuciMeni
                      placeholder="Izaberite proizvod..."
                      options={OPCIJE_PROIZVODA}
                      selectedValue={r.proizvodId}
                      onValueChange={(v) => promeni(r.kljuc, { proizvodId: v ?? "" })}
                      isSearchable
                      error={g.proizvod}
                      dropdownContainerStyle={styles.padajuci}
                    />
                  </View>
                  <View style={styles.kolonaKolicina}>
                    <Brojac
                      vrednost={r.kolicina}
                      onChange={(t) => promeni(r.kljuc, { kolicina: t })}
                      malo
                    />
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
              onPress={dodajRed}
              style={styles.dodajRed}
            />

            <DefaultText style={styles.sekcija}>Trenutno u paketu</DefaultText>
            <SadrzajPaketa paket={paket} />

            <RedDugmica style={styles.dugmici}>
              <Dugme
                naslov="Dodaj"
                varijanta="potvrdi"
                veliko
                onPress={dodaj}
                style={styles.dugme}
              />
              <Dugme
                naslov="Finalno završi paket"
                varijanta="primarna"
                veliko
                onPress={finalnoZavrsi}
                style={styles.dugme}
              />
            </RedDugmica>
          </ScrollView>
        </View>
      </FiksniModal>

      <FinalnoZavrsiPaket
        paketId={paketId}
        visible={finalno}
        onNe={() => setFinalno(false)}
        onZavrseno={zatvori}
      />
    </>
  );
};

export default UbaciUPaketModal;

const SIRINA_UKLONI = 58;

const styles = StyleSheet.create({
  ko: {
    fontSize: font.veliki,
    color: boje.tekstSporedni,
    marginBottom: razmak.l,
  },
  koIme: {
    fontWeight: "700",
    color: boje.navy,
  },
  naslovi: {
    flexDirection: "row",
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
    paddingVertical: razmak.s,
  },
  kolonaProizvod: {
    flex: 1,
  },
  kolonaKolicina: {
    width: 260,
  },
  padajuci: {
    marginBottom: 0,
  },
  ukloni: {
    width: SIRINA_UKLONI,
    minHeight: VISINA_MALO,
    paddingHorizontal: 0,
  },
  ukloniMesto: {
    width: SIRINA_UKLONI,
  },
  dodajRed: {
    alignSelf: "flex-start",
    marginTop: razmak.s,
  },
  sekcija: {
    fontSize: font.telo,
    fontWeight: "700",
    color: boje.tekstSporedni,
    marginTop: razmak.xl,
    marginBottom: razmak.s,
  },
  dugmici: {
    marginTop: razmak.xl,
  },
  dugme: {
    flex: 1,
  },
});
