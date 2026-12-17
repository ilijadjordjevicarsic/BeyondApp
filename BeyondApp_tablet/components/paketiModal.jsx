import { useState } from "react";
import { View, ScrollView, StyleSheet } from "react-native";
import FiksniModal from "./fiksniModal";
import ZaglavljeModala, { stilModala } from "./zaglavljeModala";
import SadrzajPaketa from "./sadrzajPaketa";
import UbaciUPaketModal from "./ubaciUPaketModal";
import FinalnoZavrsiPaket from "./finalnoZavrsiPaket";
import Dugme, { RedDugmica } from "./dugme";
import { DefaultText } from "./text";
import { useStateContext } from "../db/state";
import { listaPaketa, radniciNaPaketu } from "../db/paketi";
import { boje, font, radijus, razmak } from "../constants/theme";

// "Paketi" (yellow button in the header): every started package, what is in
// it and who is packing it. Anyone can put something in ("Ubaci u paket",
// asks who) or finish it ("Finalno završi paket").
// props: visible, onZatvori
const PaketiModal = ({ visible, onZatvori }) => {
  const { state } = useStateContext();
  const [ubaci, setUbaci] = useState(null); // paketId
  const [zavrsi, setZavrsi] = useState(null); // paketId
  const paketi = listaPaketa(state.paketi);

  return (
    <>
      <FiksniModal visible={visible} onRequestClose={onZatvori}>
        <View style={stilModala.kutija}>
          <ScrollView contentContainerStyle={stilModala.sadrzaj} bounces={false}>
            <ZaglavljeModala naslov="Paketi" onZatvori={onZatvori} />

            {paketi.length === 0 && (
              <DefaultText style={styles.prazno}>
                Nema započetih paketa
              </DefaultText>
            )}

            {paketi.map((p) => {
              const radnici = radniciNaPaketu(state.trenutniTaskovi, p.id);
              return (
                <View key={p.id} style={styles.paket}>
                  <DefaultText style={styles.primalac}>{p.primalac}</DefaultText>
                  <DefaultText style={styles.detalji}>
                    Započet u {String(p.pocetak).slice(0, 5)}
                    {radnici.length ? `  ·  Pakuju: ${radnici.join(", ")}` : ""}
                  </DefaultText>
                  <SadrzajPaketa paket={p} style={styles.sadrzaj} />
                  <RedDugmica>
                    <Dugme
                      naslov="Ubaci u paket"
                      varijanta="potvrdi"
                      onPress={() => setUbaci(p.id)}
                      style={styles.dugme}
                    />
                    <Dugme
                      naslov="Finalno završi paket"
                      varijanta="primarna"
                      blago
                      onPress={() => setZavrsi(p.id)}
                      style={styles.dugme}
                    />
                  </RedDugmica>
                </View>
              );
            })}
          </ScrollView>
        </View>
      </FiksniModal>

      {ubaci && (
        <UbaciUPaketModal
          key={ubaci}
          paketId={ubaci}
          visible={true}
          onZatvori={() => setUbaci(null)}
        />
      )}
      <FinalnoZavrsiPaket
        paketId={zavrsi}
        visible={zavrsi !== null}
        onNe={() => setZavrsi(null)}
        onZavrseno={() => setZavrsi(null)}
      />
    </>
  );
};

export default PaketiModal;

const styles = StyleSheet.create({
  prazno: {
    fontSize: font.veliki,
    color: boje.tekstSporedni,
    textAlign: "center",
    paddingVertical: razmak.xl,
  },
  paket: {
    backgroundColor: boje.pauzaSvetla,
    borderWidth: 1,
    borderColor: boje.pauzaIvica,
    borderRadius: radijus.m,
    padding: razmak.xl,
    marginBottom: razmak.l,
  },
  primalac: {
    fontSize: font.podnaslov,
    fontWeight: "700",
    color: boje.navy,
  },
  detalji: {
    fontSize: font.telo,
    color: boje.tekstSporedni,
    marginTop: razmak.xs,
  },
  sadrzaj: {
    marginTop: razmak.m,
    marginBottom: razmak.l,
  },
  dugme: {
    flex: 1,
  },
});
