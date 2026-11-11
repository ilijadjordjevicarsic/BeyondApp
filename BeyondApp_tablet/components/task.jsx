import { useState } from "react";
import { View, Pressable, ScrollView, StyleSheet, Alert } from "react-native";
import { ACTIONS } from "../db/state";
import { useStateContext } from "../db/state";
import { Colors } from "../constants/colors";
import { DefaultText } from "./text";
import FiksniModal from "./fiksniModal";

// props = ime, procesi, item, osoba, callback

const Task = (props) => {
  const [modalVisible, setModalVisible] = useState(false);
  const [odabrani, setOdabrani] = useState([]); // ids of the selected processes

  const { dispatch } = useStateContext();

  // Products without processes (e.g. "Ostalo") are their own single process
  const procesi =
    props.procesi && props.procesi.length > 0
      ? props.procesi
      : [
          {
            id: props.item.id,
            ime: props.ime,
            normativ: props.item.normativ ?? 0,
            mernaJedinica: props.item.mernaJedinica ?? "kom",
          },
        ];
  const imaProcese = props.procesi && props.procesi.length > 0;

  const zatvori = () => {
    setModalVisible(false);
    setOdabrani([]);
  };

  const toggle = (id) => {
    setOdabrani((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const zapocni = () => {
    // Keep the product's process order, not the click order
    const izabrani = imaProcese
      ? procesi.filter((p) => odabrani.includes(p.id))
      : procesi;
    if (izabrani.length === 0) {
      Alert.alert("Proces nije odabran", "Molimo odaberite bar jedan proces!");
      return;
    }
    dispatch({
      type: ACTIONS.TASK_START,
      radnikId: props.osoba.id,
      radnikIme: props.osoba.ime,
      sirovinaIme: props.ime,
      kgPoKomadu: props.item.kgPoKomadu,
      procesi: izabrani,
    });
    zatvori();
    props.callback();
  };

  return (
    <Pressable style={styles.task} onPress={() => setModalVisible(true)}>
      <DefaultText style={styles.taskText} numberOfLines={1}>
        {props.ime}
      </DefaultText>

      <FiksniModal visible={modalVisible} onRequestClose={zatvori}>
        <View style={styles.modal}>
            <View style={styles.naslovIExitBtnView}>
              <DefaultText style={styles.naslov}>{props.ime}</DefaultText>
              <Pressable style={styles.xBtnView} onPress={zatvori}>
                <DefaultText style={styles.xBtnText}>X</DefaultText>
              </Pressable>
            </View>

            {imaProcese ? (
              <>
                <DefaultText style={styles.uputstvo}>
                  Odaberite jedan ili više procesa:
                </DefaultText>
                <ScrollView
                  style={styles.procesiScroll}
                  contentContainerStyle={styles.procesiLista}
                >
                  {procesi.map((item) => {
                    const izabran = odabrani.includes(item.id);
                    return (
                      <Pressable
                        key={item.id}
                        style={[styles.proces, izabran && styles.procesIzabran]}
                        onPress={() => toggle(item.id)}
                      >
                        <DefaultText
                          style={[
                            styles.procesTxt,
                            izabran && { color: Colors.white },
                          ]}
                        >
                          {izabran ? "✓  " : ""}
                          {item.ime}
                        </DefaultText>
                      </Pressable>
                    );
                  })}
                </ScrollView>
              </>
            ) : (
              <DefaultText style={styles.uputstvo}>
                Pritisnite "Započni" da započnete.
              </DefaultText>
            )}

            <Pressable style={styles.startBtn} onPress={zapocni}>
              <DefaultText style={styles.startBtnTxt}>
                {odabrani.length > 1
                  ? `Započni (${odabrani.length} procesa)`
                  : "Započni"}
              </DefaultText>
            </Pressable>
        </View>
      </FiksniModal>
    </Pressable>
  );
};

export default Task;

const styles = StyleSheet.create({
  // One full-width row per product
  task: {
    height: 64,
    marginBottom: 10,
    width: "100%",
    justifyContent: "center",
    paddingHorizontal: 25,
    borderWidth: 2,
    borderColor: Colors.blue,
    borderRadius: 15,
    backgroundColor: Colors.lightBlue,
  },
  taskText: {
    fontSize: 22,
    textAlign: "left",
  },
  modal: {
    width: "80%",
    maxHeight: "90%",
    backgroundColor: Colors.lightGreen,
    borderWidth: 1,
    borderRadius: 30,
    padding: 25,
  },
  naslovIExitBtnView: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
    marginBottom: 15,
  },
  naslov: {
    fontSize: 26,
    fontWeight: "600",
    textAlign: "center",
    paddingHorizontal: 50,
  },
  xBtnView: {
    position: "absolute",
    right: 0,
    backgroundColor: Colors.darkRed,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  xBtnText: {
    color: "white",
    fontSize: 20,
    fontWeight: "bold",
  },
  uputstvo: {
    fontSize: 20,
    textAlign: "center",
    marginBottom: 15,
  },
  procesiScroll: {
    flexGrow: 0,
  },
  procesiLista: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
  },
  proces: {
    width: "45%",
    margin: 6,
    paddingVertical: 15,
    paddingHorizontal: 20,
    backgroundColor: Colors.white,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: "center",
  },
  procesIzabran: {
    backgroundColor: Colors.lightRed,
    borderColor: Colors.darkRed,
  },
  procesTxt: {
    fontSize: 18,
    textAlign: "center",
  },
  startBtn: {
    backgroundColor: Colors.darkBlue,
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 20,
    minWidth: "40%",
    alignSelf: "center",
    alignItems: "center",
    marginTop: 20,
  },
  startBtnTxt: {
    color: "white",
    fontSize: 20,
    fontWeight: "bold",
  },
});
