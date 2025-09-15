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

export default useLocation;
