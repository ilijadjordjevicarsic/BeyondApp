import { Stack } from "expo-router";
import StateManager from "../db/state";
import { useFonts } from "expo-font";
import { fonts } from "../constants/fonts";
import { Colors } from "../constants/colors";
const RootLayout = () => {
  const [fontsLoaded] = useFonts({
    "Quicksand-Light": require("../assets/fonts/Quicksand-Light.ttf"),
    "Quicksand-Regular": require("../assets/fonts/Quicksand-Regular.ttf"),
    "Quicksand-Medium": require("../assets/fonts/Quicksand-Medium.ttf"),
    "Quicksand-SemiBold": require("../assets/fonts/Quicksand-SemiBold.ttf"),
    "Quicksand-Bold": require("../assets/fonts/Quicksand-Bold.ttf"),
  });
  if (!fontsLoaded) {
    return null;
  }
  return (
    <StateManager>
      <Stack
        screenOptions={{
          headerTitleStyle: {
            fontFamily: fonts.defaultFont,
          },
        }}
      >
        <Stack.Screen
          name="index"
          options={{
            headerTitle: "Lokacija",
            headerShown: false,
            headerTitleAlign: "center",
          }}
        ></Stack.Screen>
        <Stack.Screen
          name="komercijalistaPage"
          options={{
            headerShown: false,
          }}
        ></Stack.Screen>
        <Stack.Screen
          name="komTransport"
          options={{
            headerTitle: "Transport",
            headerTitleAlign: "center",
            headerStyle: {
              backgroundColor: Colors.darkBlue,
            },
            headerTitleStyle: { color: Colors.white },
            // headerBackVisible: false,
            // headerBackButtonMenuEnabled: true,
          }}
        ></Stack.Screen>
        <Stack.Screen
          name="komKomAktivnosti"
          options={{
            headerTitle: "Komercijalne aktivnosti",
            headerTitleAlign: "center",
            headerStyle: {
              backgroundColor: Colors.darkRed,
            },
            headerTitleStyle: { color: Colors.white },
            // headerBackVisible: false,
            // headerBackButtonMenuEnabled: true,
          }}
        ></Stack.Screen>
        <Stack.Screen
          name="radniciPage"
          options={{
            headerTitle: "Trenutni Radnici",
            headerTitleAlign: "center",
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
