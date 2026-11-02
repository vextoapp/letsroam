import { createFileRoute, Link, Outlet, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Home, Route as RouteIcon, Radio, UtensilsCrossed, ListChecks, Wallet, BookOpen, WifiOff, KeyRound } from "lucide-react";
import { joinTrip } from "@/lib/trips.functions";
import { saveTrip, tripQueryKey, type TripState, useMe, useTrip, useTripOps } from "@/lib/trip-client";
import { TripContext } from "@/lib/trip-context";

export const Route = createFileRoute("/t/$tripId")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Your trip | Roam" },
      { name: "description", content: "A shared group trip plan on Roam." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "You're invited on a trip | Roam" },
      { property: "og:description", content: "Open the link and enter the trip code to join the crew." },
    ],
  }),
  component: TripLayout,
});

const NAV = [
  { to: "/t/$tripId", label: "Home", icon: Home, exact: true },
  { to: "/t/$tripId/plan", label: "Plan", icon: RouteIcon },
  { to: "/t/$tripId/live", label: "Live", icon: Radio },
  { to: "/t/$tripId/food", label: "Food", icon: UtensilsCrossed },
  { to: "/t/$tripId/lists", label: "Lists", icon: ListChecks },
  { to: "/t/$tripId/budget", label: "Money", icon: Wallet },
  { to: "/t/$tripId/recap", label: "Story", icon: BookOpen },
] as const;

function TripLayout() {
  const { tripId } = Route.useParams();
  const q = useTrip(tripId);
  const op = useTripOps(tripId);
  const { me, setMe } = useMe(tripId);

  const d: TripState | undefined = q.data;
  const ready = d?.status === "ready" ? (d as Extract<TripState, { status: "ready" }>) : null;
  useEffect(() => {
    const p = ready?.bundle.trip.plan;
    const b = ready?.bundle.trip.brief;
    if (p && b) saveTrip({ id: tripId, title: p.title, destination: p.destination, start: b.startDate, end: b.endDate });
  }, [ready, tripId]);

  if (q.isLoading) return <Splash text="Loading your trip…" />;
  if (q.isError) return <Splash text="Couldn't open this trip. Check your connection and try again." />;
  if (q.data?.status === "locked") return <CodeGate tripId={tripId} />;
  if (!ready || !ready.bundle.trip.plan) return <Splash text="This trip has no plan yet." />;

  const { bundle } = ready;
  const plan = bundle.trip.plan!;
  const members = bundle.trip.brief.members;

  if (!me || !members.includes(me)) {
    return (
      <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6 py-10">
        <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-primary">{plan.destination}</p>
        <h1 className="trip-heading mt-1 text-5xl">{plan.title}</h1>
        <p className="mt-3 text-muted-foreground">Who are you? Your ticks and votes go under this name on this device.</p>
        <div className="mt-6 grid gap-2">
          {members.map((m) => {
            const role = plan.roles.find((r) => r.member === m);
            return (
              <button key={m} onClick={() => setMe(m)} className="flex items-center gap-3 rounded-xl border border-border bg-card p-4 text-left transition-colors hover:border-primary">
                <span className="text-2xl">{role?.emoji ?? "🧳"}</span>
                <span>
                  <span className="block font-semibold">{m}</span>
                  {role && <span className="text-xs text-muted-foreground">{role.role}</span>}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <TripContext.Provider value={{ tripId, bundle, plan, me, offline: ready.offline, op, setMe }}>
      <div className="min-h-screen pb-24">
        <header className="sticky top-0 z-30 border-b border-border/60 bg-background/85 backdrop-blur">
          <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3">
            <Link to="/" className="min-w-0">
              <span className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">Roam</span>
              <span className="trip-heading block truncate text-xl text-primary">{plan.title}</span>
            </Link>
            <div className="flex items-center gap-2">
              {ready.offline && (
                <span className="flex items-center gap-1 rounded-full bg-destructive/20 px-2 py-1 text-[10px] font-semibold uppercase text-destructive-foreground">
                  <WifiOff className="h-3 w-3" /> Offline
                </span>
              )}
              <button onClick={() => setMe(null)} className="rounded-full border border-border bg-card px-3 py-1.5 text-xs text-muted-foreground hover:text-foreground">
                {me}
              </button>
            </div>
          </div>
        </header>
        <main className="mx-auto max-w-3xl px-4 py-5">
          <Outlet />
        </main>
        <nav className="fixed bottom-0 left-0 right-0 z-30 border-t border-border/60 bg-background/95 backdrop-blur">
          <div className="mx-auto flex max-w-3xl justify-between px-1 pb-[env(safe-area-inset-bottom)]">
            {NAV.map(({ to, label, icon: Icon, ...rest }) => (
              <Link
                key={to}
                to={to}
                params={{ tripId }}
                activeOptions={{ exact: "exact" in rest }}
                className="flex flex-1 flex-col items-center gap-1 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground"
                activeProps={{ className: "!text-primary" }}
              >
                <Icon className="h-5 w-5" />
                {label}
              </Link>
            ))}
          </div>
        </nav>
      </div>
    </TripContext.Provider>
  );
}

function Splash({ text }: { text: string }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
      <div className="h-10 w-10 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      <p className="text-muted-foreground">{text}</p>
      <Link to="/" className="text-sm text-primary underline">Back to my trips</Link>
    </div>
  );
}

function CodeGate({ tripId }: { tripId: string }) {
  const join = useServerFn(joinTrip);
  const qc = useQueryClient();
  const router = useRouter();
  const [code, setCode] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const c = new URLSearchParams(window.location.search).get("code");
    if (c) setCode(c.toUpperCase());
  }, []);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErr("");
    const res = await join({ data: { tripId, code } }).catch(() => ({ ok: false as const }));
    setBusy(false);
    if (!res.ok) return setErr("That code doesn't match this trip.");
    await qc.invalidateQueries({ queryKey: tripQueryKey(tripId) });
    await router.invalidate();
  };
  return (
    <form onSubmit={submit} className="mx-auto flex min-h-screen max-w-sm flex-col justify-center px-6">
      <KeyRound className="h-10 w-10 text-primary" />
      <h1 className="trip-heading mt-4 text-5xl">Enter trip code</h1>
      <p className="mt-2 text-muted-foreground">Ask whoever shared this link for the 6-character code.</p>
      <input
        value={code}
        onChange={(e) => setCode(e.target.value.toUpperCase().slice(0, 6))}
        aria-label="Trip code"
        placeholder="ABC123"
        className="mt-6 rounded-xl border border-input bg-card px-4 py-4 text-center font-display text-4xl tracking-[0.4em] outline-none focus:border-primary"
      />
      {err && <p role="alert" className="mt-2 text-sm text-destructive">{err}</p>}
      <button disabled={code.length < 6 || busy} className="mt-4 rounded-xl bg-primary py-3 font-semibold text-primary-foreground disabled:opacity-50">
        {busy ? "Checking…" : "Join the trip"}
      </button>
    </form>
  );
}
