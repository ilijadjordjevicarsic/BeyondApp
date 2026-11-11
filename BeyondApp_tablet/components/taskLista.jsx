import { useMemo, useState } from "react";
import { View, FlatList, TextInput, Pressable, StyleSheet } from "react-native";
import Task from "./task";
import { DefaultText } from "./text";
import { Colors } from "../constants/colors";

// Lowercase and strip Serbian diacritics so "cisc" finds "Čišćenje"
const normalizuj = (tekst) =>
  tekst
    .toLowerCase()
    .replace(/[čć]/g, "c")
    .replace(/š/g, "s")
    .replace(/ž/g, "z")
    .replace(/đ/g, "dj");

// Searchable one-column product list.
// props: items, osoba, callback
const TaskLista = ({ items, osoba, callback }) => {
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

  return (
    <View style={styles.container}>
      <View style={styles.pretragaView}>
        <TextInput
          style={styles.pretraga}
          value={pretraga}
          onChangeText={setPretraga}
          placeholder="Pretraga..."
          placeholderTextColor="grey"
          autoCorrect={false}
        />
        {pretraga.length > 0 && (
          <Pressable style={styles.obrisiBtn} onPress={() => setPretraga("")}>
            <DefaultText style={styles.obrisiTxt}>X</DefaultText>
          </Pressable>
        )}
      </View>

      <FlatList
        style={{ flex: 1 }}
        data={prikazani}
        keyExtractor={(item) => String(item.id)}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: 20 }}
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
    paddingHorizontal: 10,
  },
  pretragaView: {
    justifyContent: "center",
    marginBottom: 12,
  },
  pretraga: {
    height: 55,
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: Colors.darkBlue,
    borderRadius: 15,
    paddingHorizontal: 20,
    paddingRight: 60,
    fontSize: 20,
    color: "black",
  },
  obrisiBtn: {
    position: "absolute",
    right: 10,
    backgroundColor: Colors.darkRed,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  obrisiTxt: {
    color: "white",
    fontSize: 18,
    fontWeight: "bold",
  },
  nemaRezultata: {
    fontSize: 20,
    textAlign: "center",
    marginTop: 40,
    color: "grey",
  },
});
