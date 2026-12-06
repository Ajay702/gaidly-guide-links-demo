import { useCallback, useEffect, useMemo, useState } from "react";
import { Loader2, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { clearEvents, fetchEvents, simulateTraffic, subscribe, type GuideEvent } from "@/lib/api";
import { GUIDES } from "@/lib/guides";
import type { Platform } from "@/lib/platform";

const PLATFORMS: { key: Platform; label: string; tone: string }[] = [
  { key: "android", label: "Android", tone: "#1f5f8b" },
  { key: "ios", label: "iPhone", tone: "#8fb0c6" },
  { key: "desktop", label: "Desktop", tone: "#d4d1ca" },
];

export function DemandStats() {
  const [events, setEvents] = useState<GuideEvent[] | null>(null);
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    fetchEvents()
      .then((e) => {
        setEvents(e);
        setError(false);
      })
      .catch(() => setError(true));
  }, []);

  useEffect(() => {
    load();
    return subscribe(load);
  }, [load]);

  const rows = useMemo(() => {
    if (!events) return [];
    return GUIDES.map((g) => {
      const mine = events.filter((e) => e.creator === g.creator.code);
      const views = mine.filter((e) => e.type === "view");
      const joins = mine.filter((e) => e.type === "waitlist");
      const cities = new Map<string, number>();
      joins.forEach((j) => j.city && cities.set(j.city, (cities.get(j.city) ?? 0) + 1));
      const topCity = [...cities.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
      return {
        code: g.creator.code,
        name: g.creator.name,
        views: views.length,
        android: views.filter((v) => v.platform === "android").length,
        iosClicks: mine.filter((e) => e.type === "cta" && e.platform === "ios").length,
        joins: joins.length,
        topCity,
      };
    }).sort((a, b) => b.joins - a.joins || b.views - a.views);
  }, [events]);

  const byPlatform = useMemo(() => {
    const views = (events ?? []).filter((e) => e.type === "view");
    return PLATFORMS.map((p) => ({ ...p, n: views.filter((v) => v.platform === p.key).length, total: views.length }));
  }, [events]);

  const totalViews = byPlatform[0]?.total ?? 0;
  const totalJoins = rows.reduce((n, r) => n + r.joins, 0);

  async function simulate() {
    setBusy(true);
    await simulateTraffic(200);
    setBusy(false);
  }

  if (error)
    return (
      <div className="rounded-lg border border-border bg-white p-6 text-sm">
        Couldn't read the event log.{" "}
        <button className="text-primary underline" onClick={load}>
          Try again
        </button>
      </div>
    );

  if (!events)
    return (
      <div className="flex h-[260px] items-center justify-center rounded-lg border border-border bg-white text-sm text-muted-foreground">
        <Loader2 className="mr-2 size-4 animate-spin" /> Loading events
      </div>
    );

  return (
    <div className="rounded-lg border border-border bg-white">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
        <p className="text-sm text-muted-foreground">
          {totalViews} link taps · {totalJoins} Android waitlist joins
        </p>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => clearEvents()} disabled={!events.length}>
            <RotateCcw /> Reset
          </Button>
          <Button size="sm" onClick={simulate} disabled={busy}>
            {busy && <Loader2 className="animate-spin" />} Simulate 200 link taps
          </Button>
        </div>
      </div>

      {totalViews === 0 ? (
        <div className="px-5 py-14 text-center">
          <p className="font-medium">No link taps yet</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Open a guide above as Android and join the waitlist, or simulate traffic with Brazil's phone mix.
          </p>
        </div>
      ) : (
        <div className="px-5 py-5">
          <div className="flex h-2.5 overflow-hidden rounded-full bg-muted">
            {byPlatform.map((p) => (
              <div key={p.key} style={{ width: `${(p.n / Math.max(totalViews, 1)) * 100}%`, background: p.tone }} className="transition-all duration-500" />
            ))}
          </div>
          <div className="mt-2 flex gap-5 text-[13px] text-muted-foreground">
            {byPlatform.map((p) => (
              <span key={p.key} className="flex items-center gap-1.5">
                <span className="size-2 rounded-full" style={{ background: p.tone }} />
                {p.label} {Math.round((p.n / Math.max(totalViews, 1)) * 100)}%
              </span>
            ))}
          </div>

          <table className="mt-5 w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border text-[11px] uppercase tracking-wide text-muted-foreground">
                <th className="py-2 font-medium">Creator code</th>
                <th className="py-2 text-right font-medium">Taps</th>
                <th className="py-2 text-right font-medium">From Android</th>
                <th className="py-2 text-right font-medium">iOS store clicks</th>
                <th className="py-2 text-right font-medium">Waitlist joins</th>
                <th className="py-2 pl-6 font-medium">Top city</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.code} className="border-b border-border last:border-0">
                  <td className="py-2.5">
                    <span className="font-mono text-[13px]">{r.code}</span>
                    <span className="ml-2 text-muted-foreground">{r.name}</span>
                  </td>
                  <td className="py-2.5 text-right tabular-nums">{r.views}</td>
                  <td className="py-2.5 text-right tabular-nums">{r.android}</td>
                  <td className="py-2.5 text-right tabular-nums">{r.iosClicks}</td>
                  <td className="py-2.5 text-right font-medium tabular-nums">{r.joins}</td>
                  <td className="py-2.5 pl-6 text-muted-foreground">{r.topCity ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
