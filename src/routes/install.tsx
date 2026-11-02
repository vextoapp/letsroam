import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { CheckCircle2, Download, Monitor, Smartphone, WifiOff } from "lucide-react";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";

export const Route = createFileRoute("/install")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "Install Roam | Put your trip planner on your home screen" },
      { name: "description", content: "Install Roam on iPhone, Android or desktop so it opens like an app and works with no signal." },
      { property: "og:title", content: "Install Roam" },
      { property: "og:description", content: "Add Roam to your home screen and keep your trip working offline." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:image", content: "https://fourboysandapostles.lovable.app/og-image.png" },
      { name: "twitter:image", content: "https://fourboysandapostles.lovable.app/og-image.png" },
    ],
  }),
  component: InstallPage,
});

type BIP = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

const GUIDES = [
  [Smartphone, "iPhone & iPad", ["Open Roam in Safari.", "Tap the Share button.", "Choose “Add to Home Screen”, then Add."]],
  [Smartphone, "Android", ["Open Roam in Chrome.", "Tap the ⋮ menu.", "Choose “Install app” or “Add to Home screen”."]],
  [Monitor, "Computer", ["Open Roam in Chrome or Edge.", "Click the install icon at the right of the address bar.", "Click Install."]],
] as const;

function InstallPage() {
  const [evt, setEvt] = useState<BIP | null>(null);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    setInstalled(window.matchMedia("(display-mode: standalone)").matches || !!(navigator as { standalone?: boolean }).standalone);
    const on = (e: Event) => { e.preventDefault(); setEvt(e as BIP); };
    const done = () => setInstalled(true);
    window.addEventListener("beforeinstallprompt", on);
    window.addEventListener("appinstalled", done);
    return () => { window.removeEventListener("beforeinstallprompt", on); window.removeEventListener("appinstalled", done); };
  }, []);

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-12">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-primary">Install</p>
        <h1 className="trip-heading mt-2 text-5xl">Put Roam on your home screen</h1>
        <p className="mt-3 text-muted-foreground">It opens like an app, full screen, and keeps your trip working when there's no signal. Nothing to download from an app store.</p>

        {installed ? (
          <p className="mt-6 flex items-center gap-2 rounded-xl border border-primary/40 bg-primary/10 p-4 text-sm font-semibold">
            <CheckCircle2 className="h-5 w-5 text-primary" /> Roam is already installed on this device.
          </p>
        ) : evt ? (
          <button onClick={async () => { await evt.prompt(); const r = await evt.userChoice; if (r.outcome === "accepted") setInstalled(true); setEvt(null); }}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-4 font-semibold text-primary-foreground">
            <Download className="h-5 w-5" /> Install now
          </button>
        ) : null}

        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          {GUIDES.map(([Icon, t, steps]) => (
            <section key={t} className="rounded-xl border border-border bg-card p-5">
              <h2 className="flex items-center gap-2 font-semibold"><Icon className="h-5 w-5 text-primary" /> {t}</h2>
              <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm text-muted-foreground">
                {steps.map((s) => <li key={s}>{s}</li>)}
              </ol>
            </section>
          ))}
        </div>

        <p className="mt-8 flex items-start gap-2 text-sm text-muted-foreground">
          <WifiOff className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
          Tip: open your trip once while you're online. Roam saves it so it works on the road, and syncs your changes when you're back in signal.
        </p>
      </main>
      <SiteFooter />
    </div>
  );
}
