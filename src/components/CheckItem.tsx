import { Check } from "lucide-react";
import { CREW } from "@/lib/trip-data";
import { useCrew } from "@/lib/crew-context";
import { checkKey, useChecks, useToggleCheck, type CheckRow } from "@/lib/trip-state";
import { cn } from "@/lib/utils";

export function useCheckMap() {
  const { data } = useChecks();
  const map = new Map<string, CheckRow>();
  for (const row of data ?? []) map.set(row.key, row);
  return map;
}

export function countDone(
  map: Map<string, CheckRow>,
  listKey: string,
  items: string[],
  owner?: string | null,
) {
  return items.filter((item) => map.has(checkKey(listKey, item, owner))).length;
}

function shortName(id: string) {
  return CREW.find((c) => c.id === id)?.name ?? id;
}

export function CheckItem({
  listKey,
  item,
  label,
  owner,
  className,
}: {
  listKey: string;
  item: string;
  label?: string;
  owner?: string | null;
  className?: string;
}) {
  const { me } = useCrew();
  const map = useCheckMap();
  const toggle = useToggleCheck();
  const row = map.get(checkKey(listKey, item, owner));
  const done = Boolean(row);

  return (
    <button
      type="button"
      onClick={() =>
        me &&
        toggle.mutate({ listKey, itemId: item, owner: owner ?? null, done: !done, doneBy: me.id })
      }
      className={cn(
        "flex w-full items-start gap-3 rounded-lg border border-transparent px-2 py-2 text-left transition-colors hover:border-border hover:bg-secondary/40",
        className,
      )}
    >
      <span
        className={cn(
          "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors",
          done ? "border-primary bg-primary text-primary-foreground" : "border-input",
        )}
      >
        {done && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
      </span>
      <span className="min-w-0 flex-1">
        <span
          className={cn(
            "block text-sm leading-snug",
            done && "text-muted-foreground line-through decoration-primary/60",
          )}
        >
          {item}
        </span>
        {row && (
          <span className="mt-0.5 block text-[11px] text-primary/80">
            ticked by {shortName(row.done_by)}
          </span>
        )}
      </span>
    </button>
  );
}

export function ProgressBar({ done, total }: { done: number; total: number }) {
  const pct = total === 0 ? 0 : Math.round((done / total) * 100);
  return (
    <div className="flex items-center gap-3">
      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-secondary">
        <div
          className="h-full rounded-full bg-primary transition-all duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="shrink-0 font-display text-sm text-muted-foreground">
        {done}/{total}
      </span>
    </div>
  );
}
