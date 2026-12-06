import { useState } from "react";
import { ArrowUpRight, Monitor, Smartphone } from "lucide-react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DemandStats } from "@/components/DemandStats";
import { GUIDES, type Guide } from "@/lib/guides";
import type { Platform } from "@/lib/platform";
import { description, guidePath, headTags, jsonLd, ogPath, sitemapXml } from "@/lib/seo";
import { SiteHeader, SiteFooter } from "./chrome";
import { EventFeed } from "@/components/EventFeed";
import { cn } from "@/lib/utils";

const TODAY: Record<Platform, string> = {
  ios: "Lands on a 404. The visitor has to find the App Store alone, and the creator's referral is lost on the way.",
  android: "Lands on a 404. The download page only offers the App Store: “Support for other platforms is coming soon.”",
  desktop: "Lands on a 404. There is no way to hand the guide over to a phone.",
};

const AFTER: Record<Platform, { what: string; logged: string }> = {
  ios: { what: "Guide page with an App Store button. The campaign token carries the creator code (ct=guide_<code>).", logged: "view, cta" },
  android: { what: "Guide page with a waitlist: email and city. The free part of the guide is emailed right away.", logged: "view, waitlist (city, creator)" },
  desktop: { what: "Guide page with the map beside it and a QR code to continue on a phone.", logged: "view, cta" },
};

export function StoryPage() {
  const [platform, setPlatform] = useState<Platform>("android");
  const [slug, setSlug] = useState(GUIDES[0].slug);
  const guide = GUIDES.find((g) => g.slug === slug)!;

  return (
    <div className="min-h-screen">
      <SiteHeader />

      {/* 1. Problem */}
      <section className="mx-auto max-w-[1100px] px-8 pb-20 pt-16">
        <p className="text-sm text-muted-foreground">Unofficial prototype for Gaidly, built from public information</p>
        <h1 className="mt-3 max-w-[820px] text-[40px] font-semibold leading-[1.15] tracking-tight">
          A web page for every creator guide link, with the next step chosen by the visitor's phone
        </h1>
        <p className="mt-5 max-w-[700px] text-[17px] leading-relaxed text-muted-foreground">
          Gaidly creators sell guides by sharing a link. Today that link has nowhere to land: gaidly.com has no guide pages, and the only
          download is the App Store. In Brazil, three out of four phones run Android.
        </p>

        <div className="mt-12 grid grid-cols-3 gap-5">
          <Fact
            figure="10"
            label="URLs in gaidly.com's sitemap. None is a guide, trip or creator page, so no guide can appear in search."
            href="https://www.gaidly.com/sitemap.xml"
            source="gaidly.com/sitemap.xml"
          />
          <Fact
            figure="404"
            label="for gaidly.com/g/lisbon. Guide cards on the homepage are images that don't link anywhere."
            href="https://www.gaidly.com/g/lisbon"
            source="gaidly.com/g/lisbon"
          />
          <Fact
            figure="75%"
            label="of mobile users in Brazil are on Android (Aug 2026). The download page says other platforms are coming soon."
            href="https://gs.statcounter.com/os-market-share/mobile/brazil"
            source="StatCounter, Brazil mobile OS"
          />
        </div>
      </section>

      {/* 2. Fix */}
      <section className="border-y border-border bg-white">
        <div className="mx-auto max-w-[1100px] px-8 py-10">
          <h2 className="text-[26px] font-semibold tracking-tight">Same link, tapped today and with guide pages</h2>
          <p className="mt-1 text-muted-foreground">Pick a guide and a device. The right side is the real guide page, running live.</p>
          <div className="mt-5 flex items-center gap-3">
            <ToggleGroup type="single" value={slug} onValueChange={(v) => v && setSlug(v)} aria-label="Guide">
              {GUIDES.map((g) => (
                <ToggleGroupItem key={g.slug} value={g.slug}>
                  {g.city}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
            <ToggleGroup type="single" value={platform} onValueChange={(v) => v && setPlatform(v as Platform)} aria-label="Device">
              <ToggleGroupItem value="android">
                <Smartphone /> Android
              </ToggleGroupItem>
              <ToggleGroupItem value="ios">
                <Smartphone /> iPhone
              </ToggleGroupItem>
              <ToggleGroupItem value="desktop">
                <Monitor /> Desktop
              </ToggleGroupItem>
            </ToggleGroup>
            <a
              href={guidePath(guide.slug) + `?device=${platform}`}
              target="_blank"
              rel="noreferrer"
              className="ml-auto flex items-center gap-1 text-sm no-underline hover:underline"
            >
              Open full page <ArrowUpRight className="size-3.5" />
            </a>
          </div>

          <div className={cn("mt-6 grid items-start gap-8", platform === "desktop" ? "grid-cols-[280px_1fr]" : "grid-cols-[280px_280px_1fr]")}>
            <div>
              <p className="mb-2 text-sm font-medium">Today</p>
              <TodayFrame guide={guide} />
            </div>
            <div className="min-w-0">
              <p className="mb-2 text-sm font-medium">With guide pages</p>
              <LiveFrame guide={guide} platform={platform} />
            </div>
            {platform !== "desktop" && <BranchNotes platform={platform} />}
          </div>
          {platform === "desktop" && (
            <div className="mt-6">
              <BranchNotes platform={platform} horizontal />
            </div>
          )}
        </div>
      </section>

      {/* 3. Shareable + searchable */}
      <section className="mx-auto max-w-[1100px] px-8 py-14">
        <h2 className="text-[26px] font-semibold tracking-tight">Each guide previews in chats and can be found in search</h2>
        <p className="mt-1.5 max-w-[760px] text-muted-foreground">
          The HTML arrives with the guide already in it: Open Graph tags and image for WhatsApp and Instagram, TouristTrip JSON-LD,
          hreflang for pt-BR and English, and a sitemap built from the guide list.
        </p>
        <div className="mt-8 grid grid-cols-[400px_1fr] gap-10">
          <ChatPreview guide={guide} />
          <SourceTabs guide={guide} />
        </div>
      </section>

      {/* 4. Result */}
      <section className="border-t border-border bg-white">
        <div className="mx-auto max-w-[1100px] px-8 py-14">
          <h2 className="text-[26px] font-semibold tracking-tight">Android demand per creator, measured before building the app</h2>
          <p className="mt-1.5 max-w-[760px] text-muted-foreground">
            Every branch writes one event. Join the waitlist in the Android view above and it shows up here. Also at{" "}
            <a href="/stats">/stats</a>.
          </p>
          <div className="mt-8">
            <DemandStats />
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}

function BranchNotes({ platform, horizontal }: { platform: Platform; horizontal?: boolean }) {
  return (
    <div className={cn(horizontal ? "grid grid-cols-3 gap-8" : "space-y-6 pt-7")}>
      <div>
        <p className="text-sm font-medium">Today</p>
        <p className="mt-1 text-sm text-muted-foreground">{TODAY[platform]}</p>
      </div>
      <div>
        <p className="text-sm font-medium">With guide pages</p>
        <p className="mt-1 text-sm text-muted-foreground">{AFTER[platform].what}</p>
      </div>
      <div>
        <p className="text-sm font-medium">Events written, live</p>
        <EventFeed />
      </div>
    </div>
  );
}

function Fact({ figure, label, href, source }: { figure: string; label: string; href: string; source: string }) {
  return (
    <div className="rounded-lg border border-border bg-white p-5">
      <p className="text-[32px] font-semibold leading-none tracking-tight">{figure}</p>
      <p className="mt-3 text-[14px] leading-relaxed">{label}</p>
      <a href={href} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-1 text-[13px] no-underline hover:underline">
        {source} <ArrowUpRight className="size-3" />
      </a>
    </div>
  );
}

const FRAME_H = 470;

function PhoneShell({ url, children }: { url: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto w-[280px] overflow-hidden rounded-[22px] border border-[#cfccc5] bg-white">
      <div className="border-b border-border bg-canvas px-3 py-2">
        <div className="truncate rounded-md bg-muted px-2.5 py-1 text-center font-mono text-[11px] text-muted-foreground">{url}</div>
      </div>
      <div style={{ height: FRAME_H - 42 }} className="relative overflow-hidden">
        {children}
      </div>
    </div>
  );
}

function TodayFrame({ guide }: { guide: Guide }) {
  return (
    <PhoneShell url={`gaidly.com/g/${guide.slug}`}>
      <div className="flex h-full flex-col items-center justify-center px-6 text-center">
        <p className="font-mono text-[44px] font-semibold text-[#bdbab3]">404</p>
        <p className="mt-2 font-medium">Page not found</p>
        <p className="mt-1 text-[13px] text-muted-foreground">No guide, no creator, no way to the app on this phone.</p>
      </div>
    </PhoneShell>
  );
}

function LiveFrame({ guide, platform }: { guide: Guide; platform: Platform }) {
  const src = `${guidePath(guide.slug)}?device=${platform}&embed=1`;
  if (platform === "desktop") {
    // Real desktop layout at 1000px, scaled to fit the column.
    const scale = 0.724;
    return (
      <div className="w-full overflow-hidden rounded-lg border border-[#cfccc5] bg-white" style={{ height: FRAME_H }}>
        <div className="flex items-center gap-2 border-b border-border bg-canvas px-3 py-2">
          <span className="flex gap-1.5">
            <span className="size-2.5 rounded-full bg-[#dcd9d2]" />
            <span className="size-2.5 rounded-full bg-[#dcd9d2]" />
            <span className="size-2.5 rounded-full bg-[#dcd9d2]" />
          </span>
          <div className="flex-1 truncate rounded-md bg-muted px-2.5 py-1 text-center font-mono text-[11px] text-muted-foreground">
            guide-links-demo.example{guidePath(guide.slug)}
          </div>
        </div>
        <iframe
          key={src}
          src={src}
          title="Guide page, desktop"
          style={{ width: 1000, height: (FRAME_H - 42) / scale, transform: `scale(${scale})`, transformOrigin: "0 0" }}
          className="block border-0"
        />
      </div>
    );
  }
  return (
    <div className="flex">
      <div className="w-[280px]">
        <PhoneShell url={`guide-links-demo.example${guidePath(guide.slug)}`}>
          <iframe key={src} src={src} title={`Guide page, ${platform}`} className="block h-full w-full border-0" />
        </PhoneShell>
      </div>
    </div>
  );
}

function ChatPreview({ guide }: { guide: Guide }) {
  return (
    <div className="rounded-lg border border-border bg-[#efeae2] p-5">
      <p className="text-[12px] text-muted-foreground">How a chat app unfurls the link, from the og: tags</p>
      <div className="ml-auto mt-4 w-[320px] rounded-lg bg-[#dcf2d6] p-1.5">
        <div className="overflow-hidden rounded-md bg-white/70">
          <img src={ogPath(guide.slug)} alt="" className="block aspect-[1200/630] w-full" />
          <div className="px-3 py-2">
            <p className="text-[14px] font-medium leading-snug">{guide.title.pt}</p>
            <p className="mt-0.5 line-clamp-2 text-[12px] text-muted-foreground">{description(guide, "pt")}</p>
            <p className="mt-1 text-[11px] text-muted-foreground">guide-links-demo.example</p>
          </div>
        </div>
        <p className="px-1.5 pt-1.5 text-[13px] text-primary">guide-links-demo.example{guidePath(guide.slug)}</p>
        <p className="px-1.5 pb-0.5 text-right text-[11px] text-muted-foreground">18:42</p>
      </div>
      <a href={ogPath(guide.slug)} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-1 text-[13px] no-underline hover:underline">
        Open the 1200×630 image <ArrowUpRight className="size-3" />
      </a>
    </div>
  );
}

function SourceTabs({ guide }: { guide: Guide }) {
  return (
    <Tabs defaultValue="head" className="min-w-0">
      <div className="flex items-center justify-between">
        <TabsList className="w-auto border-0">
          <TabsTrigger value="head">&lt;head&gt;</TabsTrigger>
          <TabsTrigger value="ld">JSON-LD</TabsTrigger>
          <TabsTrigger value="sitemap">sitemap.xml</TabsTrigger>
        </TabsList>
        <a href="/sitemap.xml" target="_blank" rel="noreferrer" className="flex items-center gap-1 text-[13px] no-underline hover:underline">
          Live sitemap <ArrowUpRight className="size-3" />
        </a>
      </div>
      {(
        [
          ["head", headTags(guide, "pt").replace(/<script[\s\S]*<\/script>/, '<script type="application/ld+json">…</script>')],
          ["ld", jsonLd(guide, "pt")],
          ["sitemap", sitemapXml()],
        ] as const
      ).map(([k, code]) => (
        <TabsContent key={k} value={k}>
          <pre className="mt-2 h-[340px] overflow-auto rounded-lg border border-border bg-white p-4 font-mono text-[12px] leading-relaxed">
            {code}
          </pre>
        </TabsContent>
      ))}
    </Tabs>
  );
}
