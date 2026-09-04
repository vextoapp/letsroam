import { Link, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Home, Route as RouteIcon, Camera, UtensilsCrossed, ListChecks, MessageSquare, ShoppingCart, Wallet, Lock } from "lucide-react";
import { useCrew } from "@/lib/crew-context";
import { useTripRealtime } from "@/lib/trip-state";
import { lockSite } from "@/lib/gate.functions";
import type { ReactNode } from "react";

const NAV = [
  { to: "/", label: "Home", icon: Home },
  { to: "/itinerary", label: "Plan", icon: RouteIcon },
  { to: "/sights", label: "Sights", icon: Camera },
  { to: "/meals", label: "Food", icon: UtensilsCrossed },
  { to: "/checklists", label: "Lists", icon: ListChecks },
  { to: "/shop", label: "Shop", icon: ShoppingCart },
  { to: "/budget", label: "Budget", icon: Wallet },
  { to: "/notes", label: "Notes", icon: MessageSquare },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const { me, clear } = useCrew();
  const router = useRouter();
  const lock = useServerFn(lockSite);
  useTripRealtime();

  const handleLock = async () => {
    await lock({});
    clear();
    await router.invalidate();
    await router.navigate({ to: "/unlock", replace: true });
  };

  return (
    <div className="min-h-screen pb-24">
      <header className="sticky top-0 z-30 border-b border-border/60 bg-background/85 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3">
          <Link to="/" className="flex items-baseline gap-2">
            <span className="trip-heading text-xl text-primary">12 Apostles</span>
            <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              Boy Trip
            </span>
          </Link>
          <div className="flex items-center gap-2">
            <button
              onClick={clear}
              className="flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:border-primary/60 hover:text-foreground"
            >
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary/20 font-display text-[11px] text-primary">
                {me?.initials}
              </span>
              {me?.name}
            </button>
            <button
              onClick={handleLock}
              aria-label="Lock this device"
              title="Lock this device"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:border-primary/60 hover:text-foreground"
            >
              <Lock className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-5">{children}</main>

      <nav className="fixed bottom-0 left-0 right-0 z-30 border-t border-border/60 bg-background/95 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-stretch justify-between gap-0.5 overflow-x-auto px-1 pb-[env(safe-area-inset-bottom)]">
          {NAV.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              activeOptions={{ exact: to === "/" }}
              className="flex min-w-[3.1rem] flex-1 flex-col items-center gap-1 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground transition-colors"
              activeProps={{ className: "!text-primary" }}
            >
              <Icon className="h-5 w-5" strokeWidth={2} />
              {label}
            </Link>
          ))}
        </div>
      </nav>
    </div>
  );
}
