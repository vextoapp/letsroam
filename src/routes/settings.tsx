import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { CheckCircle2, ExternalLink, KeyRound, Lock, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { PROVIDERS, clearAiKey, loadAiKey, saveAiKey, type AiProvider } from "@/lib/ai-key";
import { testAiKey } from "@/lib/trips.functions";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/settings")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "Settings | Roam" },
      { name: "description", content: "Add your own OpenAI, Anthropic, Google Gemini, OpenRouter, DeepSeek, Qwen, Mistral, Grok or Groq key to keep planning trips with Roam." },
      { property: "og:title", content: "Roam settings" },
      { property: "og:description", content: "Bring your own AI key to plan unlimited group trips. It stays on your device." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:image", content: "https://fourboysandapostles.lovable.app/og-image.png" },
      { name: "twitter:image", content: "https://fourboysandapostles.lovable.app/og-image.png" },
    ],
  }),
  component: SettingsPage,
});

function SettingsPage() {
  const [provider, setProvider] = useState<AiProvider>("openai");
  const [key, setKey] = useState("");
  const [model, setModel] = useState("");
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const test = useServerFn(testAiKey);
  const p = PROVIDERS.find((x) => x.id === provider)!;

  useEffect(() => {
    const k = loadAiKey();
    if (k) {
      setProvider(k.provider);
      setKey(k.key);
      setModel(k.model ?? "");
      setSaved(true);
    }
  }, []);

  const save = async () => {
    setBusy(true);
    setErr("");
    const aiKey = { provider, key: key.trim(), model: model.trim() || undefined };
    try {
      await test({ data: { aiKey } });
      saveAiKey(aiKey);
      setSaved(true);
      toast.success("Key works and is saved on this device.");
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Couldn't check that key.");
    }
    setBusy(false);
  };

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="mx-auto max-w-xl px-5 py-12">
        <h1 className="trip-heading text-5xl">Settings</h1>
        <section className="mt-8 rounded-2xl border border-border bg-card p-5">
          <h2 className="flex items-center gap-2 text-lg font-semibold"><KeyRound className="h-5 w-5 text-primary" /> Your AI key</h2>
          <p className="mt-2 text-sm text-muted-foreground">Your first trip is planned on us. After that, Roam uses your own AI key to plan trips and remix days — you only pay your provider for what you use.</p>

          <div className="mt-5 grid grid-cols-2 gap-2">
            {PROVIDERS.filter((x) => x.featured).map((x) => (
              <button key={x.id} onClick={() => { setProvider(x.id); setSaved(false); }} className={cn("rounded-xl border p-3 text-left text-sm font-semibold", provider === x.id ? "border-primary bg-primary/15" : "border-border hover:border-primary/50")}>
                {x.label}
                {x.hint && <span className="block text-xs font-normal text-muted-foreground">{x.hint}</span>}
              </button>
            ))}
          </div>
          <p className="mt-4 text-xs uppercase tracking-widest text-muted-foreground">More providers</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {PROVIDERS.filter((x) => !x.featured).map((x) => (
              <button key={x.id} onClick={() => { setProvider(x.id); setSaved(false); }} className={cn("rounded-full border px-3 py-1.5 text-sm", provider === x.id ? "border-primary bg-primary/15 font-semibold" : "border-border hover:border-primary/50")}>
                {x.label}
              </button>
            ))}
          </div>

          <label className="mt-5 block text-sm font-medium" htmlFor="ai-key">API key</label>
          <input id="ai-key" type="password" autoComplete="off" value={key} onChange={(e) => { setKey(e.target.value); setSaved(false); }} placeholder={p.placeholder} className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2.5" />
          <a href={p.getKey} target="_blank" rel="noopener" className="mt-1 inline-flex items-center gap-1 text-xs text-primary underline">Get a {p.label} key <ExternalLink className="h-3 w-3" /></a>

          <label className="mt-4 block text-sm font-medium" htmlFor="ai-model">Model <span className="font-normal text-muted-foreground">(optional)</span></label>
          <input id="ai-model" value={model} onChange={(e) => { setModel(e.target.value); setSaved(false); }} placeholder={p.defaultModel} className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2.5" />

          {err && <p className="mt-3 text-sm text-destructive">{err}</p>}
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button disabled={busy || key.trim().length < 8} onClick={save} className="rounded-xl bg-primary px-5 py-2.5 font-semibold text-primary-foreground disabled:opacity-50">
              {busy ? "Checking…" : "Test & save key"}
            </button>
            {saved && <span className="flex items-center gap-1 text-sm text-primary"><CheckCircle2 className="h-4 w-4" /> Saved on this device</span>}
            {saved && (
              <button onClick={() => { clearAiKey(); setKey(""); setModel(""); setSaved(false); toast("Key removed from this device."); }} className="ml-auto flex items-center gap-1 text-sm text-muted-foreground hover:text-destructive">
                <Trash2 className="h-4 w-4" /> Remove key
              </button>
            )}
          </div>
          <p className="mt-5 flex gap-2 text-xs text-muted-foreground"><Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" /> Your key is stored only on this device. It's passed straight to {p.label} with each request and never saved or logged by Roam.</p>
        </section>
        {saved && <Link to="/new" className="mt-6 inline-block text-sm text-primary underline">Back to planning a trip →</Link>}
      </main>
      <SiteFooter />
    </div>
  );
}
