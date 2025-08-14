import { View, Text } from "react-native";
import { StyleSheet } from "react-native";
import { Stack } from "expo-router";
import StateManager from "../db/state";
import { useFonts } from 'expo-font';
const RootLayout = () => {
  const [fontsLoaded] = useFonts({
    'Quicksand': require('../assets/fonts/Quicksand.ttf'),
  });
   if (!fontsLoaded) {
    return null;
  }
  return (
    <StateManager>
      <Stack>
        <Stack.Screen
          name="index"
          options={{
            headerTitle: "Trenutni Radnici",
            headerTitleAlign: "center",
            headerTitleStyle: {
              fontFamily: "Quicksand",
              fontSize: 20, 
            },
          }}
        ></Stack.Screen>
        <Stack.Screen
          name="odabirTaskova"
          options={{
            headerTitleAlign: "center",
          }}
        ></Stack.Screen>
        <Stack.Screen
          name="unosRadnika"
          options={{
            headerTitle: "Novi Radnik",
            headerTitleAlign: "center",
          }}
        ></Stack.Screen>
      </Stack>
    </StateManager>
  );
};

export default RootLayout;

const styles = StyleSheet.create({});
