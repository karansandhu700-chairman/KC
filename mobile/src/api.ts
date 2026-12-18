import { API_URL } from "./config";

/* KC's server takes a JSON body {action, ...} and answers {ok, ...}. */
export async function call<T = any>(action: string, data: Record<string, unknown> = {}): Promise<T> {
  let r: Response;
  try {
    r = await fetch(API_URL, { method: "POST", body: JSON.stringify({ action, ...data }) });
  } catch {
    throw new Error("KC's server isn't answering. Check your internet and try again.");
  }
  const j = await r.json().catch(() => null);
  if (!j || !j.ok) throw new Error(j?.error || "Something went wrong. Please try again.");
  return j as T;
}

/* Photos go to KC's storage (an S3-compatible bucket) only for a signed-in account. */
export async function uploadPhoto(session: string, base64: string, mime: string): Promise<{ url: string; key: string }> {
  const r = await fetch(API_URL + "/upload", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ session, mime, data: base64 }),
  });
  const j = await r.json().catch(() => null);
  if (!j || !j.ok) throw new Error(j?.error || "The photo couldn't be uploaded.");
  return { url: j.url, key: j.key };
}
