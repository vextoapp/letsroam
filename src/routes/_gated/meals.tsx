import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { ChefHat, ChevronDown } from "lucide-react";
import { MEALS, type Meal } from "@/lib/trip-data";
import { CheckItem, ProgressBar, countDone, useCheckMap } from "@/components/CheckItem";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_gated/meals")({
  head: () => ({
    meta: [
      { title: "The Campfire Kitchen | 100% Halal Camp Menu" },
      {
        name: "description",
        content:
          "Halal camp cooking plan for the trip: chicken karahi, chai masala, eggs and pancakes, chicken tikka with raita, and campfire marshmallows.",
      },
      { property: "og:title", content: "The Campfire Kitchen | Halal Camp Menu" },
      {
        property: "og:description",
        content: "Full ingredients and gas-burner method for every meal of the weekend.",
      },
    ],
  }),
  component: Meals,
});

function Meals() {
  const [openId, setOpenId] = useState<string | null>(MEALS[0]?.id ?? null);
  const [cookId, setCookId] = useState<string | null>(null);
  const cooking = MEALS.find((m) => m.id === cookId) ?? null;

  if (cooking) return <CookMode meal={cooking} onExit={() => setCookId(null)} />;

  return (
    <div className="space-y-5">
      <header>
        <h1 className="trip-heading text-3xl">The campfire kitchen</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          100% halal, all cooked by us. Tick ingredients while you shop or prep, then hit cook mode
          at the burner.
        </p>
      </header>

      <div className="space-y-3">
        {MEALS.map((meal) => (
          <MealCard
            key={meal.id}
            meal={meal}
            open={openId === meal.id}
            onToggle={() => setOpenId(openId === meal.id ? null : meal.id)}
            onCook={() => setCookId(meal.id)}
          />
        ))}
      </div>
    </div>
  );
}

function MealCard({
  meal,
  open,
  onToggle,
  onCook,
}: {
  meal: Meal;
  open: boolean;
  onToggle: () => void;
  onCook: () => void;
}) {
  const map = useCheckMap();
  const listKey = `meal:${meal.id}`;
  const done = countDone(map, listKey, meal.ingredients);

  return (
    <article className="overflow-hidden rounded-2xl border border-border bg-card">
      <button onClick={onToggle} className="flex w-full items-center gap-3 px-4 py-4 text-left">
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-primary">
            {meal.when}
          </p>
          <h2 className="font-display text-xl uppercase leading-tight">{meal.name}</h2>
          <p className="mt-0.5 text-[11px] text-muted-foreground">
            {meal.serves ? `${meal.serves} · ` : ""}
            {meal.steps.length} steps
          </p>
        </div>
        <ChevronDown
          className={cn("h-5 w-5 shrink-0 text-muted-foreground transition-transform", open && "rotate-180")}
        />
      </button>

      {open && (
        <div className="space-y-4 border-t border-border px-4 py-4">
          <div>
            <div className="mb-2 flex items-center justify-between gap-3">
              <h3 className="font-display text-lg uppercase">Ingredients</h3>
            </div>
            <ProgressBar done={done} total={meal.ingredients.length} />
            <div className="mt-2">
              {meal.ingredients.map((ing) => (
                <CheckItem key={ing} listKey={listKey} item={ing} />
              ))}
            </div>
          </div>

          <div>
            <h3 className="mb-2 font-display text-lg uppercase">Method</h3>
            <ol className="space-y-2">
              {meal.steps.map((step, i) => (
                <li key={step} className="flex gap-3 text-sm text-muted-foreground">
                  <span className="font-display text-base text-primary">{i + 1}</span>
                  <span className="leading-relaxed">{step}</span>
                </li>
              ))}
            </ol>
          </div>

          <button
            onClick={onCook}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 font-display text-lg uppercase text-primary-foreground"
          >
            <ChefHat className="h-5 w-5" /> Cook mode
          </button>
        </div>
      )}
    </article>
  );
}

function CookMode({ meal, onExit }: { meal: Meal; onExit: () => void }) {
  const listKey = `cook:${meal.id}`;
  const map = useCheckMap();
  const done = countDone(map, listKey, meal.steps);

  return (
    <div className="space-y-5">
      <button
        onClick={onExit}
        className="text-xs font-semibold uppercase tracking-wider text-muted-foreground"
      >
        ← Back to menu
      </button>
      <header>
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-primary">
          Cook mode · {meal.when}
        </p>
        <h1 className="trip-heading text-4xl">{meal.name}</h1>
        <div className="mt-3">
          <ProgressBar done={done} total={meal.steps.length} />
        </div>
      </header>

      <div className="space-y-3">
        {meal.steps.map((step, i) => (
          <div key={step} className="rounded-2xl border border-border bg-card p-2">
            <p className="px-2 pt-1 font-display text-sm uppercase tracking-wider text-primary">
              Step {i + 1}
            </p>
            <CheckItem listKey={listKey} item={step} className="text-base" />
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-border bg-card p-4">
        <h2 className="font-display text-lg uppercase">Ingredients on hand</h2>
        <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
          {meal.ingredients.map((ing) => (
            <li key={ing}>• {ing}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
