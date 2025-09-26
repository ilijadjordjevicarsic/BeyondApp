import { StyleSheet, View, Text, Pressable, ScrollView } from "react-native";
import { Colors } from "../constants/colors";
import { useState } from "react";
import { useStateContext } from "../db/state";
import { useEffect } from "react";
import { useNavigation } from "expo-router";
import Task from "../components/task";
import tasks from "../db/tasks";
import ZapocetTask from "../components/zapocetTask";
import { DefaultText } from "../components/text";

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

  return (
    <View style={{ flex: 1 }}>
      {(state.trenutnaLokacija == "Nis" && (
        <View style={styles.container}>
          <View id="dugmici" style={styles.btnView}>
            {!pendingTasks && (
              <Pressable
                onPress={() => {
                  setDugmici([true, false, false, false, false]);
                }}
                style={[styles.btn, dugmici[0] && styles.btnSelected]}
              >
                <DefaultText style={styles.btnText}>Proizvodnja</DefaultText>
              </Pressable>
            )}
            {!pendingTasks && (
              <Pressable
                onPress={() => {
                  setDugmici([false, true, false, false, false]);
                }}
                style={[styles.btn, dugmici[1] && styles.btnSelected]}
              >
                <DefaultText style={styles.btnText}>Prerada</DefaultText>
              </Pressable>
            )}
            {!pendingTasks && (
              <Pressable
                onPress={() => {
                  setDugmici([false, false, true, false, false]);
                }}
                style={[styles.btn, dugmici[2] && styles.btnSelected]}
              >
                <DefaultText style={styles.btnText}>Pakovanje</DefaultText>
              </Pressable>
            )}
            {!pendingTasks && (
              <Pressable
                onPress={() => {
                  setDugmici([false, false, false, true, false]);
                }}
                style={[styles.btn, dugmici[3] && styles.btnSelected]}
              >
                <DefaultText style={styles.btnText}>Ostalo</DefaultText>
              </Pressable>
            )}
          </View>

          <ScrollView
            id="selekcija"
            style={[styles.taskView, pendingTasks && { width: "90%" }]}
            contentContainerStyle={[
              styles.taskViewList,
              pendingTasks && { flexDirection: "column" },
            ]}
          >
            {(dugmici[0] &&
              tasks.proizvodnja
                .sort((a, b) => {
                  return a.ime.localeCompare(b.ime);
                })
                .map((item) => {
                  return (
                    <Task
                      ime={item.ime}
                      source={item.source}
                      procesi={item.procesi}
                      item={item}
                      osoba={state.trenutniRadnik}
                      key={item.id}
                      callback={noviTask}
                    ></Task>
                  );
                })) ||
              (dugmici[1] &&
                tasks.prerada
                  .sort((a, b) => {
                    return a.ime.localeCompare(b.ime);
                  })
                  .map((item) => {
                    return (
                      <Task
                        ime={item.ime}
                        source={item.source}
                        procesi={item.procesi}
                        item={item}
                        osoba={state.trenutniRadnik}
                        key={item.id}
                        callback={noviTask}
                      ></Task>
                    );
                  })) ||
              (dugmici[2] &&
                tasks.pakovanje
                  .sort((a, b) => {
                    return a.ime.localeCompare(b.ime);
                  })
                  .map((item) => {
                    return (
                      <Task
                        ime={item.ime}
                        source={item.source}
                        procesi={item.procesi}
                        item={item}
                        osoba={state.trenutniRadnik}
                        key={item.id}
                        callback={noviTask}
                      ></Task>
                    );
                  })) ||
              (dugmici[3] &&
                tasks.ostalo
                  .sort((a, b) => {
                    return a.ime.localeCompare(b.ime);
                  })
                  .map((item) => {
                    return (
                      <Task
                        ime={item.ime}
                        source={item.source}
                        item={item}
                        osoba={state.trenutniRadnik}
                        key={item.id}
                        callback={noviTask}
                      ></Task>
                    );
                  })) ||
              (pendingTasks &&
                state.trenutniTaskovi.map((item) => {
                  if (item.radnikId == state.trenutniRadnik.id) {
                    switch (Math.floor(item.taskId / 1000)) {
                      case 1: {
                        tasks.proizvodnja.map((task) => {
                          if (task.id === item.taskId / 10)
                            return (
                              <ZapocetTask
                                trenutniTask={item}
                                key={item.taskId}
                                callback={gotovTask}
                              ></ZapocetTask>
                            ); //TODO: ASAI
                        });
                      }
                      case 2: {
                        return (
                          <ZapocetTask
                            trenutniTask={item}
                            key={item.taskId}
                            callback={gotovTask}
                          ></ZapocetTask>
                        );
                      }
                      case 3: {
                        return (
                          <ZapocetTask
                            trenutniTask={item}
                            key={item.taskId}
                            callback={gotovTask}
                          ></ZapocetTask>
                        );
                      }
                    }
                  }
                }))}
          </ScrollView>
        </View>
      )) ||
        (
          state.trenutnaLokacija == "Nis" && (
            <View style={styles.container}>
              <View id="dugmici" style={styles.btnView}>
                {!pendingTasks && (
                  <Pressable
                    onPress={() => {
                      setDugmici([true, false, false, false, false]);
                    }}
                    style={[styles.btn, dugmici[0] && styles.btnSelected]}
                  >
                    <DefaultText style={styles.btnText}>
                      Proizvodnja
                    </DefaultText>
                  </Pressable>
                )}
                {!pendingTasks && (
                  <Pressable
                    onPress={() => {
                      setDugmici([false, true, false, false, false]);
                    }}
                    style={[styles.btn, dugmici[1] && styles.btnSelected]}
                  >
                    <DefaultText style={styles.btnText}>Prerada</DefaultText>
                  </Pressable>
                )}
                {!pendingTasks && (
                  <Pressable
                    onPress={() => {
                      setDugmici([false, false, true, false, false]);
                    }}
                    style={[styles.btn, dugmici[2] && styles.btnSelected]}
                  >
                    <DefaultText style={styles.btnText}>Pakovanje</DefaultText>
                  </Pressable>
                )}
                {!pendingTasks && (
                  <Pressable
                    onPress={() => {
                      setDugmici([false, false, false, true, false]);
                    }}
                    style={[styles.btn, dugmici[3] && styles.btnSelected]}
                  >
                    <DefaultText style={styles.btnText}>Ostalo</DefaultText>
                  </Pressable>
                )}
              </View>

              <ScrollView
                id="selekcija"
                style={[styles.taskView, pendingTasks && { width: "90%" }]}
                contentContainerStyle={[
                  styles.taskViewList,
                  pendingTasks && { flexDirection: "column" },
                ]}
              >
                {(dugmici[0] &&
                  tasks.proizvodnja
                    .sort((a, b) => {
                      return a.ime.localeCompare(b.ime);
                    })
                    .map((item) => {
                      return (
                        <Task
                          ime={item.ime}
                          source={item.source}
                          procesi={item.procesi}
                          item={item}
                          osoba={state.trenutniRadnik}
                          key={item.id}
                          callback={noviTask}
                        ></Task>
                      );
                    })) ||
                  (dugmici[1] &&
                    tasks.prerada
                      .sort((a, b) => {
                        return a.ime.localeCompare(b.ime);
                      })
                      .map((item) => {
                        return (
                          <Task
                            ime={item.ime}
                            source={item.source}
                            procesi={item.procesi}
                            item={item}
                            osoba={state.trenutniRadnik}
                            key={item.id}
                            callback={noviTask}
                          ></Task>
                        );
                      })) ||
                  (dugmici[2] &&
                    tasks.pakovanje
                      .sort((a, b) => {
                        return a.ime.localeCompare(b.ime);
                      })
                      .map((item) => {
                        return (
                          <Task
                            ime={item.ime}
                            source={item.source}
                            procesi={item.procesi}
                            item={item}
                            osoba={state.trenutniRadnik}
                            key={item.id}
                            callback={noviTask}
                          ></Task>
                        );
                      })) ||
                  (dugmici[3] &&
                    tasks.ostalo
                      .sort((a, b) => {
                        return a.ime.localeCompare(b.ime);
                      })
                      .map((item) => {
                        return (
                          <Task
                            ime={item.ime}
                            source={item.source}
                            item={item}
                            osoba={state.trenutniRadnik}
                            key={item.id}
                            callback={noviTask}
                          ></Task>
                        );
                      })) ||
                  (pendingTasks &&
                    state.trenutniTaskovi.map((item) => {
                      if (item.radnikId == state.trenutniRadnik.id) {
                        switch (Math.floor(item.taskId / 1000)) {
                          case 1: {
                            tasks.proizvodnja.map((task) => {
                              if (task.id === item.taskId / 10)
                                return (
                                  <ZapocetTask
                                    trenutniTask={item}
                                    key={item.taskId}
                                    callback={gotovTask}
                                  ></ZapocetTask>
                                ); //TODO: ASAI
                            });
                          }
                          case 2: {
                            return (
                              <ZapocetTask
                                trenutniTask={item}
                                key={item.taskId}
                                callback={gotovTask}
                              ></ZapocetTask>
                            );
                          }
                          case 3: {
                            return (
                              <ZapocetTask
                                trenutniTask={item}
                                key={item.taskId}
                                callback={gotovTask}
                              ></ZapocetTask>
                            );
                          }
                        }
                      }
                    }))}
              </ScrollView>
            </View>
          )
        )(
          <View style={styles.komercijalistaView}>
            <Pressable style={styles.komercijalistaBtn} onPress={() => {}}>
              <DefaultText style={styles.komercijalistaTxt}>
                Transport
              </DefaultText>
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
    flexDirection: "row",
    flexWrap: "wrap",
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
