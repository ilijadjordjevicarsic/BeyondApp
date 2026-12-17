import { useMemo, useState } from "react";
import { View, FlatList, TextInput, Pressable, StyleSheet } from "react-native";
import Task from "./task";
import Iks from "./iks";
import { DefaultText } from "./text";
import { boje, font, radijus, razmak, visina } from "../constants/theme";

// Lowercase and strip Serbian diacritics so "cisc" finds "Čišćenje"
const normalizuj = (tekst) =>
  tekst
    .toLowerCase()
    .replace(/[čć]/g, "c")
    .replace(/š/g, "s")
    .replace(/ž/g, "z")
    .replace(/đ/g, "dj");

// Searchable one-column product list.
// Everything scrolls together: `zaglavlje` (whatever the screen puts above,
// e.g. paused tasks and tabs) and the search field are part of the list, so
// nothing stays fixed and takes room on a landscape tablet.
// props: items, osoba, callback, zaglavlje, dnoPadding
const TaskLista = ({ items, osoba, callback, zaglavlje, dnoPadding = 0 }) => {
  const [pretraga, setPretraga] = useState("");

  const sortirani = useMemo(
    () => [...items].sort((a, b) => a.ime.localeCompare(b.ime)),
    [items],
  );

  const prikazani = useMemo(() => {
    const p = normalizuj(pretraga.trim());
    if (!p) return sortirani;
    return sortirani.filter((item) => normalizuj(item.ime).includes(p));
  }, [sortirani, pretraga]);

  // An element (not a component), so the search field keeps focus while typing
  const zaglavljeListe = (
    <View>
      {zaglavlje}
      <View style={styles.pretragaView}>
        <TextInput
          style={styles.pretraga}
          value={pretraga}
          onChangeText={setPretraga}
          placeholder="Pretraga proizvoda..."
          placeholderTextColor={boje.tekstSporedni}
          autoCorrect={false}
        />
        {pretraga.length > 0 && (
          <Pressable style={styles.obrisiBtn} onPress={() => setPretraga("")}>
            <Iks velicina={16} boja={boje.navy} />
          </Pressable>
        )}
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <FlatList
        style={{ flex: 1 }}
        data={prikazani}
        keyExtractor={(item) => String(item.id)}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={zaglavljeListe}
        contentContainerStyle={{
          paddingTop: razmak.xl,
          paddingBottom: razmak.xl + dnoPadding,
        }}
        renderItem={({ item }) => (
          <Task
            ime={item.ime}
            procesi={item.procesi}
            item={item}
            osoba={osoba}
            callback={callback}
          />
        )}
        ListEmptyComponent={
          <DefaultText style={styles.nemaRezultata}>Nema rezultata</DefaultText>
        }
      />
    </View>
  );
};

export default TaskLista;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: "100%",
  },
  pretragaView: {
    justifyContent: "center",
    marginBottom: razmak.l,
  },
  pretraga: {
    height: visina.unos,
    backgroundColor: boje.povrsina,
    borderWidth: 1,
    borderColor: boje.ivicaJaka,
    borderRadius: radijus.m,
    paddingHorizontal: razmak.xl,
    paddingRight: 80,
    fontSize: font.veliki,
    color: boje.tekst,
  },
  obrisiBtn: {
    position: "absolute",
    right: razmak.s,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: boje.onemoguceno,
    alignItems: "center",
    justifyContent: "center",
  },
  nemaRezultata: {
    fontSize: font.podnaslov,
    textAlign: "center",
    marginTop: razmak.xxxl,
    color: boje.tekstSporedni,
  },
});
