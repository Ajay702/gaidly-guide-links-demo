import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { fetchEvents, subscribe, type GuideEvent } from "@/lib/api";

const fmt = (ts: number) => new Date(ts).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit" });

/** The last few real (not simulated) events, as the page writes them. */
export function EventFeed() {
  const [events, setEvents] = useState<GuideEvent[] | null>(null);
  useEffect(() => {
    const load = () => fetchEvents().then((e) => setEvents(e.filter((x) => !x.simulated).slice(-4).reverse()));
    load();
    return subscribe(load);
  }, []);

  if (!events) return <p className="mt-2 text-[13px] text-muted-foreground">Loading…</p>;
  if (!events.length) return <p className="mt-2 text-[13px] text-muted-foreground">Nothing yet. Load the page or tap the button.</p>;

  return (
    <ul className="mt-2 divide-y divide-border rounded-md border border-border font-mono text-[12px]">
      <AnimatePresence initial={false}>
        {events.map((e) => (
          <motion.li
            key={e.id}
            layout
            initial={{ opacity: 0, backgroundColor: "#eef4f8" }}
            animate={{ opacity: 1, backgroundColor: "#ffffff" }}
            transition={{ duration: 0.6 }}
            className="flex gap-3 px-3 py-1.5"
          >
            <span className="text-muted-foreground">{fmt(e.ts)}</span>
            <span className="w-[60px] font-medium">{e.type}</span>
            <span className="w-[56px]">{e.platform}</span>
            <span className="truncate text-muted-foreground">
              {e.creator}
              {e.city ? ` · ${e.city}` : ""}
            </span>
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}
