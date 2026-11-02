import { z } from "zod/v4";

/** What the group tells the Vibe Builder. */
export type TripBrief = {
  from: string;
  to: string;
  surprise: boolean;
  startDate: string; // yyyy-mm-dd
  endDate: string;
  members: string[];
  budget: "shoestring" | "comfort" | "splurge";
  dietary: string[];
  transport: string;
  stay: string;
  vibe: string;
  pace: number; // 1 slow - 5 packed
  rhythm: "early" | "balanced" | "night";
  notes: string;
};

export const VIBES = [
  { id: "chill", label: "Chill", emoji: "🌊", blurb: "Long lunches, slow mornings" },
  { id: "adventure", label: "Adventure", emoji: "🧗", blurb: "Hikes, heights, mud" },
  { id: "foodie", label: "Foodie", emoji: "🍜", blurb: "Eat your way through it" },
  { id: "chaos", label: "Chaos Mode", emoji: "🎲", blurb: "Unhinged side quests" },
  { id: "culture", label: "Culture", emoji: "🏛️", blurb: "Stories, art, history" },
  { id: "romantic", label: "Romantic", emoji: "🌅", blurb: "Sunsets for two" },
  { id: "family", label: "Family-safe", emoji: "🧸", blurb: "Easy wins for all ages" },
] as const;

// ---- AI output schemas (strict: everything required, nullable for optional) ----

const stopSchema = z.object({
  time: z.string().describe("24h HH:MM local start time"),
  title: z.string(),
  kind: z.enum(["drive", "sight", "food", "activity", "sleep", "other"]),
  description: z.string(),
  durationMins: z.number(),
  mapsQuery: z.string().nullable().describe("Place name for Google Maps search, or null"),
  costNote: z.string().nullable(),
});

export const daySchema = z.object({
  title: z.string(),
  theme: z.string().describe("Short fun theme for the day"),
  budgetLow: z.number(),
  budgetHigh: z.number(),
  stops: z.array(stopSchema),
});

export const rolesSchema = z.object({
  roles: z.array(
    z.object({
      member: z.string(),
      role: z.string(),
      emoji: z.string(),
      mission: z.string(),
      bringList: z.array(z.string()),
    }),
  ),
});

export const planSchema = z.object({
  title: z.string(),
  tagline: z.string(),
  destination: z.string(),
  summary: z.string(),
  currency: z.string().describe("ISO currency code, e.g. AUD"),
  days: z.array(daySchema),
  sights: z.array(
    z.object({
      name: z.string(),
      why: z.string(),
      mustSee: z.boolean(),
      tip: z.string().nullable(),
      mapsQuery: z.string(),
    }),
  ),
  meals: z.array(
    z.object({
      dayIndex: z.number(),
      slot: z.string(),
      name: z.string(),
      ingredients: z.array(z.string()),
      steps: z.array(z.string()),
    }),
  ),
  groceries: z.array(z.object({ section: z.string(), item: z.string(), qty: z.string() })),
  packing: z.array(z.object({ category: z.string(), item: z.string() })),
  roles: rolesSchema.shape.roles,
  polls: z.array(z.object({ question: z.string(), options: z.array(z.string()) })),
  reminders: z.array(z.string()),
});

export type AiPlan = z.infer<typeof planSchema>;
export type AiDay = z.infer<typeof daySchema>;

// ---- Stored plan (AI output + stable ids so edits and ticks survive) ----

export type Stop = z.infer<typeof stopSchema> & { id: string };
export type Day = Omit<AiDay, "stops"> & { id: string; date: string; stops: Stop[] };
export type Plan = Omit<AiPlan, "days" | "sights" | "meals" | "groceries" | "packing" | "polls" | "reminders" | "roles"> & {
  days: Day[];
  sights: (AiPlan["sights"][number] & { id: string })[];
  meals: (AiPlan["meals"][number] & { id: string })[];
  groceries: (AiPlan["groceries"][number] & { id: string })[];
  packing: (AiPlan["packing"][number] & { id: string })[];
  roles: (AiPlan["roles"][number] & { id: string })[];
  polls: (AiPlan["polls"][number] & { id: string })[];
  reminders: { id: string; text: string }[];
};

export function newId() {
  return Math.random().toString(36).slice(2, 10);
}

export function addDates(start: string, i: number) {
  const d = new Date(start + "T12:00:00");
  d.setDate(d.getDate() + i);
  return d.toISOString().slice(0, 10);
}

export function withIdsDay(d: AiDay, date: string): Day {
  return { ...d, id: newId(), date, stops: d.stops.map((s) => ({ ...s, id: newId() })) };
}

export function withIds(p: AiPlan, brief: TripBrief): Plan {
  return {
    ...p,
    days: p.days.map((d, i) => withIdsDay(d, addDates(brief.startDate, i))),
    sights: p.sights.map((x) => ({ ...x, id: newId() })),
    meals: p.meals.map((x) => ({ ...x, id: newId() })),
    groceries: p.groceries.map((x) => ({ ...x, id: newId() })),
    packing: p.packing.map((x) => ({ ...x, id: newId() })),
    roles: p.roles.map((x) => ({ ...x, id: newId() })),
    polls: p.polls.map((x) => ({ ...x, id: newId() })),
    reminders: p.reminders.map((text) => ({ id: newId(), text })),
  };
}

export function tripDays(brief: TripBrief) {
  const a = new Date(brief.startDate + "T12:00:00").getTime();
  const b = new Date(brief.endDate + "T12:00:00").getTime();
  return Math.max(1, Math.min(14, Math.round((b - a) / 86400000) + 1));
}

export function mapsUrl(q: string) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
}

export const KIND_EMOJI: Record<Stop["kind"], string> = { drive: "🚗", sight: "📸", food: "🍽️", activity: "🎯", sleep: "⛺", other: "📍" };
