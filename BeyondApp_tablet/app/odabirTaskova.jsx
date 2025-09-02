<<<<<<< HEAD:app/odabirTaskova.jsx
import { StyleSheet, View, Text, Pressable, ScrollView } from "react-native";
import { Colors } from "../constants/colors";
import { useState } from "react";
import { useStateContext } from "../db/state";
import { useEffect } from "react";
import { useNavigation } from "expo-router";
import Task from "../components/task";
import tasks from "../db/tasks";
import ZapocetTask from "../components/zapocetTask";

const OdabirTaskova = () => {
  const { state, dispatch } = useStateContext();

  const [dugmici, setDugmici] = useState([true, false, false, false]);

  const navigation = useNavigation();

  const [pendingTasks, setPendingTasks] = useState(false);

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
    <View style={styles.container}>
      <View id="dugmici" style={styles.btnView}>
        <Pressable
          onPress={() => {
            setDugmici([true, false, false, false, false]);
            // setProizvodnja(true);
            // setPrerada(false);
            // setPakovanje(false);
            // setOstalo(false);
          }}
          style={[styles.btn, dugmici[0] && styles.btnSelected]}
        >
          <Text style={styles.btnText}>Proizvodnja</Text>
        </Pressable>
        <Pressable
          onPress={() => {
            setDugmici([false, true, false, false, false]);
            // setProizvodnja(false);
            // setPrerada(true);
            // setPakovanje(false);
            // setOstalo(false);
          }}
          style={[styles.btn, dugmici[1] && styles.btnSelected]}
        >
          <Text style={styles.btnText}>Prerada</Text>
        </Pressable>
        <Pressable
          onPress={() => {
            setDugmici([false, false, true, false, false]);
            // setProizvodnja(false);
            // setPrerada(false);
            // setPakovanje(true);
            // setOstalo(false);
          }}
          style={[styles.btn, dugmici[2] && styles.btnSelected]}
        >
          <Text style={styles.btnText}>Pakovanje</Text>
        </Pressable>
        <Pressable
          onPress={() => {
            setDugmici([false, false, false, true, false]);
          }}
          style={[styles.btn, dugmici[3] && styles.btnSelected]}
        >
          <Text style={styles.btnText}>Ostalo</Text>
        </Pressable>
        {pendingTasks && (
          <Pressable
            onPress={() => {
              setDugmici([false, false, false, false, true]);
            }}
            style={[
              styles.btn,
              { backgroundColor: Colors.darkRed },
              dugmici[4] && styles.btnSelected,
            ]}
          >
            <Text style={[styles.btnText, { color: "white" }]}>Započeto</Text>
          </Pressable>
        )}
      </View>

      <ScrollView
        id="selekcija"
        style={styles.taskView}
        contentContainerStyle={[
          styles.taskViewList,
          dugmici[4] && { flexDirection: "column" },
        ]}
      >
        {dugmici[1] &&
          tasks.prerada.map((item) => {
            return (
              <Task
                ime={item.ime}
                source={item.source}
                procesi={item.procesi}
                item={item}
                osoba={state.trenutniRadnik}
                key={item.id}
                callback={setPendingTasks}
              ></Task>
            );
          })}
        {dugmici[4] &&
          // state.trenutniTaskovi.map((task) => {
          //   let item = 0;
          //   // TODO promeniti ovde vrednosti ID za task da bi fittovalo u vrednosti za sve procese, tipa 1000, 1001,... je proizvodnja; 2000, 20001 je prerada...
          //   if (task.taskId > 1000 && task.taskId < 2000) {
          //     item = tasks.proizvodnja.map((j) => {
          //       return j.procesi.find((i) => {
          //         return i.id == task.taskId;
          //       });
          //     });
          //   } else if (task.taskId > 2000 && task.taskId < 3000) {
          //     item = tasks.prerada.map((j) => {
          //       return j.procesi.find((i) => {
          //         return i.id == task.taskId;
          //       });
          //     });
          //   }
          //   if (item.radnikId == state.trenutniRadnik.id)
          //     return (
          //       <Task
          //         ime={item.ime}
          //         source={item.source}
          //         procesi={item.procesi}
          //         item={item}
          //         osoba={state.trenutniRadnik}
          //         key={item.taskId}
          //         started={true}
          //         taskId={item.taskId}
          //         callback={setPendingTasks}
          //       ></Task>
          //     );
          // }
          // )
          state.trenutniTaskovi.map((item) => {
            // console.log(item);
            // console.log(item.radnikId + " " + state.trenutniRadnik.id);
            if (item.radnikId == state.trenutniRadnik.id) {
              switch (Math.floor(item.taskId / 1000)) {
                case 1: {
                  tasks.proizvodnja.map((task) => {
                    if (task.id === item.taskId / 10)
                      return (
                        <zapocetTask></zapocetTask>
                        // <Task
                        //   ime={task.ime}
                        //   source={task.source}
                        //   procesi={task.procesi}
                        //   zapocetProces={item}
                        //   item={task}
                        //   osoba={state.trenutniRadnik}
                        //   key={task.id}
                        //   callback={setPendingTasks}
                        // ></Task>
                      );
                  });
                }
                case 2: {
                  // let task = tasks.prerada.find(
                  //   (task) =>
                  //     String(item.taskId).substring(0, 3) == String(task.id)
                  // );
                  // let proces = task.procesi.find(
                  //   (proces) => proces.id == item.taskId
                  // );
                  // console.log(proces);

                  return (
                    <ZapocetTask
                      trenutniTask={item}
                      key={item.taskId}
                    ></ZapocetTask>
                  );
                }
                case 3: {
                }
              }
            }
          })}
      </ScrollView>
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
    backgroundColor: "black",
    alignSelf: "center",
  },
  btn: {
    backgroundColor: "lightgray",
    alignItems: "center",
    width: "15%",
    padding: 10,
    fontSize: 5,
  },
  btnText: {
    fontSize: 20,
    fontWeight: "normal",
    color: Colors.darkBlue,
  },
  btnSelected: {
    backgroundColor: Colors.blue,
  },
  taskView: {
    flex: 1,
    padding: 15,
    width: "70%",
  },
  taskViewList: {
    alignContent: "center",
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
  },
  startedTasksView: {},
  startedTasksTxt: {},
  startedTasksIme: {},
  // task: {
  //   flex: 1,
  //   flexDirection: "row",
  //   flexDirection: "column-reverse",
  //   alignItems: "center",
  //   minWidth: 200,
  //   minHeight: 200,
  //   padding: 15,
  //   margin: 15,
  //   borderWidth: 2,
  //   borderColor: Colors.blue,
  //   borderRadius: 30,
  //   backgroundColor: Colors.lightBlue,
  // },
  // taskPhoto: {
  //   resizeMode: "center",
  //   // borderWidth: 3,
  // },
  // taskText: {
  //   fontSize: 23,
  //   paddingTop: 10,
  // },
});
=======
import { StyleSheet, View, Pressable, ScrollView } from "react-native";
import { Colors } from "../constants/colors";
import { useState } from "react";
import { useStateContext } from "../db/state";
import { useEffect } from "react";
import { useNavigation } from "expo-router";
import Task from "../components/task";
import tasks from "../db/tasks";
import { DefaultText } from "../components/text";

const OdabirTaskova = () => {
  const { state, dispatch } = useStateContext();

  const [dugmici, setDugmici] = useState([true, false, false, false]);

  const navigation = useNavigation();

  const [pendingTasks, setPendingTasks] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      const hasPending = state.trenutniTaskovi.find(
        (item) => item.radnikId === state.trenutniRadnik.id
      );
      setPendingTasks(!!hasPending);
    }, 10000);

    return () => clearInterval(interval);
  }, [, state.trenutniTaskovi]);

  useEffect(() => {
    navigation.setOptions({ headerTitle: `${state.trenutniRadnik.ime}` });
  }, [navigation]);

  return (
    <View style={styles.container}>
      <View id="dugmici" style={styles.btnView}>
        <Pressable
          onPress={() => {
            setDugmici([true, false, false, false, false]);
            // setProizvodnja(true);
            // setPrerada(false);
            // setPakovanje(false);
            // setOstalo(false);
          }}
          style={[styles.btn, dugmici[0] && styles.btnSelected]}
        >
          <DefaultText style={styles.btnText}>Proizvodnja</DefaultText>
        </Pressable>
        <Pressable
          onPress={() => {
            setDugmici([false, true, false, false, false]);
            // setProizvodnja(false);
            // setPrerada(true);
            // setPakovanje(false);
            // setOstalo(false);
          }}
          style={[styles.btn, dugmici[1] && styles.btnSelected]}
        >
          <DefaultText style={styles.btnText}>Prerada</DefaultText>
        </Pressable>
        <Pressable
          onPress={() => {
            setDugmici([false, false, true, false, false]);
            // setProizvodnja(false);
            // setPrerada(false);
            // setPakovanje(true);
            // setOstalo(false);
          }}
          style={[styles.btn, dugmici[2] && styles.btnSelected]}
        >
          <DefaultText style={styles.btnText}>Pakovanje</DefaultText>
        </Pressable>
        <Pressable
          onPress={() => {
            setDugmici([false, false, false, true, false]);
          }}
          style={[styles.btn, dugmici[3] && styles.btnSelected]}
        >
          <DefaultText style={styles.btnText}>Ostalo</DefaultText>
        </Pressable>
        {pendingTasks && (
          <Pressable
            onPress={() => {
              setDugmici([false, false, false, false, true]);
            }}
            style={[
              styles.btn,
              { backgroundColor: Colors.darkRed },
              dugmici[4] && styles.btnSelected,
            ]}
          >
            <Text style={[styles.btnText, { color: "white" }]}>Započeto</Text>
          </Pressable>
        )}
      </View>

      <ScrollView
        id="selekcija"
        style={styles.taskView}
        contentContainerStyle={styles.taskViewList}
      >
        {dugmici[1] &&
          tasks.prerada.map((item) => {
            return (
           <Task
                ime={item.ime}
                source={item.source}
                procesi={item.procesi}
                item={item}
                osoba={state.trenutniRadnik}
                key={item.id}
                callback={setPendingTasks}
              ></Task>
            );
          })}
        {dugmici[4] &&
          // state.trenutniTaskovi.map((task) => {
          //   let item = 0;
          //   // TODO promeniti ovde vrednosti ID za task da bi fittovalo u vrednosti za sve procese, tipa 1000, 1001,... je proizvodnja; 2000, 20001 je prerada...
          //   if (task.taskId > 1000 && task.taskId < 2000) {
          //     item = tasks.proizvodnja.map((j) => {
          //       return j.procesi.find((i) => {
          //         return i.id == task.taskId;
          //       });
          //     });
          //   } else if (task.taskId > 2000 && task.taskId < 3000) {
          //     item = tasks.prerada.map((j) => {
          //       return j.procesi.find((i) => {
          //         return i.id == task.taskId;
          //       });
          //     });
          //   }
          //   if (item.radnikId == state.trenutniRadnik.id)
          //     return (
          //       <Task
          //         ime={item.ime}
          //         source={item.source}
          //         procesi={item.procesi}
          //         item={item}
          //         osoba={state.trenutniRadnik}
          //         key={item.taskId}
          //         started={true}
          //         taskId={item.taskId}
          //         callback={setPendingTasks}
          //       ></Task>
          //     );
          // }
          // )
          state.trenutniTaskovi.map((item) => {
            if (item.radnikId == state.trenutniRadnik.id) {
            }
          })}
      </ScrollView>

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
    backgroundColor: "black",
    alignSelf: "center",
  },
  btn: {
    backgroundColor: "lightgray",
    alignItems: "center",
    width: "15%",
    padding: 10,
    fontSize: 5,
  },
  btnText: {
    fontSize: 20,
    fontWeight: "normal",
    color: Colors.darkBlue,
  },
  btnSelected: {
    backgroundColor: Colors.blue,
  },
  taskView: {
    flex: 1,
    padding: 15,
    width: "70%",
  },
  taskViewList: {
    alignContent: "center",
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
  },
  startedTasksView: {},
  startedTasksTxt: {},
  startedTasksIme: {},
  // task: {
  //   flex: 1,
  //   flexDirection: "row",
  //   flexDirection: "column-reverse",
  //   alignItems: "center",
  //   minWidth: 200,
  //   minHeight: 200,
  //   padding: 15,
  //   margin: 15,
  //   borderWidth: 2,
  //   borderColor: Colors.blue,
  //   borderRadius: 30,
  //   backgroundColor: Colors.lightBlue,
  // },
  // taskPhoto: {
  //   resizeMode: "center",
  //   // borderWidth: 3,
  // },
  // taskText: {
  //   fontSize: 23,
  //   paddingTop: 10,
  // },
});
>>>>>>> f9ba4c2e9790ea41ed223036bf6d393964f592fa:BeyondApp_tablet/app/odabirTaskova.jsx
