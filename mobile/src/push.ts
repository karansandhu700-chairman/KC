import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import { EAS_PROJECT_ID } from "./config";
import { call } from "./api";

Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
});

/* Asks once, then sends this phone's Expo push token to KC's server for the signed-in account. */
export async function enablePush(session: string): Promise<{ token: string }> {
  if (!Device.isDevice) throw new Error("Notifications need a real phone, not a simulator.");
  if (!EAS_PROJECT_ID) throw new Error("Notifications aren't set up in this build yet.");
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("default", { name: "KC", importance: Notifications.AndroidImportance.DEFAULT });
  }
  let { status } = await Notifications.getPermissionsAsync();
  if (status !== "granted") status = (await Notifications.requestPermissionsAsync()).status;
  if (status !== "granted") throw new Error("Notifications are off. You can turn them on in your phone's Settings.");
  const { data: token } = await Notifications.getExpoPushTokenAsync({ projectId: EAS_PROJECT_ID });
  await call("pushRegister", { session, token, platform: Platform.OS });
  return { token };
}
