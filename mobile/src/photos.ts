import * as ImagePicker from "expo-image-picker";
import { uploadPhoto } from "./api";

export type Photo = { dataUrl: string; url?: string; uploadError?: string };

/* Camera or library, then (when signed in) a copy goes to KC's photo storage so it can be used again later. */
export async function pickPhoto(source: "camera" | "library", session?: string): Promise<Photo | null> {
  const perm = source === "camera"
    ? await ImagePicker.requestCameraPermissionsAsync()
    : await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!perm.granted) throw new Error(source === "camera"
    ? "KC can't use the camera. Allow it in your phone's Settings."
    : "KC can't open your photos. Allow it in your phone's Settings.");
  const opts: ImagePicker.ImagePickerOptions = { mediaTypes: ["images"], base64: true, quality: 0.7, exif: false };
  const res = source === "camera" ? await ImagePicker.launchCameraAsync(opts) : await ImagePicker.launchImageLibraryAsync(opts);
  if (res.canceled || !res.assets?.[0]?.base64) return null;
  const a = res.assets[0];
  const mime = "image/jpeg"; /* the picker always hands over JPEG data, also for an iPhone HEIC photo */
  const photo: Photo = { dataUrl: `data:${mime};base64,${a.base64}` };
  if (session) {
    try { photo.url = (await uploadPhoto(session, a.base64!, mime)).url; }
    catch (e: any) { photo.uploadError = String(e?.message || e); }   /* the photo still goes into the chat */
  }
  return photo;
}
