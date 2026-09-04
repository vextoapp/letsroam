import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Check, ChevronDown, MapPin, Search, ShoppingCart } from "lucide-react";
import { GROCERIES, GROCERY_NOTE } from "@/lib/trip-data";
import { CREW } from "@/lib/trip-data";
import { useCrew } from "@/lib/crew-context";
import {
  checkKey,
  money,
  useAddExpense,
  useChecks,
  usePriceMap,
  useSetItemPrice,
  useToggleCheck,
} from "@/lib/trip-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const LIST = "groceries";

export const Route = createFileRoute("/_gated/shop")({
  head: () => ({
    meta: [
      { title: "Grocery Shop Mode | Boy Trip HQ" },
      {
        name: "description",
        content:
          "In-store shopping mode for the Twelve Apostles trip: tick items off the aisle by aisle, see exactly what's left to buy and track the trolley total live.",
      },
      { property: "og:title", content: "Grocery Shop Mode" },
      {
        property: "og:description",
        content: "Tick, filter and price the trip grocery list live while we're in the supermarket.",
      },
    ],
  }),
  component: ShopPage,
});

const CANBERRA_MAPS =
  "https://www.google.com/maps/search/?api=1&query=Supermarket+Canberra+ACT";

function ShopPage() {
  const { me } = useCrew();
  const { data: checkRows } = useChecks();
  const toggle = useToggleCheck();
  const prices = usePriceMap(LIST);
  const setPrice = useSetItemPrice();
  const addExpense = useAddExpense();

  const [query, setQuery] = useState("");
  const [remainingOnly, setRemainingOnly] = useState(false);
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const [pushed, setPushed] = useState(false);

  const doneBy = useMemo(() => {
    const map = new Map<string, string>();
    for (const row of checkRows ?? []) {
      if (row.list_key === LIST) map.set(row.item_id, row.done_by);
    }
    return map;
  }, [checkRows]);

  const allItems = GROCERIES.flatMap((s) => s.items);
  const doneCount = allItems.filter((i) => doneBy.has(i)).length;
  const remaining = allItems.length - doneCount;
  const trolleyCents = allItems
    .filter((i) => doneBy.has(i))
    .reduce((s, i) => s + (prices.get(i) ?? 0), 0);
  const pricedCount = allItems.filter((i) => doneBy.has(i) && prices.get(i)).length;

  const q = query.trim().toLowerCase();

  const sections = GROCERIES.map((s) => {
    const items = s.items
      .filter((i) => (q ? i.toLowerCase().includes(q) : true))
      .filter((i) => (remainingOnly ? !doneBy.has(i) : true))
      .slice()
      .sort((a, b) => Number(doneBy.has(a)) - Number(doneBy.has(b)));
    return { ...s, visible: items, left: s.items.filter((i) => !doneBy.has(i)).length };
  }).filter((s) => s.visible.length > 0);

  return (
    <div className="space-y-5">
      <header>
        <h1 className="trip-heading text-3xl">Grocery shop</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Shop mode — split the aisles, ticks sync live so nobody buys the marshmallows twice.
        </p>
      </header>

      {/* Trolley summary */}
      <section className="rounded-2xl border border-border bg-card p-4">
        <div className="flex items-center gap-2">
          <ShoppingCart className="h-4 w-4 text-primary" />
          <h2 className="font-display text-xl uppercase">Trolley</h2>
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2 text-center">
          <div className="rounded-xl bg-secondary/60 py-3">
            <div className="font-display text-2xl leading-none text-primary">{remaining}</div>
            <div className="mt-1 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
              Still to buy
            </div>
          </div>
          <div className="rounded-xl bg-secondary/60 py-3">
            <div className="font-display text-2xl leading-none">{doneCount}</div>
            <div className="mt-1 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
              In trolley
            </div>
          </div>
          <div className="rounded-xl bg-secondary/60 py-3">
            <div className="font-display text-2xl leading-none">{money(trolleyCents)}</div>
            <div className="mt-1 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
              Priced so far
            </div>
          </div>
        </div>
        <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-secondary">
          <div
            className="h-full rounded-full bg-primary transition-all"
            style={{ width: `${(doneCount / allItems.length) * 100}%` }}
          />
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          {GROCERY_NOTE} Prices are optional — add them as you go to build the trolley total (
          {pricedCount}/{doneCount || 0} priced).
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button variant="secondary" size="sm" asChild>
            <a href={CANBERRA_MAPS} target="_blank" rel="noreferrer">
              <MapPin className="mr-1.5 h-4 w-4" /> Supermarkets nearby
            </a>
          </Button>
          <Button
            size="sm"
            disabled={trolleyCents <= 0 || !me || pushed || addExpense.isPending}
            onClick={() =>
              me &&
              addExpense.mutate(
                {
                  dayId: "prep",
                  category: "groceries",
                  label: `Grocery run (${pricedCount} items)`,
                  amountCents: trolleyCents,
                  paidBy: me.id,
                },
                { onSuccess: () => setPushed(true) },
              )
            }
          >
            {pushed ? "Added to budget ✓" : `Send ${money(trolleyCents)} to budget`}
          </Button>
        </div>
      </section>

      {/* Controls */}
      <section className="space-y-2">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Find an item in the aisle…"
            className="pl-9"
          />
        </div>
        <button
          onClick={() => setRemainingOnly((v) => !v)}
          className={cn(
            "w-full rounded-full border px-4 py-2 text-xs font-semibold uppercase tracking-wider transition-colors",
            remainingOnly
              ? "border-primary bg-primary/15 text-primary"
              : "border-border bg-card text-muted-foreground",
          )}
        >
          {remainingOnly ? "Showing only what's left" : "Show only what's left to buy"}
        </button>
      </section>

      {sections.length === 0 && (
        <p className="rounded-2xl border border-border bg-card p-6 text-center text-sm text-muted-foreground">
          {remainingOnly && !q
            ? "Trolley complete — everything on the list is ticked off. 🎉"
            : "Nothing matches that search."}
        </p>
      )}

      {sections.map((section) => {
        const isCollapsed = collapsed[section.id];
        return (
          <section key={section.id} className="rounded-2xl border border-border bg-card p-4">
            <button
              className="flex w-full items-center justify-between gap-3 text-left"
              onClick={() => setCollapsed((c) => ({ ...c, [section.id]: !c[section.id] }))}
            >
              <div>
                <h2 className="font-display text-xl uppercase leading-tight">{section.title}</h2>
                <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
                  {section.left === 0 ? "All done" : `${section.left} left to buy`}
                </p>
              </div>
              <ChevronDown
                className={cn(
                  "h-5 w-5 shrink-0 text-muted-foreground transition-transform",
                  isCollapsed && "-rotate-90",
                )}
              />
            </button>

            {!isCollapsed && (
              <div className="mt-3 divide-y divide-border/50">
                {section.visible.map((item) => {
                  const who = doneBy.get(item);
                  const done = Boolean(who);
                  return (
                    <div key={item} className="flex items-center gap-3 py-1">
                      <button
                        type="button"
                        onClick={() =>
                          me &&
                          toggle.mutate({
                            listKey: LIST,
                            itemId: item,
                            owner: null,
                            done: !done,
                            doneBy: me.id,
                          })
                        }
                        className="flex min-h-11 flex-1 items-center gap-3 text-left"
                      >
                        <span
                          className={cn(
                            "flex h-6 w-6 shrink-0 items-center justify-center rounded-md border transition-colors",
                            done
                              ? "border-primary bg-primary text-primary-foreground"
                              : "border-input",
                          )}
                        >
                          {done && <Check className="h-4 w-4" strokeWidth={3} />}
                        </span>
                        <span className="min-w-0">
                          <span
                            className={cn(
                              "block text-sm leading-snug",
                              done && "text-muted-foreground line-through",
                            )}
                          >
                            {item}
                          </span>
                          {who && (
                            <span className="block text-[10px] uppercase tracking-wider text-primary/80">
                              {CREW.find((c) => c.id === who)?.name ?? who} grabbed it
                            </span>
                          )}
                        </span>
                      </button>
                      <PriceInput
                        item={item}
                        cents={prices.get(item) ?? null}
                        onSave={(cents) =>
                          me && setPrice.mutate({ listKey: LIST, itemId: item, cents, setBy: me.id })
                        }
                      />
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}

function PriceInput({
  item,
  cents,
  onSave,
}: {
  item: string;
  cents: number | null;
  onSave: (cents: number | null) => void;
}) {
  const [value, setValue] = useState(cents ? (cents / 100).toFixed(2) : "");

  const commit = () => {
    const parsed = parseFloat(value);
    const next = Number.isFinite(parsed) && parsed > 0 ? Math.round(parsed * 100) : null;
    if (next !== cents) onSave(next);
    setValue(next ? (next / 100).toFixed(2) : "");
  };

  return (
    <input
      aria-label={`Price for ${item}`}
      value={value}
      inputMode="decimal"
      placeholder="$"
      onChange={(e) => setValue(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
      className="h-9 w-16 shrink-0 rounded-md border border-input bg-background px-2 text-right text-sm text-foreground placeholder:text-muted-foreground/60"
    />
  );
}
