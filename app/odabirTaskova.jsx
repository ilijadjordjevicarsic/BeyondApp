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

  useEffect(() => {
    navigation.setOptions({ headerTitle: `${state.trenutniRadnik.ime}` });
  }, [navigation]);

  return (
    <View style={styles.container}>
      <View id="pokrenutiTaskovi" style={styles.pokrenutiTaskovi}>
        {/* {state.trenutniTaskovi.map((task) => {
          return task;
        })} */}
      </View>
      <View id="dugmici" style={styles.btnView}>
        <Pressable
          onPress={() => {
            setDugmici([true, false, false, false]);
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
            setDugmici([false, true, false, false]);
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
            setDugmici([false, false, true, false]);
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
            setDugmici([false, false, false, true]);
          }}
          style={[styles.btn, dugmici[3] && styles.btnSelected]}
        >
          <DefaultText style={styles.btnText}>Ostalo</DefaultText>
        </Pressable>
      </View>

      <ScrollView
        id="selekcija"
        style={styles.taskView}
        contentContainerStyle={styles.taskViewList}
      >
        {dugmici[1] &&
          tasks.prerada.map((item) => {
            // console.log(item);
            return (
              // <Pressable style={styles.task} key={item.id}>
              //   <DefaultText style={styles.taskText}>{item.ime}</DefaultText>
              //   <Image
              //     source={item.source}
              //     // source={require(item.source)}
              //     style={styles.taskPhoto}
              //     height={150}
              //     blurRadius={2}
              //   />
              // </Pressable>
              <Task
                ime={item.ime}
                source={item.source}
                procesi={item.procesi}
                item={item}
                osoba={state.trenutniRadnik}
                key={item.id}
              ></Task>
            );
          })}
      </ScrollView>
      {dugmici[0] && <DefaultText>DrugoDugme</DefaultText>}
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
