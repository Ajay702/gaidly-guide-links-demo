import { useEffect } from "react";
import { DemandStats } from "@/components/DemandStats";
import { SiteFooter, SiteHeader } from "./chrome";

export function StatsPage() {
  useEffect(() => {
    document.title = "Stats · Guide links";
  }, []);
  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="mx-auto max-w-[1100px] px-8 py-14">
        <h1 className="text-[28px] font-semibold tracking-tight">Link taps by platform and Android waitlist joins by creator</h1>
        <p className="mt-1.5 max-w-[720px] text-muted-foreground">
          One event per branch: a view on every page load, a click on the App Store or QR step, and a waitlist join with city and
          creator code on Android. Stored locally in this demo.
        </p>
        <div className="mt-8">
          <DemandStats />
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
