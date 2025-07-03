import { useState } from "react";
import {
  View,
  Text,
  Pressable,
  Modal,
  ScrollView,
  Image,
  StyleSheet,
} from "react-native";
import { Colors } from "../constants/colors";

const Task = (props) => {
  const [modalVisible, setModalVisible] = useState(false);
  const [btnPressed, setBtnPressed] = useState(0);

  return (
    <Pressable
      style={styles.task}
      onPress={() => {
        setModalVisible(!modalVisible);
      }}
    >
      <Text style={styles.taskText}>{props.ime}</Text>
      <Image
        source={props.source}
        // source={require(item.source)}
        style={styles.taskPhoto}
        height={150}
        blurRadius={2}
      />
      <Modal visible={modalVisible} transparent={true} animationType="slide">
        <ScrollView
          style={styles.modal}
          contentContainerStyle={{ alignItems: "center" }}
        >
          <Text style={styles.naslov}> {props.ime} </Text>
          <View style={styles.procesiView}>
            <Text>Procesi:</Text>
            <View
              style={{
                flex: 1,
                flexDirection: "column",
                marginLeft: 25,
                alignItems: "center",
              }}
            >
              {props.procesi.map((item) => {
                return (
                  <Pressable
                    style={[
                      styles.btnNotSelected,
                      btnPressed == item.id && styles.btnSelected,
                    ]}
                    onPress={() => {
                      setBtnPressed(item.id);
                    }}
                    key={item.id}
                  >
                    <Text>{item.ime}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </ScrollView>
      </Modal>
    </Pressable>
  );
};

export default Task;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 10,
    marginVertical: 15,
    maxHeight: 40,
    backgroundColor: Colors.blue,
  },
  task: {
    flex: 1,
    flexDirection: "row",
    flexDirection: "column-reverse",
    alignItems: "center",
    minWidth: 200,
    minHeight: 200,
    padding: 15,
    margin: 15,
    borderWidth: 2,
    borderColor: Colors.blue,
    borderRadius: 30,
    backgroundColor: Colors.lightBlue,
  },
  taskPhoto: {
    resizeMode: "center",
    // borderWidth: 3,
  },
  taskText: {
    fontSize: 23,
    paddingTop: 10,
  },
  modal: {
    flex: 1,
    backgroundColor: Colors.lightGreen,
    width: "80%",
    alignSelf: "center",
    borderWidth: 1,
    borderRadius: 30,
    padding: 30,
  },
  naslov: {
    fontSize: 23,
  },
  procesiView: {
    flex: 1,
    flexDirection: "row",
    padding: 20,
    // justifyContent: "flex-end",
  },
  btnSelected: {
    flex: 1,
    width: "40%",
    padding: 15,
    marginBottom: 10,
    backgroundColor: Colors.lightRed,
    borderRadius: 30,
    borderWidth: 1,
  },
  btnNotSelected: {
    flex: 1,
    width: "40%",
    padding: 15,
    marginBottom: 10,
    backgroundColor: Colors.white,
    borderRadius: 30,
    borderWidth: 1,
  },
});
