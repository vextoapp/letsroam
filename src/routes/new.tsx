import { loadAiKey, deviceId } from "@/lib/ai-key";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, KeyRound, Map, X } from "lucide-react";
import { createTrip } from "@/lib/trips.functions";
import { VIBES, type TripBrief } from "@/lib/plan-schema";
import { saveTrip } from "@/lib/trip-client";
import { track } from "@/lib/lighthouse";
import { cn } from "@/lib/utils";
import { shareTags, breadcrumb } from "@/lib/seo";

export const Route = createFileRoute("/new")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "Plan a trip | Roam Vibe Builder" },
      { name: "description", content: "Answer a few fun questions and Roam drafts your entire group trip." },
      { property: "og:title", content: "Plan a trip with the Roam Vibe Builder" },
      { property: "og:description", content: "Pick a vibe, add your crew and let AI plan the trip." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      ...shareTags("/new").meta,
    ],
    links: shareTags("/new").links,
    scripts: [breadcrumb("Plan a trip", "/new")],
  }),
  component: NewTrip,
});

const DIETS = ["Halal", "Vegetarian", "Vegan", "Gluten-free", "No pork", "Nut allergy"];
const TRANSPORT = ["Road trip (car)", "Flights + hire car", "Train", "Campervan", "On foot / bikes"];
const STAY = ["Camping", "Motel / hotel", "Airbnb / cabin", "Mix it up"];
const STAGES = ["Reading the vibe", "Mapping the route", "Timing the stops", "Writing the menu", "Building the grocery list", "Handing out roles", "Checking the weather for packing", "Adding the finishing touches"];

const blank: TripBrief = { from: "", to: "", surprise: false, startDate: "", endDate: "", members: [], budget: "comfort", dietary: [], transport: TRANSPORT[0]!, stay: STAY[0]!, vibe: "chill", pace: 3, rhythm: "balanced", notes: "" };

function NewTrip() {
  const [b, setB] = useState<TripBrief>(blank);
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [stage, setStage] = useState(0);
  const [slow, setSlow] = useState(false);
  const [needsKey, setNeedsKey] = useState(false);
  const create = useServerFn(createTrip);
  const navigate = useNavigate();
  const set = <K extends keyof TripBrief>(k: K, v: TripBrief[K]) => setB((p) => ({ ...p, [k]: v }));

  useEffect(() => {
    const d = sessionStorage.getItem("roam:draft");
    if (!d) return;
    sessionStorage.removeItem("roam:draft");
    try { setB(JSON.parse(d)); setStep(steps.length - 1); } catch { /* ignore */ }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!busy) return;
    setSlow(false);
    const t = setInterval(() => setStage((s) => Math.min(s + 1, STAGES.length - 1)), 7000);
    const sl = setTimeout(() => setSlow(true), 75000);
    return () => {
      clearInterval(t);
      clearTimeout(sl);
    };
  }, [busy]);

  const addMember = () => {
    const n = name.trim();
    if (n && !b.members.includes(n)) set("members", [...b.members, n]);
    setName("");
  };

  const steps = [
    {
      title: "Where to?",
      ok: !!b.from && (b.surprise || !!b.to),
      body: (
        <>
          <Field label="Starting from"><input className={inputCls} value={b.from} onChange={(e) => set("from", e.target.value)} placeholder="e.g. Canberra" aria-label="Starting from" /></Field>
          <Field label="Heading to"><input className={inputCls} disabled={b.surprise} value={b.surprise ? "🎁 Surprise me" : b.to} onChange={(e) => set("to", e.target.value)} placeholder="e.g. Great Ocean Road" aria-label="Heading to" /></Field>
          <Toggle on={b.surprise} onClick={() => set("surprise", !b.surprise)}>🎁 Surprise me: let Roam pick</Toggle>
        </>
      ),
    },
    {
      title: "When?",
      ok: !!b.startDate && !!b.endDate && b.endDate >= b.startDate,
      body: (
        <div className="grid grid-cols-2 gap-3">
          <Field label="Leave"><input type="date" className={inputCls} aria-label="Leave date" value={b.startDate} onChange={(e) => set("startDate", e.target.value)} /></Field>
          <Field label="Back"><input type="date" className={inputCls} aria-label="Return date" value={b.endDate} min={b.startDate} onChange={(e) => set("endDate", e.target.value)} /></Field>
        </div>
      ),
    },
    {
      title: "Who's coming?",
      ok: b.members.length > 0,
      body: (
        <>
          <form onSubmit={(e) => { e.preventDefault(); addMember(); }} className="flex gap-2">
            <input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} placeholder="Add a name, press Enter" aria-label="Crew member name" data-enter-own="1" />
            <button className="rounded-lg bg-secondary px-4 font-semibold">Add</button>
          </form>
          <div className="flex flex-wrap gap-2">
            {b.members.map((m) => (
              <span key={m} className="flex items-center gap-1 rounded-full bg-primary/15 px-3 py-1 text-sm text-primary">
                {m}
                <button aria-label={`Remove ${m}`} onClick={() => set("members", b.members.filter((x) => x !== m))}><X className="h-3 w-3" /></button>
              </span>
            ))}
          </div>
        </>
      ),
    },
    {
      title: "Pick the vibe",
      ok: true,
      body: (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {VIBES.map((v) => (
            <button key={v.id} onClick={() => set("vibe", v.id)} className={cn("rounded-xl border p-4 text-left transition-all", b.vibe === v.id ? "scale-[1.02] border-primary bg-primary/15" : "border-border bg-card hover:border-primary/50")}>
              <span className="text-3xl">{v.emoji}</span>
              <span className="trip-heading mt-2 block text-xl">{v.label}</span>
              <span className="text-xs text-muted-foreground">{v.blurb}</span>
            </button>
          ))}
        </div>
      ),
    },
    {
      title: "Tune it",
      ok: true,
      body: (
        <>
          <Field label={`Pace: ${["", "Snail mode", "Easy", "Balanced", "Busy", "Packed to the minute"][b.pace]}`}>
            <input type="range" min={1} max={5} value={b.pace} onChange={(e) => set("pace", Number(e.target.value))} className="w-full accent-[var(--primary)]" />
          </Field>
          <Field label="Budget">
            <Chips options={["shoestring", "comfort", "splurge"]} value={[b.budget]} onPick={(v) => set("budget", v as TripBrief["budget"])} />
          </Field>
          <Field label="Daily rhythm">
            <Chips options={["early", "balanced", "night"]} labels={{ early: "🌅 Early birds", balanced: "☀️ Balanced", night: "🦉 Night owls" }} value={[b.rhythm]} onPick={(v) => set("rhythm", v as TripBrief["rhythm"])} />
          </Field>
        </>
      ),
    },
    {
      title: "Logistics",
      ok: true,
      body: (
        <>
          <Field label="Getting around"><Chips options={TRANSPORT} value={[b.transport]} onPick={(v) => set("transport", v)} /></Field>
          <Field label="Sleeping"><Chips options={STAY} value={[b.stay]} onPick={(v) => set("stay", v)} /></Field>
          <Field label="Food needs"><Chips options={DIETS} value={b.dietary} onPick={(v) => set("dietary", b.dietary.includes(v) ? b.dietary.filter((x) => x !== v) : [...b.dietary, v])} /></Field>
          <Field label="Anything else?"><textarea className={inputCls} rows={3} value={b.notes} onChange={(e) => set("notes", e.target.value)} placeholder="Must-sees, things to avoid, someone's birthday…" /></Field>
        </>
      ),
    },
  ];

  const go = async () => {
    setBusy(true);
    setErr("");
    setStage(0);
    try {
      const res = await create({ data: { brief: b, aiKey: loadAiKey() ?? undefined, deviceId: deviceId() } });
      if (res.needsKey) {
        sessionStorage.setItem("roam:draft", JSON.stringify(b));
        setNeedsKey(true);
        setBusy(false);
        return;
      }
      localStorage.setItem(`roam:code:${res.id}`, res.code);
      saveTrip({ id: res.id, title: res.title, destination: res.destination, start: b.startDate, end: b.endDate });
      track("trip_created");
      await navigate({ to: "/t/$tripId", params: { tripId: res.id } });
    } catch (e) {
      const msg = e instanceof Error ? e.message : "";
      setErr(msg && !/fetch|network|\[object/i.test(msg) ? msg : "Couldn't finish planning. Check your connection. Your answers are still here.");
      setBusy(false);
    }
  };

  if (busy) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
        <div className="relative h-24 w-24">
          <div className="absolute inset-0 animate-ping rounded-full bg-primary/20" />
          <div className="absolute inset-3 flex items-center justify-center rounded-full bg-primary text-4xl">{VIBES.find((v) => v.id === b.vibe)?.emoji}</div>
        </div>
        <h1 className="trip-heading mt-8 text-4xl">Planning your trip</h1>
        <ul className="mt-6 space-y-2 text-left">
          {STAGES.map((s, i) => (
            <li key={s} className={cn("flex items-center gap-2 text-sm transition-opacity", i > stage ? "opacity-25" : i === stage ? "text-primary" : "text-muted-foreground")}>
              <span>{i < stage ? "✓" : i === stage ? "●" : "○"}</span> {s}
            </li>
          ))}
        </ul>
        <p className="mt-6 text-xs text-muted-foreground">This usually takes under a minute. Keep this screen open.</p>
        {slow && <p className="mt-2 text-xs text-muted-foreground">Still going. Big trips take a little longer. Your answers are saved if anything goes wrong.</p>}
      </div>
    );
  }

  if (needsKey) {
    return (
      <div className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center px-6 text-center">
        <KeyRound className="h-10 w-10 text-primary" />
        <h1 className="trip-heading mt-6 text-4xl">You've used your free plan</h1>
        <p className="mt-3 text-muted-foreground">Every device gets one trip planned on us. To keep planning, add your own AI key from OpenAI, Anthropic, Google Gemini, OpenRouter, DeepSeek, Qwen, Mistral, Grok or Groq. It stays on this device and your answers here are kept.</p>
        <Link to="/settings" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 font-semibold text-primary-foreground">Add my AI key</Link>
        <button onClick={() => setNeedsKey(false)} className="mt-3 text-sm text-muted-foreground underline">Back to my answers</button>
      </div>
    );
  }

  const cur = steps[step]!;
  const last = step === steps.length - 1;
  return (
    <div className="mx-auto flex min-h-screen max-w-xl flex-col px-5 py-6 sm:min-h-0 sm:py-16">
      <div className="flex items-center justify-between">
        <Link to="/" className="text-sm text-muted-foreground">✕ Cancel</Link>
        <span className="text-xs text-muted-foreground">{step + 1} / {steps.length}</span>
      </div>
      <div className="mt-3 h-1 overflow-hidden rounded-full bg-secondary">
        <div className="h-full bg-primary transition-all" style={{ width: `${((step + 1) / steps.length) * 100}%` }} />
      </div>
      <h1 className="trip-heading mt-8 text-5xl">{cur.title}</h1>
      <div
        key={step}
        className="mt-6 space-y-4 animate-in fade-in slide-in-from-right-4"
        onKeyDown={(e) => {
          if (e.key === "Enter" && !(e.target instanceof HTMLTextAreaElement) && !(e.target as HTMLElement).dataset["enterOwn"] && cur.ok && !last) {
            e.preventDefault();
            setStep(step + 1);
          }
        }}
      >
        {cur.body}
      </div>
      {err && (
        <div role="alert" className="mt-4 rounded-lg bg-destructive/20 p-3 text-sm">
          <p>{err}</p>
          {last && <button onClick={() => void go()} className="mt-2 font-semibold underline">Try again</button>}
        </div>
      )}
      <div className="sticky bottom-0 mt-8 flex gap-2 bg-background py-4 sm:static">
        {step > 0 && (
          <button onClick={() => setStep(step - 1)} className="rounded-xl border border-border px-4" aria-label="Back"><ArrowLeft className="h-5 w-5" /></button>
        )}
        <button
          disabled={!cur.ok}
          onClick={() => (last ? void go() : setStep(step + 1))}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary py-4 font-semibold text-primary-foreground disabled:opacity-40"
        >
          {last ? (<><Map className="h-5 w-5" /> Plan it</>) : (<>Next <ArrowRight className="h-5 w-5" /></>)}
        </button>
      </div>
    </div>
  );
}

const inputCls = "w-full rounded-lg border border-input bg-card px-3 py-3 outline-none focus:border-primary disabled:opacity-60";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="block space-y-1.5" role="group" aria-label={label}>
      <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{label}</span>
      {children}
    </div>
  );
}

function Toggle({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" onClick={onClick} className={cn("w-full rounded-xl border p-3 text-left text-sm", on ? "border-primary bg-primary/15" : "border-border bg-card")}>
      {children}
    </button>
  );
}

function Chips({ options, value, onPick, labels }: { options: string[]; value: string[]; onPick: (v: string) => void; labels?: Record<string, string> }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button type="button" key={o} onClick={() => onPick(o)} className={cn("rounded-full border px-3 py-1.5 text-sm capitalize", value.includes(o) ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card")}>
          {labels?.[o] ?? o}
        </button>
      ))}
    </div>
  );
}
