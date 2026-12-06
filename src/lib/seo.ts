// Pure string builders shared by the browser UI and the Vite build plugin.
// Nothing here touches the DOM, so the same code produces the static HTML
// that crawlers and chat apps read before any JavaScript runs.
import { GUIDES, formatPrice, stopCount, type Guide, type Lang } from "./guides";

/** Neutral placeholder origin for the prototype. Swap for the real domain. */
export const ORIGIN = "https://guide-links-demo.example";
export const APP_STORE_ID = "6737782347";

export const guidePath = (slug: string, lang: Lang = "pt") => (lang === "en" ? `/en/g/${slug}` : `/g/${slug}`);
export const guideUrl = (slug: string, lang: Lang = "pt") => ORIGIN + guidePath(slug, lang);
export const ogPath = (slug: string) => `/og/${slug}.svg`;

/** App Store campaign link: ct = campaign token (creator code), mt=8 = apps. */
export const appStoreUrl = (creatorCode: string, slug: string) =>
  `https://apps.apple.com/app/id${APP_STORE_ID}?ct=${encodeURIComponent(`guide_${creatorCode}`)}&mt=8&pt=guide&guide=${encodeURIComponent(slug)}`;

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function pageTitle(g: Guide, lang: Lang) {
  return `${g.title[lang]} · ${lang === "pt" ? "guia de" : "guide by"} ${g.creator.name}`;
}

export function description(g: Guide, lang: Lang) {
  const days = g.days.length;
  const meta =
    lang === "pt"
      ? `${days} dias, ${stopCount(g)} paradas. ${formatPrice(g.price, lang)}.`
      : `${days} days, ${stopCount(g)} stops. ${formatPrice(g.price, lang)}.`;
  return `${g.summary[lang]} ${meta}`;
}

export function jsonLd(g: Guide, lang: Lang) {
  const data = {
    "@context": "https://schema.org",
    "@type": "TouristTrip",
    name: g.title[lang],
    description: g.summary[lang],
    url: guideUrl(g.slug, lang),
    inLanguage: lang === "pt" ? "pt-BR" : "en",
    image: ORIGIN + ogPath(g.slug),
    dateModified: g.updated,
    author: { "@type": "Person", name: g.creator.name, alternateName: g.creator.handle },
    offers: {
      "@type": "Offer",
      price: g.price === null ? "0" : g.price.toFixed(2),
      priceCurrency: "BRL",
      availability: "https://schema.org/InStock",
    },
    itinerary: {
      "@type": "ItemList",
      numberOfItems: stopCount(g),
      itemListElement: g.days.flatMap((d, di) =>
        d.stops.map((s, si) => ({
          "@type": "ListItem",
          position: g.days.slice(0, di).reduce((n, x) => n + x.stops.length, 0) + si + 1,
          item: {
            "@type": "TouristAttraction",
            name: s.name,
            address: `${s.area}, ${g.city}`,
            geo: { "@type": "GeoCoordinates", latitude: s.lat, longitude: s.lng },
          },
        })),
      ),
    },
  };
  return JSON.stringify(data, null, 2);
}

/** The <head> tags for one guide, exactly as served. */
export function headTags(g: Guide, lang: Lang) {
  const url = guideUrl(g.slug, lang);
  const img = ORIGIN + ogPath(g.slug);
  return [
    `<title>${esc(pageTitle(g, lang))}</title>`,
    `<meta name="description" content="${esc(description(g, lang))}" />`,
    `<link rel="canonical" href="${url}" />`,
    `<link rel="alternate" hreflang="pt-BR" href="${guideUrl(g.slug, "pt")}" />`,
    `<link rel="alternate" hreflang="en" href="${guideUrl(g.slug, "en")}" />`,
    `<link rel="alternate" hreflang="x-default" href="${guideUrl(g.slug, "pt")}" />`,
    `<meta property="og:type" content="article" />`,
    `<meta property="og:locale" content="${lang === "pt" ? "pt_BR" : "en_US"}" />`,
    `<meta property="og:title" content="${esc(g.title[lang])}" />`,
    `<meta property="og:description" content="${esc(description(g, lang))}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${img}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="apple-itunes-app" content="app-id=${APP_STORE_ID}, app-argument=${url}" />`,
    `<script type="application/ld+json">\n${jsonLd(g, lang)}\n</script>`,
  ].join("\n");
}

/** Readable HTML for crawlers and no-JS clients. Locked days show names only. */
export function staticBody(g: Guide, lang: Lang) {
  const days = g.days
    .map((d, i) => {
      const locked = i >= g.freeDays;
      const stops = d.stops
        .map((s) => `<li><strong>${esc(s.name)}</strong> (${esc(s.area)})${locked ? "" : ` — ${esc(s.note[lang])}`}</li>`)
        .join("");
      return `<section><h2>${lang === "pt" ? "Dia" : "Day"} ${i + 1}: ${esc(d.title[lang])}</h2><ol>${stops}</ol></section>`;
    })
    .join("");
  return `<article><h1>${esc(g.title[lang])}</h1><p>${esc(g.creator.name)} ${esc(g.creator.handle)}</p><p>${esc(
    description(g, lang),
  )}</p>${days}</article>`;
}

export function sitemapXml() {
  const urls = GUIDES.map((g) =>
    (["pt", "en"] as const)
      .map(
        (lang) => `  <url>
    <loc>${guideUrl(g.slug, lang)}</loc>
    <lastmod>${g.updated}</lastmod>
    <xhtml:link rel="alternate" hreflang="pt-BR" href="${guideUrl(g.slug, "pt")}"/>
    <xhtml:link rel="alternate" hreflang="en" href="${guideUrl(g.slug, "en")}"/>
  </url>`,
      )
      .join("\n"),
  ).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls}
</urlset>
`;
}

export const robotsTxt = () => `User-agent: *\nAllow: /g/\nAllow: /en/g/\nSitemap: ${ORIGIN}/sitemap.xml\n`;

/** Project lat/lng into a box, keeping aspect (equirectangular, fine at city scale). */
export function project(points: { lat: number; lng: number }[], w: number, h: number, pad: number) {
  const lats = points.map((p) => p.lat);
  const lngs = points.map((p) => p.lng);
  const midLat = (Math.min(...lats) + Math.max(...lats)) / 2;
  const k = Math.cos((midLat * Math.PI) / 180);
  const xs = lngs.map((l) => l * k);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...lats);
  const maxY = Math.max(...lats);
  const spanX = Math.max(maxX - minX, 1e-4);
  const spanY = Math.max(maxY - minY, 1e-4);
  const scale = Math.min((w - pad * 2) / spanX, (h - pad * 2) / spanY);
  const offX = (w - spanX * scale) / 2;
  const offY = (h - spanY * scale) / 2;
  return points.map((p, i) => ({ x: offX + (xs[i] - minX) * scale, y: offY + (maxY - p.lat) * scale }));
}

function wrap(text: string, max: number) {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(" ")) {
    if ((line + " " + word).trim().length > max && line) {
      lines.push(line);
      line = word;
    } else line = (line + " " + word).trim();
  }
  if (line) lines.push(line);
  return lines;
}

/** 1200x630 link-preview image for one guide. */
export function ogSvg(g: Guide, lang: Lang = "pt") {
  const stops = g.days.flatMap((d, di) => d.stops.map((s) => ({ ...s, day: di })));
  const pts = project(stops, 420, 470, 40);
  const title = wrap(g.title[lang], 20)
    .map((l, i) => `<text x="80" y="${250 + i * 76}" font-size="66" font-weight="600" fill="${g.cover.ink}">${esc(l)}</text>`)
    .join("");
  const path = pts.map((p, i) => `${i ? "L" : "M"}${(p.x + 700).toFixed(1)},${(p.y + 80).toFixed(1)}`).join(" ");
  const dots = pts
    .map(
      (p, i) =>
        `<circle cx="${(p.x + 700).toFixed(1)}" cy="${(p.y + 80).toFixed(1)}" r="11" fill="${
          stops[i].day === 0 ? "#1F5F8B" : "#ffffff"
        }" stroke="#1F5F8B" stroke-width="4"/>`,
    )
    .join("");
  const meta =
    (lang === "pt" ? `${g.days.length} dias · ${stops.length} paradas · ` : `${g.days.length} days · ${stops.length} stops · `) +
    formatPrice(g.price, lang);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630" font-family="IBM Plex Sans, Helvetica, Arial, sans-serif">
<rect width="1200" height="630" fill="${g.cover.bg}"/>
<rect x="700" y="80" width="420" height="470" rx="12" fill="#ffffff" fill-opacity="0.55"/>
<path d="${path}" fill="none" stroke="#1F5F8B" stroke-width="4" stroke-dasharray="2 10" stroke-linecap="round"/>
${dots}
<text x="80" y="140" font-size="30" font-family="IBM Plex Mono, Menlo, monospace" fill="${g.cover.ink}" fill-opacity="0.7">${esc(
    g.city,
  )}, ${esc(g.country[lang])}</text>
${title}
<text x="80" y="500" font-size="32" font-weight="500" fill="${g.cover.ink}">${esc(g.creator.name)}</text>
<text x="80" y="548" font-size="28" fill="${g.cover.ink}" fill-opacity="0.75">${esc(meta)}</text>
</svg>`;
}
