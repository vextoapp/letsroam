import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { Lock } from "lucide-react";
import { unlockSite } from "@/lib/gate.functions";
import { Button } from "@/components/ui/button";
import { TRIP } from "@/lib/trip-data";
import heroImg from "@/assets/twelve-apostles-hero.jpg";

export const Route = createFileRoute("/unlock")({
  head: () => ({
    meta: [
      { title: "Enter password | Boy Trip HQ" },
      {
        name: "description",
        content: "This trip planner is private. Enter the crew password to open the plan.",
      },
      { property: "og:title", content: "Boy Trip HQ is private" },
      { property: "og:description", content: "Password required to view this trip plan." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Unlock,
});

function Unlock() {
  const router = useRouter();
  const unlock = useServerFn(unlockSite);
  const [password, setPassword] = useState("");
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(false);
    try {
      const { ok } = await unlock({ data: { password } });
      if (ok) {
        await router.invalidate();
        await router.navigate({ to: "/" });
        return;
      }
      setError(true);
      setPassword("");
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="relative flex min-h-screen flex-col justify-center overflow-hidden px-5 py-12">
      <img
        src={heroImg}
        alt="Twelve Apostles at sunset"
        width={1920}
        height={1088}
        className="absolute inset-0 h-full w-full object-cover opacity-25"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-background/75 via-background/90 to-background" />

      <div className="relative mx-auto w-full max-w-sm">
        <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-primary/15 text-primary">
          <Lock className="h-5 w-5" />
        </span>
        <p className="mt-5 text-xs font-semibold uppercase tracking-[0.25em] text-primary">
          {TRIP.dates}
        </p>
        <h1 className="trip-heading mt-2 text-5xl text-foreground">Crew only</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          This plan is private. Enter the password the crew shared to open the app.
        </p>

        <form onSubmit={onSubmit} className="mt-7 space-y-3">
          <input
            name="password"
            type="password"
            autoComplete="current-password"
            autoFocus
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            aria-label="Password"
            className="h-12 w-full rounded-xl border border-border bg-card px-4 text-base text-foreground outline-none placeholder:text-muted-foreground focus:border-primary/70"
          />
          {error && (
            <p role="alert" className="text-sm text-destructive">
              Incorrect password. Try again.
            </p>
          )}
          <Button type="submit" disabled={busy || !password} className="h-12 w-full rounded-xl text-base">
            {busy ? "Checking…" : "Enter"}
          </Button>
        </form>
      </div>
    </div>
  );
}
