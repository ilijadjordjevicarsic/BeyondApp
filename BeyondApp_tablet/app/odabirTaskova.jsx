import { StyleSheet, View, Text, Pressable, ScrollView } from "react-native";
import { Colors } from "../constants/colors";
import { useState } from "react";
import { useStateContext } from "../db/state";
import { useEffect } from "react";
import { useNavigation } from "expo-router";
import tasks from "../db/tasks";
import ZapocetTask from "../components/zapocetTask";
import TaskLista from "../components/taskLista";
import { DefaultText } from "../components/text";

// Tabs in order; the index matches the position in `dugmici`
const TABOVI = [
  { kljuc: "proizvodnja", naziv: "Proizvodnja" },
  { kljuc: "prerada", naziv: "Prerada" },
  { kljuc: "pakovanje", naziv: "Pakovanje" },
  { kljuc: "ostalo", naziv: "Ostalo" },
];

const OdabirTaskova = () => {
  const { state, dispatch } = useStateContext();

  const hasPendingTask = state.trenutniTaskovi.some(
    (item) => item.radnikId === state.trenutniRadnik.id
  );
  const initialDugmici = hasPendingTask
    ? [false, false, false, false, true]
    : [false, true, false, false, false];

  const [dugmici, setDugmici] = useState(initialDugmici);

  const navigation = useNavigation();

  const [pendingTasks, setPendingTasks] = useState(false);

  const noviTask = () => {
    setPendingTasks(true);
    setDugmici([false, false, false, false, true]);
  };

  const gotovTask = () => {
    setPendingTasks(false);
    setDugmici([false, true, false, false, false]);
  };

  useEffect(() => {
    // Function to check for pending tasks
    const checkPendingTasks = () => {
      const hasPending = state.trenutniTaskovi.some(
        (item) => item.radnikId === state.trenutniRadnik.id
      );
      setPendingTasks(hasPending);
    };

    // Run immediately on mount and whenever tasks change
    checkPendingTasks();
  }, [state.trenutniTaskovi, state.trenutniRadnik.id]);

  useEffect(() => {
    navigation.setOptions({ headerTitle: `${state.trenutniRadnik.ime}` });
  }, [navigation]);

  const aktivniTab = TABOVI[dugmici.indexOf(true)]; // undefined while a task is running

  return (
    <View style={{ flex: 1 }}>
      {state.trenutnaLokacija == "Nis" ? (
        <View style={styles.container}>
          <View id="dugmici" style={styles.btnView}>
            {!pendingTasks &&
              TABOVI.map((tab, i) => (
                <Pressable
                  key={tab.kljuc}
                  onPress={() => {
                    setDugmici(TABOVI.map((_, j) => j === i).concat(false));
                  }}
                  style={[styles.btn, dugmici[i] && styles.btnSelected]}
                >
                  <DefaultText style={styles.btnText}>{tab.naziv}</DefaultText>
                </Pressable>
              ))}
          </View>

          {pendingTasks ? (
            <ScrollView
              id="selekcija"
              style={[styles.taskView, { width: "90%" }]}
              contentContainerStyle={styles.taskViewList}
            >
              {state.trenutniTaskovi.map((item) => {
                if (item.radnikId == state.trenutniRadnik.id)
                  return (
                    <ZapocetTask
                      trenutniTask={item}
                      key={item.grupaId ?? item.taskId}
                      callback={gotovTask}
                    ></ZapocetTask>
                  );
              })}
            </ScrollView>
          ) : (
            <TaskLista
              // key resets the search when switching tabs
              key={aktivniTab?.kljuc ?? "nema"}
              items={(aktivniTab && tasks[aktivniTab.kljuc]) || []}
              osoba={state.trenutniRadnik}
              callback={noviTask}
            />
          )}
        </View>
      ) : (
        <View style={styles.komercijalistaView}>
          <Pressable style={styles.komercijalistaBtn} onPress={() => {}}>
            <DefaultText style={styles.komercijalistaTxt}>Transport</DefaultText>
          </Pressable>
          <Pressable style={styles.komercijalistaBtn} onPress={() => {}}>
            <DefaultText style={styles.komercijalistaTxt}>
              Komercijalne aktivnosti
            </DefaultText>
          </Pressable>
        </View>
      )}
    </View>
  );
};

export default OdabirTaskova;

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.white,
    flex: 1,
    padding: 20,
    alignItems: "center",
    justifyContent: "flex-end",
  },
  text: {
    fontSize: 25,
    fontWeight: "bold",
  },
  btnView: {
    flexDirection: "row",
    // backgroundColor: "black",
    alignSelf: "center",
    marginBottom: 10,
  },
  btn: {
    backgroundColor: "lightgray",
    alignItems: "center",
    width: "18%",
    padding: 10,
    fontSize: 5,
    borderWidth: 0.5,
    borderColor: Colors.darkRed,
    borderRadius: 15,
    marginHorizontal: 2,
  },
  btnText: {
    fontSize: 20,
    fontWeight: "1000",
    color: Colors.darkBlue,
  },
  btnSelected: {
    backgroundColor: Colors.blue,
  },
  taskView: {
    flex: 1,
    padding: 15,
    paddingTop: 0,
    width: "70%",
  },
  taskViewList: {
    alignContent: "center",
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "column",
  },
  startedTasksView: {},
  startedTasksTxt: {},
  startedTasksIme: {},
  komercijalistaView: {
    flex: 1,
    // flexDirection: "row",
    width: "100%",
    backgroundColor: Colors.lightRed,
    justifyContent: "space-evenly",
    alignItems: "center",
  },
  komercijalistaBtn: {
    padding: 20,
    // margin: 25,
    paddingHorizontal: 30,
    backgroundColor: Colors.white,
    borderColor: Colors.darkRed,
    borderRadius: 20,
  },
  komercijalistaTxt: {
    fontSize: 23,
    fontWeight: "600",
    color: Colors.darkRed,
  },
});
