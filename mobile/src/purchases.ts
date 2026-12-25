import { Linking, Platform } from "react-native";
import Purchases, { type PurchasesPackage } from "react-native-purchases";
import { REVENUECAT } from "./config";

/* KC Pro bought with Apple's or Google's own payment, through RevenueCat. Off until app.json has the public SDK key for
   this platform; until then the app sells nothing. KC's server hears about every purchase from RevenueCat's webhook and
   is the only one that turns Pro on, so nothing here can fake it.
   Keep react-native-purchases on version 11: from 12 it no longer installs through CocoaPods, which this iPhone app uses. */
const KEY = Platform.OS === "ios" ? REVENUECAT.ios : REVENUECAT.android;
export const iapReady = !!KEY;

let who = "";
async function as(user: unknown) {
  if (!KEY) throw new Error("Pro can't be bought in this build yet.");
  if (typeof user !== "string" || !/^[a-f0-9]{32}$/.test(user)) throw new Error("Sign in first, so Pro turns on for your account.");
  if (!who) Purchases.configure({ apiKey: KEY, appUserID: user });
  else if (who !== user) await Purchases.logIn(user);
  who = user;
}
async function packages(): Promise<{ month?: PurchasesPackage; year?: PurchasesPackage }> {
  const o = (await Purchases.getOfferings()).current;
  return { month: o?.monthly ?? undefined, year: o?.annual ?? undefined };
}
/* The prices the store will really charge, in the buyer's own currency. */
export async function offers(user: unknown) {
  await as(user);
  const p = await packages();
  if (!p.month && !p.year) throw new Error("The store has no plans to show right now. Try again later.");
  return { month: p.month?.product.priceString || "", year: p.year?.product.priceString || "" };
}
export async function buy(user: unknown, plan: unknown): Promise<{ bought: boolean }> {
  await as(user);
  const p = (await packages())[plan === "year" ? "year" : "month"];
  if (!p) throw new Error("The store doesn't have this plan right now.");
  try {
    await Purchases.purchasePackage(p);
    return { bought: true };
  } catch (e: any) {
    if (e?.userCancelled || e?.code === Purchases.PURCHASES_ERROR_CODE.PURCHASE_CANCELLED_ERROR) return { bought: false };
    throw new Error(String(e?.message || "The purchase didn't finish. You have not been charged."));
  }
}
export async function restore(user: unknown): Promise<{ active: boolean }> {
  await as(user);
  return { active: (await Purchases.restorePurchases()).activeSubscriptions.length > 0 };
}
/* Cancelling and changing a subscription happens on the store's own page. */
export async function manage(user: unknown) {
  await as(user);
  const url =
    (await Purchases.getCustomerInfo()).managementURL ||
    (Platform.OS === "ios" ? "https://apps.apple.com/account/subscriptions" : "https://play.google.com/store/account/subscriptions");
  await Linking.openURL(url);
  return null;
}
