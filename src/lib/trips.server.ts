import { useSession } from "@tanstack/react-start/server";
import { createHash, createHmac } from "node:crypto";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import type { TripBrief } from "./plan-schema";

type TripSession = { trips?: string[] };

function sessionConfig() {
  return {
    password: process.env["SESSION_SECRET"]!,
    name: "roam-trips",
    maxAge: 60 * 60 * 24 * 365,
    cookie: { httpOnly: true, secure: true, sameSite: "none" as const, path: "/" },
  };
}

export const db = supabaseAdmin;

export function hashCode(tripId: string, code: string) {
  return createHash("sha256").update(`${tripId}:${code.trim().toUpperCase()}`).digest("hex");
}

export function makeCode() {
  const chars = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < 6; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}

export function makeTripId() {
  return Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4);
}

export async function grantAccess(tripId: string) {
  const s = await useSession<TripSession>(sessionConfig());
  const trips = new Set(s.data.trips ?? []);
  trips.add(tripId);
  await s.update({ trips: [...trips].slice(-50) });
}

export async function hasAccess(tripId: string) {
  const s = await useSession<TripSession>(sessionConfig());
  return (s.data.trips ?? []).includes(tripId);
}

export async function requireAccess(tripId: string) {
  const { data } = await db.from("trips").select("is_demo").eq("id", tripId).maybeSingle();
  if (data?.is_demo) throw new Error("This is a sample trip. Plan your own to make changes.");
  if (!(await hasAccess(tripId))) throw new Error("Enter the trip code to open this trip.");
}

/** Keyed hash of the caller IP (so it can't be reversed), used only to count free AI plans. */
export async function callerHash() {
  const { getRequestHeader } = await import("@tanstack/react-start/server");
  const ip = getRequestHeader("cf-connecting-ip") ?? getRequestHeader("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  return createHmac("sha256", process.env["SESSION_SECRET"]!).update(`roam-ip:${ip}`).digest("hex");
}

export const PLANNER_INSTRUCTIONS = `You are Roam, a witty, practical group-trip planner.
Write in a warm, playful voice (short punchy sentences, a little cheek) but every fact must be realistic and safe.
Respect dietary needs strictly in every meal and grocery item. Use metric units and realistic drive times.
Times are local 24h HH:MM. Keep descriptions under 35 words.`;

export function briefText(b: TripBrief, days: number) {
  return [
    `From: ${b.from || "not given"}`,
    `To: ${b.surprise ? `SURPRISE ME — pick a great destination reachable from ${b.from}` : b.to}`,
    `Dates: ${b.startDate} to ${b.endDate} (${days} days)`,
    `Crew (${b.members.length}): ${b.members.join(", ")}`,
    `Budget level: ${b.budget}`,
    `Dietary: ${b.dietary.length ? b.dietary.join(", ") : "none"}`,
    `Transport: ${b.transport}`,
    `Sleeping: ${b.stay}`,
    `Vibe: ${b.vibe}`,
    `Pace 1-5: ${b.pace}`,
    `Daily rhythm: ${b.rhythm}`,
    b.notes ? `Extra notes: ${b.notes}` : "",
  ]
    .filter(Boolean)
    .join("\n");
}

export function planPrompt(b: TripBrief, days: number) {
  return `Plan this trip end to end.

${briefText(b, days)}

Requirements:
- Exactly ${days} days. Each day 4-9 stops including drives, meals and where they sleep. budgetLow/budgetHigh are whole-group spend for that day in local currency.
- 5-9 sights; mark the top 3-5 as mustSee.
- Meals: plan the meals the group cooks or eats (2-3 per day), each with ingredients and 3-6 short steps. If eating out, steps can be tips for ordering.
- Groceries: a combined shopping list for cooked meals and snacks, grouped by supermarket section, with quantities for the whole crew.
- Packing: 15-25 items tuned to the destination's weather in those dates and the activities.
- Roles: give EVERY crew member exactly one fun, vibe-matching role (e.g. Navigator, Head Chef, Fire Keeper, DJ & Morale) with a one-line mission and a fair 3-5 item bring-list; spread load evenly.
- Polls: 1-3 genuine decisions the group should vote on (e.g. which campsite), 2-3 options each.
- Reminders: 5-8 pre-departure reminders and safety tips.
- Title: short and fun. Tagline: one-liner.`;
}
