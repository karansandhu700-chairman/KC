import { Platform } from "react-native";
import Constants from "expo-constants";

/* Everything here comes from app.json "extra". Client IDs are public values, never secrets. */
const extra = (Constants.expoConfig?.extra ?? {}) as Record<string, any>;

export const KC_URL: string = extra.kcUrl;
export const API_URL: string = extra.apiUrl;
export const GOOGLE = {
  iosClientId: extra.googleIosClientId || undefined,
  androidClientId: extra.googleAndroidClientId || undefined,
  webClientId: extra.googleWebClientId || undefined,
};
export const googleReady = Platform.OS === "ios" ? !!GOOGLE.iosClientId : Platform.OS === "android" && !!GOOGLE.androidClientId;
export const EAS_PROJECT_ID: string = extra.eas?.projectId || "";
export const APP_VERSION: string = Constants.expoConfig?.version ?? "1.0.0";
