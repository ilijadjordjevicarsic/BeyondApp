import { Stack } from "expo-router";
import { View } from "react-native";
import { useState } from "react";
import { StatusBar } from "expo-status-bar";
import StateManager from "../db/state";
import ObnovaRute from "../components/obnovaRute";
import NaCekanju from "../components/naCekanju";
import ZastitaOdGreske from "../components/zastitaOdGreske";
import DugmadRadnici from "../components/dugmadRadnici";
import VisokoZaglavlje from "../components/visokoZaglavlje";
import ZakljucavanjeEkrana from "../components/zakljucavanjeEkrana";
import { useFonts } from "expo-font";
import { boje, font } from "../constants/theme";
const RootLayout = () => {
  // Changing the key rebuilds the state + navigation from scratch (after
  // "Resetuj stanje aplikacije" on the error screen)
  const [kljucStanja, setKljucStanja] = useState(0);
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
    // If a screen breaks: error screen with "Pokušaj ponovo" / "Resetuj stanje"
    <ZastitaOdGreske onReset={() => setKljucStanja((k) => k + 1)}>
    <StateManager key={kljucStanja}>
      <View style={{ flex: 1 }}>
      {/* Light headers/backgrounds everywhere: dark status bar icons */}
      <StatusBar style="dark" />
      <Stack
        // Same header everywhere: sky bar with a dark title and back arrow
        screenOptions={{
          headerStyle: { backgroundColor: boje.nebo },
          headerTintColor: boje.naZaglavlju,
          headerTitleAlign: "center",
          headerTitleStyle: {
            fontFamily: "Quicksand-Bold",
            fontSize: font.podnaslov - 2,
            color: boje.naZaglavlju,
          },
          contentStyle: { backgroundColor: boje.pozadina },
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
            // headerBackVisible: false,
            // headerBackButtonMenuEnabled: true,
          }}
        ></Stack.Screen>
        <Stack.Screen
          name="komKomAktivnosti"
          options={{
            headerTitle: "Komercijalne aktivnosti",
            headerTitleAlign: "center",
            // headerBackVisible: false,
            // headerBackButtonMenuEnabled: true,
          }}
        ></Stack.Screen>
        <Stack.Screen
          name="radniciPage"
          options={{
            headerTitle: "Trenutni Radnici",
            headerTitleAlign: "center",
            // Taller header, so the "Magacin" button has room around it
            header: (props) => <VisokoZaglavlje {...props} />,
            // Top right of the header: "Paketi" (yellow, while packages are
            // started) and "Magacin"
            headerRight: () => <DugmadRadnici />,
          }}
        ></Stack.Screen>
        <Stack.Screen
          name="odabirTaskova"
          options={{
            headerTitleAlign: "center",
          }}
        ></Stack.Screen>
        <Stack.Screen
          name="krajRadnogVremena"
          options={{
            headerTitle: "Izveštaj za kraj radnog vremena",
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
        {/* Magacin: opened with the "Magacin" button in the header of radniciPage */}
        <Stack.Screen
          name="magacin"
          options={{ headerTitle: "Magacin", headerTitleAlign: "center" }}
        ></Stack.Screen>
        <Stack.Screen
          name="ulazniMagacin"
          options={{ headerTitle: "Sirovina", headerTitleAlign: "center" }}
        ></Stack.Screen>
        <Stack.Screen
          name="izlazniMagacin"
          options={{ headerTitle: "Proizvod", headerTitleAlign: "center" }}
        ></Stack.Screen>
      </Stack>
      {/* Reopens the last screen after a crash / power loss */}
      <ObnovaRute />
      {/* Niš: the screen stays in landscape, turning the tablet doesn't rotate it */}
      <ZakljucavanjeEkrana />
      {/* "Čeka slanje u bazu: N" while there's no internet */}
      <NaCekanju />
      </View>
    </StateManager>
    </ZastitaOdGreske>
  );
};

export default RootLayout;
