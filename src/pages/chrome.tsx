export function SiteHeader() {
  return (
    <header className="border-b border-border bg-canvas">
      <div className="mx-auto flex h-14 max-w-[1100px] items-center justify-between px-8">
        <a href="/" className="text-[15px] font-semibold text-foreground no-underline">
          Guide links
        </a>
        <nav className="flex items-center gap-6 text-sm">
          <a href="/g/lisboa-fim-de-semana-devagar" className="text-muted-foreground no-underline hover:text-foreground">
            Sample guide
          </a>
          <a href="/sitemap.xml" className="text-muted-foreground no-underline hover:text-foreground">
            Sitemap
          </a>
          <a href="/stats" className="text-muted-foreground no-underline hover:text-foreground">
            Stats
          </a>
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mx-auto max-w-[1100px] px-8 py-10 text-[13px] text-muted-foreground">
      Unofficial demo built from public information. Not affiliated with or endorsed by Gaidly. Creators and guides are fictional
      samples; place names and coordinates are public.
    </footer>
  );
}
