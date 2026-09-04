import { useCrew } from "@/lib/crew-context";
import { CREW, TRIP } from "@/lib/trip-data";
import { Button } from "@/components/ui/button";
import type { ReactNode } from "react";
import heroImg from "@/assets/twelve-apostles-hero.jpg";

export function CrewGate({ children }: { children: ReactNode }) {
  const { me, ready, setMe } = useCrew();

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  if (me) return <>{children}</>;

  return (
    <div className="relative flex min-h-screen flex-col justify-center overflow-hidden px-5 py-12">
      <img
        src={heroImg}
        alt="Twelve Apostles at sunset"
        width={1920}
        height={1088}
        className="absolute inset-0 h-full w-full object-cover opacity-30"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-background/70 via-background/85 to-background" />
      <div className="relative mx-auto w-full max-w-md">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-primary">
          {TRIP.dates}
        </p>
        <h1 className="trip-heading mt-2 text-5xl text-foreground">Who are you?</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Pick your name so the app knows whose boxes you're ticking. No passwords, ever.
        </p>
        <div className="mt-7 space-y-3">
          {CREW.map((c) => (
            <Button
              key={c.id}
              variant="secondary"
              onClick={() => setMe(c.id)}
              className="h-auto w-full justify-start gap-4 rounded-xl border border-border bg-card px-4 py-4 text-left hover:border-primary/60"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary/15 font-display text-lg text-primary">
                {c.initials}
              </span>
              <span className="min-w-0">
                <span className="block font-display text-xl uppercase">{c.name}</span>
                <span className="block truncate text-xs font-normal text-muted-foreground">
                  {c.role}
                </span>
              </span>
            </Button>
          ))}
        </div>
      </div>
    </div>
  );
}
