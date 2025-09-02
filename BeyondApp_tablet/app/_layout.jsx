
import { StyleSheet } from "react-native";
import { Stack } from "expo-router";
import StateManager from "../db/state";
import { useFonts } from 'expo-font';
import { fonts} from "../constants/fonts";
const RootLayout = () => {
  const [fontsLoaded] = useFonts({
    'Quicksand': require('../assets/fonts/Quicksand.ttf'),
    
    'Quicksand-bold': require('../assets/fonts/Quicksand_Bold.otf')
     });
   if (!fontsLoaded) {
    return null;
  }
  return (
    <StateManager>
      <Stack screenOptions={{headerTitleStyle:{
        fontFamily:fonts.defaultFont
      }}}>
        <Stack.Screen
          name="index"
          options={{
            headerTitle: "Trenutni Radnici",
            headerTitleAlign: "center"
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
