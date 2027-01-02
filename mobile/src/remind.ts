import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

/* Reminders in the phone app: the phone keeps the time and the words itself, nothing goes to a server.
   The page (kc-day.js) sends the next ones each time something changes, at most 60, because an iPhone keeps 64 at most. */
type Item = { id: string; w: string; t: number };
const OWN = "kc-r-";

export async function remindOn(): Promise<{ on: true }> {
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("reminders", { name: "Reminders", importance: Notifications.AndroidImportance.HIGH, sound: "default" });
  }
  let { status } = await Notifications.getPermissionsAsync();
  if (status !== "granted") status = (await Notifications.requestPermissionsAsync()).status;
  if (status !== "granted") throw new Error("Notifications are off. You can turn them on in your phone's Settings.");
  return { on: true };
}

export async function remind(list: unknown, title: unknown): Promise<{ n: number }> {
  const now = Date.now();
  const want = new Map<string, Item>();
  for (const x of Array.isArray(list) ? list.slice(0, 60) : []) {
    const w = String(x?.w ?? "").slice(0, 140);
    const t = Number(x?.t);
    if (/^[a-z0-9]{4,40}$/.test(String(x?.id)) && w && t > now && t < now + 800 * 864e5) want.set(OWN + x.id + "-" + t, { id: x.id, w, t });
  }
  /* what was finished, moved or renamed since is taken out first. Other notices of KC stay */
  for (const p of await Notifications.getAllScheduledNotificationsAsync()) {
    if (!p.identifier.startsWith(OWN)) continue;
    if (want.get(p.identifier)?.w === p.content.title) want.delete(p.identifier);
    else await Notifications.cancelScheduledNotificationAsync(p.identifier);
  }
  for (const [identifier, x] of want) {
    await Notifications.scheduleNotificationAsync({
      identifier,
      content: { title: x.w, body: String(title ?? "").slice(0, 60), sound: true, data: { url: "#remind" } },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: new Date(x.t), channelId: "reminders" },
    });
  }
  return { n: want.size };
}
