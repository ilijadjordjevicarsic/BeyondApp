import { useState } from "react";
import {
  View,
  ScrollView,
  Pressable,
  TextInput,
  Keyboard,
  StyleSheet,
} from "react-native";
import FiksniModal from "./fiksniModal";
import ZaglavljeModala, { stilModala } from "./zaglavljeModala";
import Dugme from "./dugme";
import { DefaultText } from "./text";
import { ACTIONS, useStateContext } from "../db/state";
import {
  listaPaketa,
  slobodniPrimaoci,
  paketZaPrimaoca,
  sadrzajPaketa,
  ukupnoKomada,
  radniciNaPaketu,
  noviPaketId,
} from "../db/paketi";
import { boje, font, radijus, razmak } from "../constants/theme";

// One recipient row (radio button, name, details)
const Red = ({ izabran, zapocet, naslov, opis, onPress }) => (
  <Pressable
    accessibilityRole="radio"
    accessibilityState={{ checked: izabran }}
    onPress={onPress}
    style={({ pressed }) => [
      styles.red,
      zapocet && styles.redZapocet,
      pressed && !izabran && styles.redPritisnut,
      izabran && styles.redIzabran,
    ]}
  >
    <View style={[styles.radio, izabran && styles.radioIzabran]}>
      {izabran && <View style={styles.radioTacka} />}
    </View>
    <View style={styles.redTekst}>
      <View style={styles.redNaslovRed}>
        <DefaultText style={styles.redNaslov}>{naslov}</DefaultText>
        {zapocet && (
          <View style={styles.oznaka}>
            <DefaultText style={styles.oznakaTxt}>ZAPOČET</DefaultText>
          </View>
        )}
      </View>
      {!!opis && <DefaultText style={styles.redOpis}>{opis}</DefaultText>}
    </View>
  </Pressable>
);

// "Pakovanje paketa" (Ostalo): the worker picks who the package is for.
// Packages already started (by anyone) are first, in green, marked
// "ZAPOČET": picking one joins it. Others start a new package. At the end
// "Drugi primalac" lets them type a recipient that isn't on the list.
// props: visible, osoba (the worker), onZatvori, onZapoceto
const IzborPaketaModal = ({ visible, osoba, onZatvori, onZapoceto }) => {
  const { state, dispatch } = useStateContext();
  // { tip: "paket", id } | { tip: "primalac", id, ime } | { tip: "drugi" }
  const [izbor, setIzbor] = useState(null);
  const [drugi, setDrugi] = useState("");
  const [greska, setGreska] = useState("");

  const zapoceti = listaPaketa(state.paketi);
  const slobodni = slobodniPrimaoci(state.paketi);

  const zatvori = () => {
    Keyboard.dismiss();
    setIzbor(null);
    setDrugi("");
    setGreska("");
    onZatvori();
  };

  const izaberi = (novi) => {
    setIzbor(novi);
    setGreska("");
  };

  const zapocni = () => {
    Keyboard.dismiss();
    if (!izbor) {
      setGreska("Molimo izaberite primaoca");
      return;
    }
    if (izbor.tip === "drugi" && !drugi.trim()) {
      setGreska("Molimo unesite primaoca");
      return;
    }
    // Which package: a started one, or a new one for this recipient (a typed
    // name that matches a started package joins it)
    let paket = null;
    if (izbor.tip === "paket") paket = state.paketi[izbor.id];
    else {
      const ime = izbor.tip === "drugi" ? drugi.trim() : izbor.ime;
      paket = paketZaPrimaoca(state.paketi, ime) ?? {
        id: noviPaketId(),
        primalac: ime,
        primalacId: izbor.tip === "drugi" ? "" : izbor.id,
        drugiPrimalac: izbor.tip === "drugi",
      };
    }
    if (!paket) return;

    // Already packing it (paused): just continue that task
    const moj = state.trenutniTaskovi.find(
      (t) => t.paketId === paket.id && t.radnikId == osoba.id,
    );
    if (moj)
      dispatch({
        type: ACTIONS.TASK_NASTAVI,
        grupaId: moj.grupaId,
        radnikId: osoba.id,
      });
    else
      dispatch({
        type: ACTIONS.PAKET_ZAPOCNI,
        paket,
        radnik: { id: osoba.id, ime: osoba.ime },
      });
    zatvori();
    onZapoceto?.();
  };

  return (
    <FiksniModal visible={visible} onRequestClose={zatvori}>
      <View style={stilModala.kutija}>
        <ScrollView
          contentContainerStyle={stilModala.sadrzaj}
          keyboardShouldPersistTaps="handled"
          bounces={false}
        >
          <ZaglavljeModala
            naslov="Pakovanje paketa"
            podnaslov="Kome ide paket?"
            onZatvori={zatvori}
          />

          {zapoceti.length > 0 && (
            <DefaultText style={styles.sekcija}>Započeti paketi</DefaultText>
          )}
          {zapoceti.map((p) => {
            const komada = ukupnoKomada(sadrzajPaketa(p));
            const radnici = radniciNaPaketu(state.trenutniTaskovi, p.id);
            const opis = [
              `Započet u ${String(p.pocetak).slice(0, 5)}`,
              `${komada} kom`,
              radnici.length ? `Pakuju: ${radnici.join(", ")}` : null,
            ]
              .filter(Boolean)
              .join("  ·  ");
            return (
              <Red
                key={p.id}
                zapocet
                izabran={izbor?.tip === "paket" && izbor.id === p.id}
                naslov={p.primalac}
                opis={opis}
                onPress={() => izaberi({ tip: "paket", id: p.id })}
              />
            );
          })}

          <DefaultText style={styles.sekcija}>
            {zapoceti.length > 0 ? "Novi paket" : "Primaoci"}
          </DefaultText>
          {slobodni.map((p) => (
            <Red
              key={p.id}
              izabran={izbor?.tip === "primalac" && izbor.id === p.id}
              naslov={p.ime}
              onPress={() => izaberi({ tip: "primalac", id: p.id, ime: p.ime })}
            />
          ))}
          <Red
            izabran={izbor?.tip === "drugi"}
            naslov="Drugi primalac"
            onPress={() => izaberi({ tip: "drugi" })}
          />
          {izbor?.tip === "drugi" && (
            <TextInput
              style={[
                stilModala.unos,
                styles.drugi,
                greska === "Molimo unesite primaoca" && stilModala.unosGreska,
              ]}
              value={drugi}
              onChangeText={(t) => {
                setDrugi(t);
                setGreska("");
              }}
              placeholder="Unesite primaoca"
              placeholderTextColor={boje.tekstSporedni}
            />
          )}

          {!!greska && (
            <DefaultText style={[stilModala.greska, styles.centar]}>
              {greska}
            </DefaultText>
          )}

          <Dugme
            naslov="Započni pakovanje"
            varijanta="potvrdi"
            veliko
            onPress={zapocni}
            style={stilModala.glavnoDugme}
          />
        </ScrollView>
      </View>
    </FiksniModal>
  );
};

export default IzborPaketaModal;

const styles = StyleSheet.create({
  sekcija: {
    fontSize: font.telo,
    fontWeight: "700",
    color: boje.tekstSporedni,
    marginTop: razmak.s,
    marginBottom: razmak.s,
  },
  red: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 62,
    paddingVertical: razmak.s,
    paddingHorizontal: razmak.l,
    marginBottom: razmak.s,
    backgroundColor: boje.povrsina,
    borderWidth: 1,
    borderColor: boje.ivica,
    borderRadius: radijus.m,
  },
  redZapocet: {
    backgroundColor: boje.zelenaSvetla,
    borderColor: boje.zelenaIvica,
  },
  redPritisnut: {
    backgroundColor: boje.plavaSvetla,
  },
  redIzabran: {
    borderColor: boje.primarna,
    borderWidth: 2,
  },
  radio: {
    width: 26,
    height: 26,
    borderRadius: radijus.pill,
    borderWidth: 2,
    borderColor: boje.ivicaJaka,
    alignItems: "center",
    justifyContent: "center",
    marginRight: razmak.l,
  },
  radioIzabran: {
    borderColor: boje.primarna,
  },
  radioTacka: {
    width: 12,
    height: 12,
    borderRadius: radijus.pill,
    backgroundColor: boje.primarna,
  },
  redTekst: {
    flex: 1,
  },
  redNaslovRed: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: razmak.m,
  },
  redNaslov: {
    fontSize: font.veliki,
    fontWeight: "600",
    color: boje.navy,
  },
  oznaka: {
    backgroundColor: boje.zelena,
    borderRadius: radijus.s,
    paddingHorizontal: razmak.s,
    paddingVertical: 2,
  },
  oznakaTxt: {
    fontSize: font.mali,
    fontWeight: "700",
    color: boje.naZelenoj,
    letterSpacing: 1,
  },
  redOpis: {
    fontSize: font.telo - 2,
    color: boje.zelenaTekst,
    marginTop: 2,
  },
  drugi: {
    marginBottom: razmak.s,
  },
  centar: {
    textAlign: "center",
  },
});
