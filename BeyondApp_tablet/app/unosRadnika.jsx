import {
  StyleSheet,
  View,
  Pressable,
  FlatList,
  TextInput,
  Keyboard,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import FiksniModal from "../components/fiksniModal";
import PotvrdaModal, {
  styles as potvrdaStyles,
} from "../components/potvrdaModal";
import Dugme, { RedDugmica } from "../components/dugme";
// import { fetchRadnici } from "../db/backend";
import radnici from "../db/radnici";
import { router } from "expo-router";
import { useStateContext } from "../db/state";
import { ACTIONS } from "../db/state";
import { useState, useEffect } from "react";
import { DefaultText } from "../components/text";
import useLocation, { procitajAdresuSigurno } from "../hooks/useLocation";
import { boje, font, radijus, razmak, senka, visina } from "../constants/theme";

const UnosRadnika = () => {
  const { state, dispatch } = useStateContext();
  const { latitude, longitude, errorMessage, getUserLocation } = useLocation();
  const insets = useSafeAreaInsets();

  async function unesi(id, komercijalista = false) {
    let osoba = radnici.find((doc) => doc.id == id);
    let bool = false;
    state.radnici.find((doc) => {
      if (doc.id == osoba.id) {
        bool = true;
        return doc;
      }
    });
    if (bool) return;
    let action = {
      type: ACTIONS.RV_START,
      id: id,
      komercijalista: osoba.komercijalista,
    };
    if (komercijalista) {
      action = {
        ...action,
        pocetna_lokacija: await procitajAdresuSigurno(getUserLocation),
      };
    }

    await dispatch(action);
  }

  const [modalVisible, setModalVisible] = useState(false);
  const [trenutnaOsoba, setTrenutnaOsoba] = useState({});
  const [password, setPassword] = useState();
  const [wrongPass, setWrongPass] = useState(false);
  const [numColumns, setNumColumns] = useState(3);

  const [pocetniIdRadnika, setPocetniIdRadnika] = useState("");

  const zatvoriModal = () => {
    Keyboard.dismiss();
    setModalVisible(false);
    setWrongPass(false);
    setPassword("");
  };

  useEffect(() => {
    if (state.trenutnaLokacija == "Nis") setPocetniIdRadnika("1");
    else if (state.trenutnaLokacija == "Beograd") setPocetniIdRadnika("2");
    else setPocetniIdRadnika("3");
  }, [, state.trenutnaLokacija]);

  const filteredRadnici = radnici
    .filter((item) => {
      if (pocetniIdRadnika == "3") {
        return item.komercijalista == true;
      }
      // Niš: production workers only (commercial workers log in via Teren);
      // iUNisu: listed in Niš although the id doesn't start with "1"
      return (
        (item.id.startsWith(pocetniIdRadnika) ||
          (pocetniIdRadnika == "1" && item.iUNisu == true)) &&
        item.flagI == true &&
        !item.komercijalista
      );
    })
    .filter((item) => {
      // Teren: commercial workers are ALWAYS listed (also while on shift), so
      // they can log back in. The list doesn't show who is on shift; that is
      // only shown to the person after logging in.
      if (pocetniIdRadnika == "3") return true;
      let b = state.radnici.find((radnik) => radnik.id == item.id);
      if (!b) return true;
    })
    // Alphabetical by name, Serbian order (C, Č, Ć, D, Dž, Đ, ... S, Š, Z, Ž)
    .sort((a, b) => a.ime.localeCompare(b.ime, "sr-Latn"));
  useEffect(() => {
    setNumColumns(filteredRadnici.length % 3 === 0 ? 3 : 2);
  }, [, filteredRadnici, modalVisible]);

  // Continue a shift that's already running (no new RV_START)
  const nastaviSmenu = () => {
    const naSmeni = state.radnici.find((r) => r.id == trenutnaOsoba.id);
    const izBaze = radnici.find((r) => r.id == trenutnaOsoba.id);
    dispatch({
      type: ACTIONS.ENTER_TASK,
      trenutniRadnik: {
        ...izBaze,
        ...naSmeni,
        pocetna_lokacija:
          naSmeni?.pocetna_lokacija ??
          (state.trenutniRadnik?.id == trenutnaOsoba.id
            ? state.trenutniRadnik.pocetna_lokacija
            : undefined),
      },
    });
    zatvoriModal();
    router.dismissAll();
    router.replace("/komercijalistaPage");
  };

  const prijava = () => {
    // Already on shift: log back in to the running shift (time keeps going)
    if (state.radnici.some((r) => r.id == trenutnaOsoba.id)) {
      if (password == trenutnaOsoba.password) nastaviSmenu();
      else setWrongPass(true);
      return;
    }
    // TODO: ODKOMENTARISTATI OVO ZA VERIFIKACIJU SIFRE
    if (password == trenutnaOsoba.password) {
      router.dismissAll();
      router.replace("/komercijalistaPage");
      unesi(trenutnaOsoba.id, true).then(() => {
        //TODO: Dodati da se ubaci lokacija kada se zapocne RV
      });
      zatvoriModal();
    }
    // TODO: I OVO
    else {
      setWrongPass(true);
    }
  };

  return (
    <View id="sveobuhvatniContainer" style={styles.container}>
      <FlatList
        id="sviRadnici"
        key={numColumns}
        data={filteredRadnici}
        keyExtractor={(item) => item.id.toString()}
        numColumns={numColumns} // number of items per row
        contentContainerStyle={[
          styles.list,
          {
            paddingLeft: razmak.xl + insets.left,
            paddingRight: razmak.xl + insets.right,
            paddingBottom: razmak.xl + insets.bottom,
          },
        ]}
        columnWrapperStyle={styles.kolona}
        ListEmptyComponent={
          <DefaultText style={styles.prazno}>
            Svi radnici su već na smeni.
          </DefaultText>
        }
        renderItem={({ item }) => (
          <Pressable
            id="pojedinacniRadnik"
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.radnik,
              item.pozadina ? { backgroundColor: item.pozadina } : null,
              pressed && styles.radnikPritisnut,
            ]}
            onPress={() => {
              setTrenutnaOsoba({
                ime: item.ime,
                id: item.id,
                password: item.password,
              });
              setModalVisible(!modalVisible);
            }}
          >
            <DefaultText id="imeRadnika" style={styles.radnikText}>
              {item.ime}
            </DefaultText>
          </Pressable>
        )}
      />

      {pocetniIdRadnika == "3" ? (
        // Commercial workers log in with a password
        <FiksniModal
          visible={modalVisible}
          onRequestClose={zatvoriModal}
          onBackdropPress={zatvoriModal}
        >
          <View style={potvrdaStyles.kutija}>
            <DefaultText style={potvrdaStyles.ime}>
              {trenutnaOsoba.ime}
            </DefaultText>
            <DefaultText style={styles.lozinkaLabel}>Unesite lozinku</DefaultText>
            <TextInput
              style={[styles.input, wrongPass && styles.inputGreska]}
              value={password}
              onChangeText={(text) => {
                setPassword(text);
                setWrongPass(false);
              }}
              onSubmitEditing={prijava}
              keyboardType="default"
              textContentType="password"
              secureTextEntry={true}
            />
            {wrongPass && (
              <DefaultText style={styles.wrongPasswordTxt}>
                Pogrešna lozinka!
              </DefaultText>
            )}
            <RedDugmica style={potvrdaStyles.dugmici}>
              <Dugme
                naslov="Uloguj se"
                varijanta="potvrdi"
                veliko
                onPress={prijava}
                style={potvrdaStyles.dugme}
              />
              <Dugme
                naslov="Odustani"
                varijanta="sekundarna"
                veliko
                onPress={zatvoriModal}
                style={potvrdaStyles.dugme}
              />
            </RedDugmica>
          </View>
        </FiksniModal>
      ) : (
        <PotvrdaModal
          visible={modalVisible}
          pitanje="Jeste li sigurni da želite da započnete radno vreme za:"
          ime={`${trenutnaOsoba.ime ?? ""}?`}
          onDa={() => {
            setModalVisible(false);
            unesi(trenutnaOsoba.id).then(() => router.back());
          }}
          onNe={() => setModalVisible(false)}
        />
      )}
    </View>
  );
};

export default UnosRadnika;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: boje.pozadina,
  },
  list: {
    paddingTop: razmak.xl,
    gap: razmak.l,
  },
  kolona: {
    gap: razmak.l,
  },
  radnik: {
    flex: 1,
    minHeight: 130,
    maxWidth: "50%",
    paddingHorizontal: razmak.xl,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: boje.povrsina,
    borderRadius: radijus.m,
    borderWidth: 1,
    borderColor: boje.ivica,
    ...senka,
  },
  radnikPritisnut: {
    backgroundColor: boje.plavaSvetla,
    borderColor: boje.plava,
  },
  radnikText: {
    fontSize: font.podnaslov + 2,
    fontWeight: "600",
    textAlign: "center",
    color: boje.navy,
  },
  prazno: {
    fontSize: font.podnaslov,
    color: boje.tekstSporedni,
    textAlign: "center",
    marginTop: razmak.xxxl,
  },
  lozinkaLabel: {
    fontSize: font.telo,
    color: boje.tekstSporedni,
    marginTop: razmak.xl,
  },
  input: {
    marginTop: razmak.s,
    width: 440,
    height: visina.unos,
    paddingVertical: 0,
    paddingHorizontal: razmak.l,
    backgroundColor: boje.povrsina,
    borderWidth: 1,
    borderColor: boje.ivicaJaka,
    borderRadius: radijus.m,
    textAlign: "center",
    textAlignVertical: "center",
    fontSize: font.veliki + 2,
    color: boje.tekst,
  },
  inputGreska: {
    borderColor: boje.crvena,
  },
  wrongPasswordTxt: {
    color: boje.crvena,
    fontSize: font.veliki,
    fontWeight: "700",
    marginTop: razmak.m,
  },
});
