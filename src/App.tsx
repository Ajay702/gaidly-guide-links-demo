import { useEffect, useState } from "react";
import { GuidePage } from "./pages/GuidePage";
import { StoryPage } from "./pages/StoryPage";
import { StatsPage } from "./pages/StatsPage";
import { NotFound } from "./pages/NotFound";
import { findGuide } from "./lib/guides";

export function navigate(to: string) {
  history.pushState(null, "", to);
  window.dispatchEvent(new PopStateEvent("popstate"));
  window.scrollTo(0, 0);
}

export function App() {
  const [path, setPath] = useState(location.pathname);
  useEffect(() => {
    const on = () => setPath(location.pathname);
    window.addEventListener("popstate", on);
    return () => window.removeEventListener("popstate", on);
  }, []);

  const m = path.match(/^\/(en\/)?g\/([a-z0-9-]+)\/?$/);
  if (m) {
    const guide = findGuide(m[2]);
    return guide ? <GuidePage guide={guide} lang={m[1] ? "en" : "pt"} /> : <NotFound />;
  }
  if (path === "/stats" || path === "/stats/") return <StatsPage />;
  if (path === "/" || path === "") return <StoryPage />;
  return <NotFound />;
}
