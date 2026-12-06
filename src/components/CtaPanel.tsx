import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { motion, AnimatePresence } from "motion/react";
import { Check, ExternalLink, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { CITIES, joinWaitlist, logEvent } from "@/lib/api";
import type { Guide, Lang } from "@/lib/guides";
import type { Platform } from "@/lib/platform";
import { appStoreUrl, guidePath } from "@/lib/seo";

const T = {
  pt: {
    iosTitle: "Abra este guia no app",
    iosBody: "O app abre direto neste roteiro. O código do criador vai junto com o download.",
    iosButton: "Abrir na App Store",
    iosOpening: "Abrindo a App Store com:",
    androidTitle: "O app para Android ainda não saiu",
    androidBody: "Entre na lista e enviamos a parte gratuita deste guia por e-mail agora. Avisamos quando o app chegar.",
    email: "E-mail",
    city: "Sua cidade",
    choose: "Escolha",
    join: "Entrar na lista e receber o guia",
    joining: "Enviando…",
    joined: "Pronto. A parte gratuita foi enviada para",
    already: "Você já estava na lista. Reenviamos o guia para",
    errEmail: "Confira o e-mail: parece incompleto.",
    errCity: "Escolha sua cidade.",
    errGeneric: "Não foi possível salvar agora. Tente de novo.",
    deskTitle: "Continue no celular",
    deskBody: "Aponte a câmera do celular para o código. Ele abre este guia com o código do criador.",
    ref: "Indicação",
  },
  en: {
    iosTitle: "Open this guide in the app",
    iosBody: "The app opens straight to this itinerary. The creator code travels with the download.",
    iosButton: "Open in the App Store",
    iosOpening: "Opening the App Store with:",
    androidTitle: "The Android app isn't out yet",
    androidBody: "Join the list and we'll email you the free part of this guide now, and tell you when the app ships.",
    email: "Email",
    city: "Your city",
    choose: "Choose",
    join: "Join the list and get the guide",
    joining: "Sending…",
    joined: "Done. The free part was sent to",
    already: "You were already on the list. We re-sent the guide to",
    errEmail: "Check the email: it looks incomplete.",
    errCity: "Choose your city.",
    errGeneric: "Couldn't save right now. Try again.",
    deskTitle: "Continue on your phone",
    deskBody: "Point your phone camera at the code. It opens this guide with the creator code.",
    ref: "Referral",
  },
};

export function CtaPanel({ guide, lang, platform, embed }: { guide: Guide; lang: Lang; platform: Platform; embed: boolean }) {
  const t = T[lang];
  const base = { slug: guide.slug, creator: guide.creator.code, platform };

  if (platform === "ios") return <IosCta guide={guide} t={t} embed={embed} onClick={() => logEvent({ ...base, type: "cta" })} />;
  if (platform === "android") return <AndroidCta guide={guide} t={t} />;

  const qrUrl = `${location.origin}${guidePath(guide.slug, lang)}?utm_source=qr&c=${guide.creator.code}`;
  return (
    <div>
      <p className="font-medium">{t.deskTitle}</p>
      <div className="mt-3 flex items-start gap-4">
      <div className="shrink-0 rounded-md border border-border bg-white p-2">
        <QRCodeSVG value={qrUrl} size={104} fgColor="#17181a" level="M" />
      </div>
      <div className="min-w-0">
        <p className="text-sm text-muted-foreground">{t.deskBody}</p>
        <p className="mt-2 font-mono text-[12px] text-muted-foreground">
          {t.ref}: {guide.creator.code}
        </p>
      </div>
      </div>
    </div>
  );
}

function IosCta({ guide, t, embed, onClick }: { guide: Guide; t: (typeof T)["pt"]; embed: boolean; onClick: () => void }) {
  const [opened, setOpened] = useState(false);
  const url = appStoreUrl(guide.creator.code, guide.slug);
  return (
    <div>
      <p className="font-medium">{t.iosTitle}</p>
      <p className="mt-1 text-sm text-muted-foreground">{t.iosBody}</p>
      <Button asChild className="mt-4 w-full" size="lg">
        <a
          href={url}
          target="_blank"
          rel="noreferrer"
          onClick={(e) => {
            onClick();
            if (embed) {
              e.preventDefault();
              setOpened(true);
            }
          }}
        >
          {t.iosButton}
          <ExternalLink />
        </a>
      </Button>
      <AnimatePresence>
        {opened && (
          <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="mt-3 rounded-md bg-muted p-3">
            <p className="text-[13px] text-muted-foreground">{t.iosOpening}</p>
            <p className="mt-1 break-all font-mono text-[12px] leading-relaxed">{url}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function AndroidCta({ guide, t }: { guide: Guide; t: (typeof T)["pt"] }) {
  const [email, setEmail] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState<{ kind: "idle" | "loading" | "done" | "error"; msg?: string; already?: boolean }>({ kind: "idle" });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setState({ kind: "loading" });
    try {
      const r = await joinWaitlist({ email, city, slug: guide.slug, creator: guide.creator.code });
      setState({ kind: "done", already: r.alreadyJoined });
    } catch (err) {
      const code = (err as Error).message;
      setState({ kind: "error", msg: code === "invalid_email" ? t.errEmail : code === "missing_city" ? t.errCity : t.errGeneric });
    }
  }

  if (state.kind === "done")
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-3">
        <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-white">
          <Check className="size-3.5" />
        </span>
        <div>
          <p className="font-medium">
            {state.already ? t.already : t.joined} {email.trim().toLowerCase()}
          </p>
          <p className="mt-1 font-mono text-[12px] text-muted-foreground">
            {city} · {t.ref}: {guide.creator.code}
          </p>
        </div>
      </motion.div>
    );

  return (
    <form onSubmit={submit} noValidate>
      <p className="font-medium">{t.androidTitle}</p>
      <p className="mt-1 text-sm text-muted-foreground">{t.androidBody}</p>
      <div className="mt-4 grid gap-3">
        <div className="grid gap-1.5">
          <Label htmlFor="wl-email">{t.email}</Label>
          <Input id="wl-email" type="email" inputMode="email" autoComplete="email" placeholder="voce@email.com" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="wl-city">{t.city}</Label>
          <NativeSelect id="wl-city" value={city} onChange={(e) => setCity(e.target.value)}>
            <option value="">{t.choose}</option>
            {CITIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </NativeSelect>
        </div>
        {state.kind === "error" && <p className="text-[13px] text-danger">{state.msg}</p>}
        <Button type="submit" size="lg" disabled={state.kind === "loading"}>
          {state.kind === "loading" ? (
            <>
              <Loader2 className="animate-spin" /> {t.joining}
            </>
          ) : (
            t.join
          )}
        </Button>
        <p className="font-mono text-[12px] text-muted-foreground">
          {t.ref}: {guide.creator.code}
        </p>
      </div>
    </form>
  );
}
