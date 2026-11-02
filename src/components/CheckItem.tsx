import { Check } from "lucide-react";
import { useTripCtx } from "@/lib/trip-context";
import { cn } from "@/lib/utils";

export function useCheckMap() {
  const { bundle } = useTripCtx();
  return new Map(bundle.checks.map((c) => [c.item_key, c]));
}

export function CheckItem({ itemKey, label, sub, className }: { itemKey: string; label: string; sub?: string; className?: string }) {
  const { me, op } = useTripCtx();
  const row = useCheckMap().get(itemKey);
  const done = Boolean(row);
  return (
    <button
      type="button"
      onClick={() => op({ op: "check", key: itemKey, done: !done, by: me })}
      className={cn("flex w-full items-start gap-3 rounded-lg border border-transparent px-2 py-2 text-left transition-colors hover:border-border hover:bg-secondary/40", className)}
    >
      <span className={cn("mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors", done ? "border-primary bg-primary text-primary-foreground" : "border-input")}>
        {done && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
      </span>
      <span className="min-w-0 flex-1">
        <span className={cn("block text-sm leading-snug", done && "text-muted-foreground line-through decoration-primary/60")}>{label}</span>
        {sub && <span className="block text-xs text-muted-foreground">{sub}</span>}
        {row && <span className="mt-0.5 block text-[11px] text-primary/80">ticked by {row.done_by}</span>}
      </span>
    </button>
  );
}

export function ProgressBar({ done, total }: { done: number; total: number }) {
  const pct = total === 0 ? 0 : Math.round((done / total) * 100);
  return (
    <div className="flex items-center gap-3">
      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-secondary">
        <div className="h-full rounded-full bg-primary transition-all duration-500" style={{ width: `${pct}%` }} />
      </div>
      <span className="shrink-0 font-display text-sm text-muted-foreground">
        {done}/{total}
      </span>
    </div>
  );
}

export function Card({ children, className }: { children: React.ReactNode; className?: string | undefined }) {
  return <div className={cn("rounded-xl border border-border bg-card p-4", className)}>{children}</div>;
}

export function SectionTitle({ children, kicker }: { children: React.ReactNode; kicker?: string }) {
  return (
    <div className="mb-3">
      {kicker && <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-primary">{kicker}</p>}
      <h2 className="trip-heading text-3xl">{children}</h2>
    </div>
  );
}
