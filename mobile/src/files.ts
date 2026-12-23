import { File, Paths } from "expo-file-system";
import * as IntentLauncher from "expo-intent-launcher";
import * as Sharing from "expo-sharing";
import { Platform } from "react-native";

const MAX_BASE64 = 40 * 1024 * 1024; /* about 30 MB */
const cleanName = (n: string) => n.replace(/[\\/:*?"<>|\u0000-\u001f]+/g, " ").replace(/^\.+/, "").trim().slice(0, 80) || "KC file";

/* Files KC makes (PDF, Word, Excel, pictures, backups) come from the page as base64, because a web view has no downloads.
   Android opens the phone's own "Save to" screen; iPhone opens the share sheet, which has Save to Files. */
export async function saveFile(name: unknown, mime: unknown, base64: unknown): Promise<{ saved: boolean }> {
  if (typeof base64 !== "string" || !base64) throw new Error("There was nothing to save.");
  if (base64.length > MAX_BASE64) throw new Error("This file is too big to save from the app. Open KC in your browser to save it.");
  const file = cleanName(String(name || ""));
  const type = /^[\w.+-]+\/[\w.+-]+$/.test(String(mime)) ? String(mime) : "application/octet-stream";
  if (Platform.OS === "android") {
    const r = await IntentLauncher.startActivityAsync("android.intent.action.CREATE_DOCUMENT", {
      category: "android.intent.category.OPENABLE", type, extra: { "android.intent.extra.TITLE": file },
    });
    if (r.resultCode !== IntentLauncher.ResultCode.Success || !r.data) return { saved: false };
    await new File(r.data).write(base64, { encoding: "base64" }); /* "saved" only after it is really written */
    return { saved: true };
  }
  const tmp = new File(Paths.cache, file);
  if (tmp.exists) tmp.delete();
  tmp.create();
  await tmp.write(base64, { encoding: "base64" });
  await Sharing.shareAsync(tmp.uri, { mimeType: type });
  return { saved: true };
}
