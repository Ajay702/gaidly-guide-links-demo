// Emits real, crawlable output for every guide:
//   /g/<slug>/index.html and /en/g/<slug>/index.html with OG, hreflang and JSON-LD in <head>
//   /og/<slug>.svg link-preview image, /sitemap.xml, /robots.txt
// In dev the same strings are served by middleware, so `npm run dev` behaves like production.
import fs from "node:fs";
import path from "node:path";
import type { Plugin } from "vite";
import { GUIDES, findGuide, type Lang } from "../src/lib/guides";
import { headTags, ogSvg, robotsTxt, sitemapXml, staticBody } from "../src/lib/seo";

function matchGuide(url: string): { slug: string; lang: Lang } | null {
  const m = url.split("?")[0].match(/^\/(en\/)?g\/([a-z0-9-]+)\/?$/);
  if (!m || !findGuide(m[2])) return null;
  return { slug: m[2], lang: m[1] ? "en" : "pt" };
}

function inject(html: string, slug: string, lang: Lang) {
  const g = findGuide(slug)!;
  return html
    .replace(/<title>[\s\S]*?<\/title>/, "")
    .replace("<!--seo-head-->", headTags(g, lang))
    .replace('<html lang="pt-BR">', `<html lang="${lang === "pt" ? "pt-BR" : "en"}">`)
    .replace("<!--seo-body-->", staticBody(g, lang));
}

export function guidePages(): Plugin {
  let outDir = "dist";
  return {
    name: "guide-pages",
    configResolved(c) {
      outDir = path.resolve(c.root, c.build.outDir);
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = (req.url ?? "").split("?")[0];
        const og = url.match(/^\/og\/([a-z0-9-]+)\.svg$/);
        if (og && findGuide(og[1])) {
          res.setHeader("Content-Type", "image/svg+xml");
          return res.end(ogSvg(findGuide(og[1])!));
        }
        if (url === "/sitemap.xml") {
          res.setHeader("Content-Type", "application/xml");
          return res.end(sitemapXml());
        }
        if (url === "/robots.txt") {
          res.setHeader("Content-Type", "text/plain");
          return res.end(robotsTxt());
        }
        next();
      });
    },
    transformIndexHtml: {
      order: "pre",
      handler(html, ctx) {
        const m = matchGuide(ctx.originalUrl ?? ctx.path);
        return m ? inject(html, m.slug, m.lang) : html;
      },
    },
    closeBundle() {
      const indexFile = path.join(outDir, "index.html");
      if (!fs.existsSync(indexFile)) return;
      const html = fs.readFileSync(indexFile, "utf8");
      const write = (rel: string, body: string) => {
        const file = path.join(outDir, rel);
        fs.mkdirSync(path.dirname(file), { recursive: true });
        fs.writeFileSync(file, body);
      };
      for (const g of GUIDES) {
        write(`g/${g.slug}/index.html`, inject(html, g.slug, "pt"));
        write(`en/g/${g.slug}/index.html`, inject(html, g.slug, "en"));
        write(`og/${g.slug}.svg`, ogSvg(g));
      }
      write("sitemap.xml", sitemapXml());
      write("robots.txt", robotsTxt());
    },
  };
}
