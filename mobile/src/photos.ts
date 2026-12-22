import * as ImagePicker from "expo-image-picker";


export type Photo = { dataUrl: string; };

/* Picking a photo only prepares an attachment. Never upload a copy on selection. */
export async function pickPhoto(source: "camera" | "library"): Promise<Photo | null> {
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
  // The base64 result contains JPEG bytes even for an original HEIC asset.
  return { dataUrl: 'data:image/jpeg;base64,' + a.base64 };
}
