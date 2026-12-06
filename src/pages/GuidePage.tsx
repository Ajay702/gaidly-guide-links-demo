import { useEffect, useMemo, useRef, useState } from "react";
import { Lock } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { RouteMap } from "@/components/RouteMap";
import { CtaPanel } from "@/components/CtaPanel";
import { formatPrice, stopCount, type Guide, type Lang } from "@/lib/guides";
import { detectPlatform } from "@/lib/platform";
import { guidePath, pageTitle } from "@/lib/seo";
import { logEvent } from "@/lib/api";
import { cn } from "@/lib/utils";

const T = {
  pt: {
    banner: "Protótipo não oficial, feito a partir de informações públicas. Não é afiliado à Gaidly.",
    by: "Guia de",
    updated: "Atualizado em",
    day: "Dia",
    days: "dias",
    stops: "paradas",
    lockedTitle: (from: number, to: number, price: string) =>
      from === to ? `O dia ${from} faz parte do guia completo (${price})` : `Os dias ${from}–${to} fazem parte do guia completo (${price})`,
    lockedBody: "O criador libera o restante no app. Aqui você vê só os nomes das paradas.",
    bar: { ios: "Abrir no app", android: "Receber o guia por e-mail", desktop: "Abrir no celular" },
    free: "Guia gratuito",
  },
  en: {
    banner: "Unofficial prototype built from public information. Not affiliated with Gaidly.",
    by: "Guide by",
    updated: "Updated",
    day: "Day",
    days: "days",
    stops: "stops",
    lockedTitle: (from: number, to: number, price: string) =>
      from === to ? `Day ${from} is part of the full guide (${price})` : `Days ${from}–${to} are part of the full guide (${price})`,
    lockedBody: "The creator unlocks the rest in the app. Here you only see the stop names.",
    bar: { ios: "Open in the app", android: "Get the guide by email", desktop: "Open on your phone" },
    free: "Free guide",
  },
};

export function GuidePage({ guide, lang }: { guide: Guide; lang: Lang }) {
  const params = useMemo(() => new URLSearchParams(location.search), []);
  const embed = params.get("embed") === "1";
  const platform = detectPlatform(navigator.userAgent, params.get("device"));
  const t = T[lang];
  const [day, setDay] = useState("0");
  const logged = useRef(false);
  const ctaRef = useRef<HTMLDivElement>(null);
  const price = formatPrice(guide.price, lang);

  useEffect(() => {
    document.title = pageTitle(guide, lang);
    document.documentElement.lang = lang === "pt" ? "pt-BR" : "en";
    if (logged.current) return;
    logged.current = true;
    logEvent({ type: "view", platform, slug: guide.slug, creator: guide.creator.code });
  }, [guide, lang, platform]);

  const otherLang: Lang = lang === "pt" ? "en" : "pt";
  const isDesktop = platform === "desktop";

  const cta = (
    <div ref={ctaRef} id="cta" className="scroll-mt-4 rounded-lg border border-border bg-white p-5">
      <CtaPanel guide={guide} lang={lang} platform={platform} embed={embed} />
    </div>
  );

  return (
    <div className={cn("min-h-screen bg-white", !isDesktop && "pb-24")}>
      <div className="border-b border-border bg-canvas px-4 py-2 text-center text-[12px] text-muted-foreground">{t.banner}</div>

      <div className={cn("mx-auto px-4", isDesktop ? "max-w-[980px] py-8" : "max-w-[560px] py-4")}>
        <div className={cn(isDesktop && "grid grid-cols-[1fr_320px] gap-8")}>
          <main className="min-w-0">
            <header className="rounded-lg p-5" style={{ background: guide.cover.bg, color: guide.cover.ink }}>
              <div className="flex items-center justify-between">
                <p className="font-mono text-[12px] opacity-75">
                  {guide.city}, {guide.country[lang]}
                </p>
                <a
                  href={guidePath(guide.slug, otherLang) + location.search}
                  className="rounded border border-current/20 px-1.5 font-mono text-[12px] no-underline opacity-75 hover:opacity-100"
                  style={{ color: guide.cover.ink }}
                  hrefLang={otherLang === "pt" ? "pt-BR" : "en"}
                >
                  {otherLang.toUpperCase()}
                </a>
              </div>
              <h1 className={cn(isDesktop ? "mt-6" : "mt-4", "font-semibold leading-tight tracking-tight", isDesktop ? "text-[34px]" : "text-[24px]")}>
                {guide.title[lang]}
              </h1>
              <p className="mt-2 text-[15px] opacity-85">{guide.summary[lang]}</p>
            </header>

            <div className="mt-4 flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-full border border-border bg-muted text-sm font-medium">
                {guide.creator.name
                  .split(" ")
                  .map((p) => p[0])
                  .join("")}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[14px] leading-tight">
                  {t.by} <span className="font-medium">{guide.creator.name}</span>
                </p>
                <p className="text-[13px] text-muted-foreground">
                  {guide.creator.handle} · {guide.days.length} {t.days} · {stopCount(guide)} {t.stops}
                </p>
              </div>
              <span className="text-[13px] font-medium">{guide.price === null ? t.free : price}</span>
            </div>

            {!isDesktop && (
              <div className="mt-4">
                <RouteMap guide={guide} activeDay={Number(day)} />
              </div>
            )}

            <Tabs value={day} onValueChange={setDay} className="mt-5">
              <TabsList>
                {guide.days.map((_, i) => (
                  <TabsTrigger key={i} value={String(i)} className="flex items-center gap-1.5">
                    {t.day} {i + 1}
                    {i >= guide.freeDays && <Lock className="size-3" />}
                  </TabsTrigger>
                ))}
              </TabsList>
              {guide.days.map((d, i) => {
                const isLocked = i >= guide.freeDays;
                return (
                  <TabsContent key={i} value={String(i)} className="pt-4">
                    <h2 className="text-[17px] font-semibold">{d.title[lang]}</h2>
                    <ol className="mt-3 space-y-4">
                      {d.stops.map((s, si) => (
                        <li key={s.name} className="flex gap-3">
                          <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full border border-border text-[12px] font-medium">
                            {si + 1}
                          </span>
                          <div className="min-w-0">
                            <p className="font-medium leading-snug">
                              {s.name} <span className="font-normal text-muted-foreground">· {s.area}</span>
                            </p>
                            <p className="font-mono text-[12px] text-muted-foreground">{s.time}</p>
                            {isLocked ? (
                              <p aria-hidden className="mt-1 select-none text-[14px] text-muted-foreground blur-[5px]">
                                {"Detalhes reservados para quem comprou o guia completo com o criador."}
                              </p>
                            ) : (
                              <p className="mt-1 text-[14px]">{s.note[lang]}</p>
                            )}
                          </div>
                        </li>
                      ))}
                    </ol>
                    {isLocked && (
                      <div className="mt-5 rounded-lg border border-border bg-canvas p-4">
                        <p className="flex items-center gap-2 font-medium">
                          <Lock className="size-4" />
                          {t.lockedTitle(guide.freeDays + 1, guide.days.length, price)}
                        </p>
                        <p className="mt-1 text-sm text-muted-foreground">{t.lockedBody}</p>
                      </div>
                    )}
                  </TabsContent>
                );
              })}
            </Tabs>

            {!isDesktop && <div className="mt-6">{cta}</div>}
          </main>

          {isDesktop && (
            <aside>
              <div className="sticky top-6 space-y-4">
                <RouteMap guide={guide} activeDay={Number(day)} height={220} />
                {cta}
              </div>
            </aside>
          )}
        </div>
      </div>

      {!isDesktop && (
        <div className="fixed inset-x-0 bottom-0 border-t border-border bg-white/95 px-4 py-3">
          <div className="mx-auto max-w-[560px]">
            <Button className="w-full" size="lg" onClick={() => ctaRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })}>
              {t.bar[platform]}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
