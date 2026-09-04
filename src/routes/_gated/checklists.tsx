import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Check, Info, ShoppingCart, Snowflake } from "lucide-react";
import {
  COLD_WARNING,
  CREW,
  CREW_LISTS,
  GROCERIES,
  GROCERY_NOTE,
  PERSONAL_PACKING,
  SLEEPING_NOTE,
} from "@/lib/trip-data";
import { useCrew } from "@/lib/crew-context";
import { CheckItem, ProgressBar, countDone, useCheckMap } from "@/components/CheckItem";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_gated/checklists")({
  head: () => ({
    meta: [
      { title: "Gear, Groceries & Packing Checklists | Boy Trip HQ" },
      {
        name: "description",
        content:
          "Shared crew duties, the Canberra grocery run and each person's cold-weather packing list — ticked off live by all four of us.",
      },
      { property: "og:title", content: "Gear, Groceries & Packing Checklists" },
      {
        property: "og:description",
        content: "Who brings what, what to buy, and what to pack for 5–8°C nights on the coast.",
      },
    ],
  }),
  component: Checklists,
});

function Checklists() {
  return (
    <div className="space-y-5">
      <header>
        <h1 className="trip-heading text-3xl">Checklists</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Every tick is shared instantly — anyone can help tick anyone's list.
        </p>
      </header>

      <Tabs defaultValue="gear">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="gear">Gear</TabsTrigger>
          <TabsTrigger value="shop">Groceries</TabsTrigger>
          <TabsTrigger value="pack">Packing</TabsTrigger>
        </TabsList>

        <TabsContent value="gear" className="mt-4 space-y-3">
          {CREW_LISTS.map((list) => (
            <CrewCard key={list.crewId} crewId={list.crewId} />
          ))}
          <div className="flex items-start gap-3 rounded-2xl border border-border bg-card p-4">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
            <p className="text-xs leading-relaxed text-muted-foreground">{SLEEPING_NOTE}</p>
          </div>
        </TabsContent>

        <TabsContent value="shop" className="mt-4 space-y-3">
          <GroceryHeader />
          <Button asChild className="w-full">
            <Link to="/shop">
              Open shop mode <ArrowRight className="ml-1.5 h-4 w-4" />
            </Link>
          </Button>
          <div className="rounded-2xl border border-border bg-card p-4">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              What's left by section
            </p>
            <div className="mt-3 space-y-3">
              {GROCERIES.map((section) => (
                <SectionProgress key={section.id} id={section.id} />
              ))}
            </div>
            <p className="mt-3 text-xs text-muted-foreground">
              Ticking, searching and pricing all happen in shop mode — one shared list for the run.
            </p>
          </div>
        </TabsContent>

        <TabsContent value="pack" className="mt-4 space-y-3">
          <div className="flex items-start gap-3 rounded-2xl border border-accent/40 bg-accent/10 p-4">
            <Snowflake className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
            <p className="text-sm leading-relaxed text-muted-foreground">{COLD_WARNING}</p>
          </div>
          <PackingList />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function CrewCard({ crewId }: { crewId: string }) {
  const list = CREW_LISTS.find((l) => l.crewId === crewId)!;
  const person = CREW.find((c) => c.id === crewId)!;
  const map = useCheckMap();
  const listKey = `gear:${crewId}`;
  const done = countDone(map, listKey, list.items) + (list.has?.length ?? 0);
  const total = list.items.length + (list.has?.length ?? 0);

  return (
    <section className="rounded-2xl border border-border bg-card p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-xl uppercase leading-tight">{person.name}</h2>
          <p className="text-[11px] uppercase tracking-wider text-muted-foreground">{list.tag}</p>
        </div>
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/15 font-display text-sm text-primary">
          {person.initials}
        </span>
      </div>
      <div className="mt-3">
        <ProgressBar done={done} total={total} />
      </div>
      {list.has && (
        <div className="mt-3">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            Already has
          </p>
          <ul className="mt-1 space-y-1">
            {list.has.map((h) => (
              <li key={h} className="flex items-center gap-2 text-sm text-muted-foreground">
                <Check className="h-3.5 w-3.5 text-primary" strokeWidth={3} />
                {h}
              </li>
            ))}
          </ul>
        </div>
      )}
      <div className="mt-3">
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
          To bring
        </p>
        <div className="mt-1">
          {list.items.map((item) => (
            <CheckItem key={item} listKey={listKey} item={item} />
          ))}
        </div>
      </div>
    </section>
  );
}

function SectionProgress({ id }: { id: string }) {
  const section = GROCERIES.find((s) => s.id === id)!;
  const map = useCheckMap();
  const done = countDone(map, "groceries", section.items);
  return (
    <div>
      <div className="mb-1 flex items-center justify-between gap-2">
        <span className="font-display text-lg uppercase">{section.title}</span>
        <span className="text-[11px] uppercase tracking-wider text-muted-foreground">
          {section.items.length - done === 0 ? "Done" : `${section.items.length - done} left`}
        </span>
      </div>
      <ProgressBar done={done} total={section.items.length} />
    </div>
  );
}

function GroceryHeader() {
  const map = useCheckMap();
  const items = GROCERIES.flatMap((s) => s.items);
  const done = countDone(map, "groceries", items);
  return (
    <div className="rounded-2xl border border-border bg-card p-4">
      <div className="flex items-center gap-2">
        <ShoppingCart className="h-4 w-4 text-primary" />
        <h2 className="font-display text-xl uppercase">Grocery run</h2>
      </div>
      <p className="mt-0.5 text-xs text-muted-foreground">{GROCERY_NOTE}</p>
      <div className="mt-3">
        <ProgressBar done={done} total={items.length} />
      </div>
    </div>
  );
}

function PackingList() {
  const { me } = useCrew();
  const map = useCheckMap();
  const done = countDone(map, "packing", PERSONAL_PACKING, me?.id);

  return (
    <section className="rounded-2xl border border-border bg-card p-4">
      <h2 className="font-display text-xl uppercase">{me?.name}'s packing</h2>
      <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
        Your own list — one per person
      </p>
      <div className="mt-3">
        <ProgressBar done={done} total={PERSONAL_PACKING.length} />
      </div>
      <div className="mt-2">
        {PERSONAL_PACKING.map((item) => (
          <CheckItem key={item} listKey="packing" item={item} owner={me?.id ?? null} />
        ))}
      </div>
    </section>
  );
}
