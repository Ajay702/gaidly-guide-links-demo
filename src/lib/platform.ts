export type Platform = "ios" | "android" | "desktop";

export function detectPlatform(ua: string, override?: string | null): Platform {
  if (override === "ios" || override === "android" || override === "desktop") return override;
  if (/android/i.test(ua)) return "android";
  if (/iphone|ipad|ipod/i.test(ua) || (/macintosh/i.test(ua) && typeof navigator !== "undefined" && navigator.maxTouchPoints > 1))
    return "ios";
  return "desktop";
}

export const PLATFORM_LABEL: Record<Platform, string> = { ios: "iPhone", android: "Android", desktop: "Desktop" };
