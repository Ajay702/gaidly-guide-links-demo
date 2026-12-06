import { SiteHeader } from "./chrome";

export function NotFound() {
  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="mx-auto max-w-[1100px] px-8 py-24">
        <h1 className="text-[28px] font-semibold">This page doesn't exist</h1>
        <p className="mt-2 text-muted-foreground">
          Try a <a href="/g/lisboa-fim-de-semana-devagar">sample guide</a> or go back to the <a href="/">overview</a>.
        </p>
      </main>
    </div>
  );
}
