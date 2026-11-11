import * as Location from "expo-location";
import { useEffect, useState } from "react";

const useLocation = () => {
  const [errorMessage, setErrorMessage] = useState("");
  const [errorExists, setErrorExists] = useState(false);
  const [longitude, setLongitude] = useState("");
  const [latitude, setLatitude] = useState("");

  const getUserLocation = async () => {
    let { status } = await Location.requestForegroundPermissionsAsync();

    if (status !== "granted") {
      console.log("Not granted");
      setErrorExists(true);
      setErrorMessage("Morate odobriti lokaciju da biste nastavili dalje");
      return false;
    } else {
      setErrorExists(false);
      setErrorMessage("");
    }

    let { coords } = await Location.getCurrentPositionAsync();

    if (coords) {
      const { latitude, longitude } = coords;
      setLatitude(latitude);
      setLongitude(longitude);

      let response = await Location.reverseGeocodeAsync({
        latitude,
        longitude,
      });
      // console.log("Response called withing the function: ", response);
      return response;
    }
  };

  useEffect(() => {
    getUserLocation();
  }, []);
  return { latitude, longitude, errorMessage, errorExists, getUserLocation };
};

// Calls getUserLocation and always returns a readable address string, even if
// permission is denied, GPS fails, or no address is found.
export async function procitajAdresuSigurno(getUserLocation) {
  try {
    const resolve = await getUserLocation();
    if (!Array.isArray(resolve) || resolve.length === 0)
      return "Nepoznata adresa";
    const a = resolve[0];
    return (
      a.formattedAddress ||
      [a.street, a.streetNumber, a.city].filter(Boolean).join(" ") ||
      "Nepoznata adresa"
    );
  } catch (err) {
    console.warn("Greška pri čitanju lokacije: ", err);
    return "Nepoznata adresa";
  }
}

export default useLocation;
