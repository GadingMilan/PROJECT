import { Platform, NativeModules } from "react-native";

// Detect Host IP for physical devices testing on the same local network
const getDevIP = (): string => {
  if (__DEV__) {
    // scriptURL will be something like http://192.168.1.50:8081/... or exp://192.168.1.50:8081
    const scriptURL = NativeModules.SourceCode?.scriptURL || "";
    const address = scriptURL.split("://")[1]?.split("/")[0]?.split(":")[0];
    if (
      address &&
      !address.startsWith("localhost") &&
      !address.startsWith("127.0.0.1")
    ) {
      return address;
    }
  }
  // Fallback for emulator (10.0.2.2 for Android, localhost for iOS simulator)
  return Platform.OS === "android" ? "10.0.2.2" : "localhost";
};

const DEV_IP = getDevIP();
const PORT = 5000;

export const BASE_URL = `http://${DEV_IP}:${PORT}`;
export const API_URL = `${BASE_URL}/api`;

console.log(`[CivicReport Mobile] Connecting to backend at: ${BASE_URL}`);
