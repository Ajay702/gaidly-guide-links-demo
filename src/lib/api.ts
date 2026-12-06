// Local stand-in for a tiny events + waitlist API. In production this is one
// table (events) and one endpoint (POST /api/waitlist); here it lives in
// localStorage so the demo runs offline with no keys.
import type { Platform } from "./platform";
import { GUIDES } from "./guides";

export type EventType = "view" | "cta" | "waitlist";
export type GuideEvent = {
  id: string;
  ts: number;
  type: EventType;
  platform: Platform;
  slug: string;
  creator: string;
  city?: string;
  email?: string;
  simulated?: boolean;
};

const KEY = "guide-demo.events.v1";
const channel = typeof BroadcastChannel !== "undefined" ? new BroadcastChannel("guide-demo") : null;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

function read(): GuideEvent[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "[]") as GuideEvent[];
  } catch {
    return [];
  }
}
function write(events: GuideEvent[]) {
  localStorage.setItem(KEY, JSON.stringify(events));
  channel?.postMessage("changed");
  window.dispatchEvent(new Event("guide-demo:changed"));
}
const uid = () => Math.random().toString(36).slice(2, 10);

export function logEvent(e: Omit<GuideEvent, "id" | "ts">) {
  write([...read(), { ...e, id: uid(), ts: Date.now() }]);
}

export async function fetchEvents(): Promise<GuideEvent[]> {
  await wait(250);
  return read();
}

export const maskEmail = (email: string) => email.replace(/^(.)[^@]*(@.*)$/, "$1•••$2");

export async function joinWaitlist(input: { email: string; city: string; slug: string; creator: string }) {
  await wait(700);
  const email = input.email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("invalid_email");
  if (!input.city) throw new Error("missing_city");
  const dupe = read().some((e) => e.type === "waitlist" && e.email === maskEmail(email) && e.creator === input.creator);
  if (!dupe)
    logEvent({ type: "waitlist", platform: "android", slug: input.slug, creator: input.creator, city: input.city, email: maskEmail(email) });
  return { ok: true as const, alreadyJoined: dupe };
}

export function clearEvents() {
  write([]);
}

export function subscribe(cb: () => void) {
  const onMsg = () => cb();
  channel?.addEventListener("message", onMsg);
  window.addEventListener("guide-demo:changed", onMsg);
  window.addEventListener("storage", onMsg);
  return () => {
    channel?.removeEventListener("message", onMsg);
    window.removeEventListener("guide-demo:changed", onMsg);
    window.removeEventListener("storage", onMsg);
  };
}

export const CITIES = ["São Paulo", "Rio de Janeiro", "Belo Horizonte", "Brasília", "Curitiba", "Porto Alegre", "Recife", "Salvador", "Fortaleza"];

/** Simulated link taps with Brazil's mobile split (StatCounter, Aug 2026: ~75% Android). */
export async function simulateTraffic(n: number) {
  await wait(400);
  const weights = [0.42, 0.33, 0.25]; // share of taps per guide/creator
  const out: GuideEvent[] = [];
  const now = Date.now();
  for (let i = 0; i < n; i++) {
    const r = Math.random();
    const g = GUIDES[r < weights[0] ? 0 : r < weights[0] + weights[1] ? 1 : 2];
    const mobile = Math.random() < 0.88;
    const platform: Platform = !mobile ? "desktop" : Math.random() < 0.75 ? "android" : "ios";
    const ts = now - Math.floor(Math.random() * 6 * 86400000);
    const base = { slug: g.slug, creator: g.creator.code, platform, simulated: true };
    out.push({ ...base, id: uid(), ts, type: "view" });
    if (platform === "ios" && Math.random() < 0.46) out.push({ ...base, id: uid(), ts: ts + 9000, type: "cta" });
    if (platform === "desktop" && Math.random() < 0.2) out.push({ ...base, id: uid(), ts: ts + 9000, type: "cta" });
    if (platform === "android" && Math.random() < 0.21) {
      const city = CITIES[Math.floor(Math.random() ** 1.6 * CITIES.length)];
      out.push({ ...base, id: uid(), ts: ts + 20000, type: "waitlist", city, email: "u•••@example.com" });
    }
  }
  write([...read(), ...out]);
}
