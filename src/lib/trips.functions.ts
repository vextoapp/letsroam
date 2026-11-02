import { createServerFn } from "@tanstack/react-start";
import type { Day, Plan, TripBrief } from "./plan-schema";

export type TripOp =
  | { op: "check"; key: string; done: boolean; by: string }
  | { op: "vote"; pollId: string; member: string; choice: string }
  | { op: "addExpense"; id: string; dayIndex: number; category: string; label: string; amountCents: number; paidBy: string }
  | { op: "deleteExpense"; id: string }
  | { op: "addNote"; id: string; author: string; body: string }
  | { op: "deleteNote"; id: string }
  | { op: "setPlan"; plan: Plan };

export type TripBundle = {
  trip: { id: string; title: string; brief: TripBrief; plan: Plan | null; updated_at: string; is_demo: boolean };
  checks: { item_key: string; done_by: string; done_at: string }[];
  votes: { poll_id: string; member: string; choice: string }[];
  expenses: { id: string; day_index: number; category: string; label: string; amount_cents: number; paid_by: string; created_at: string }[];
  notes: { id: string; author: string; body: string; created_at: string }[];
};

export const createTrip = createServerFn({ method: "POST" })
  .inputValidator((d: { brief: TripBrief }) => d)
  .handler(async ({ data }) => {
    const s = await import("./trips.server");
    const { generateStructured } = await import("./ai.server");
    const { planSchema, withIds, tripDays } = await import("./plan-schema");
    const b = data.brief;
    if (!b.members?.length || !b.startDate || !b.endDate) throw new Error("Add the crew and dates first.");
    const { overTripLimit } = await import("./limits");
    const creator_hash = await s.callerHash();
    const since = new Date(Date.now() - 3600_000).toISOString();
    const { count } = await s.db.from("trips").select("id", { count: "exact", head: true }).eq("creator_hash", creator_hash).gte("created_at", since);
    if (overTripLimit(count ?? 0)) throw new Error("Whoa, that's a lot of trips! You can plan up to 5 an hour — take a breather and try again soon.");
    const days = tripDays(b);
    const ai = await generateStructured(planSchema, s.PLANNER_INSTRUCTIONS, s.planPrompt(b, days));
    const plan = withIds(ai, b);
    // Make sure every member has a role.
    for (const m of b.members) {
      if (!plan.roles.some((r) => r.member === m)) {
        plan.roles.push({ id: Math.random().toString(36).slice(2, 10), member: m, role: "Wildcard", emoji: "🃏", mission: "Fill the gaps and keep spirits high.", bringList: [] });
      }
    }
    const id = s.makeTripId();
    const code = s.makeCode();
    const { error } = await s.db.from("trips").insert({
      id,
      code_hash: s.hashCode(id, code),
      title: plan.title,
      brief: b as never,
      plan: plan as never,
      creator_hash,
    });
    if (error) throw new Error("Couldn't save the trip.");
    await s.grantAccess(id);
    return { id, code, title: plan.title, destination: plan.destination };
  });

export const joinTrip = createServerFn({ method: "POST" })
  .inputValidator((d: { tripId: string; code: string }) => ({ tripId: String(d.tripId), code: String(d.code ?? "") }))
  .handler(async ({ data }) => {
    const s = await import("./trips.server");
    const { normaliseCode } = await import("./limits");
    const { data: row } = await s.db.from("trips").select("code_hash").eq("id", data.tripId).maybeSingle();
    if (!row || row.code_hash !== s.hashCode(data.tripId, normaliseCode(data.code))) return { ok: false as const };
    await s.grantAccess(data.tripId);
    return { ok: true as const };
  });

export const getTrip = createServerFn({ method: "POST" })
  .inputValidator((d: { tripId: string }) => ({ tripId: String(d.tripId) }))
  .handler(async ({ data }): Promise<{ locked: true } | { missing: true; locked: false } | { locked: false; missing?: false; bundle: TripBundle }> => {
    const s = await import("./trips.server");
    const id = data.tripId;
    const { data: head } = await s.db.from("trips").select("is_demo").eq("id", id).maybeSingle();
    if (!head) return { missing: true, locked: false };
    if (!head.is_demo && !(await s.hasAccess(id))) return { locked: true };
    const [t, c, v, e, n] = await Promise.all([
      s.db.from("trips").select("id,title,brief,plan,updated_at,is_demo").eq("id", id).maybeSingle(),
      s.db.from("trip_checks").select("item_key,done_by,done_at").eq("trip_id", id),
      s.db.from("trip_votes").select("poll_id,member,choice").eq("trip_id", id),
      s.db.from("trip_expenses").select("id,day_index,category,label,amount_cents,paid_by,created_at").eq("trip_id", id).order("created_at", { ascending: false }),
      s.db.from("trip_notes").select("id,author,body,created_at").eq("trip_id", id).order("created_at", { ascending: false }),
    ]);
    if (!t.data) throw new Error("Trip not found.");
    return {
      locked: false,
      bundle: {
        trip: t.data as unknown as TripBundle["trip"],
        checks: c.data ?? [],
        votes: v.data ?? [],
        expenses: e.data ?? [],
        notes: n.data ?? [],
      },
    };
  });

export const applyOps = createServerFn({ method: "POST" })
  .inputValidator((d: { tripId: string; ops: TripOp[] }) => d)
  .handler(async ({ data }) => {
    const s = await import("./trips.server");
    await s.requireAccess(data.tripId);
    const trip_id = data.tripId;
    for (const o of data.ops.slice(0, 100)) {
      if (o.op === "check") {
        if (o.done) await s.db.from("trip_checks").upsert({ trip_id, item_key: o.key, done_by: o.by, done_at: new Date().toISOString() });
        else await s.db.from("trip_checks").delete().eq("trip_id", trip_id).eq("item_key", o.key);
      } else if (o.op === "vote") {
        await s.db.from("trip_votes").upsert({ trip_id, poll_id: o.pollId, member: o.member, choice: o.choice });
      } else if (o.op === "addExpense") {
        await s.db.from("trip_expenses").upsert({ id: o.id, trip_id, day_index: o.dayIndex, category: o.category, label: o.label.slice(0, 120), amount_cents: Math.round(o.amountCents), paid_by: o.paidBy });
      } else if (o.op === "deleteExpense") {
        await s.db.from("trip_expenses").delete().eq("trip_id", trip_id).eq("id", o.id);
      } else if (o.op === "addNote") {
        await s.db.from("trip_notes").upsert({ id: o.id, trip_id, author: o.author, body: o.body.slice(0, 2000) });
      } else if (o.op === "deleteNote") {
        await s.db.from("trip_notes").delete().eq("trip_id", trip_id).eq("id", o.id);
      } else if (o.op === "setPlan") {
        await s.db.from("trips").update({ plan: o.plan as never, title: o.plan.title, updated_at: new Date().toISOString() }).eq("id", trip_id);
      }
    }
    return { ok: true };
  });

/** AI rewrites one day: remix ("cheaper", "more chill") or live re-plan ("running late", "raining"). */
export const reworkDay = createServerFn({ method: "POST" })
  .inputValidator((d: { tripId: string; dayIndex: number; request: string; fromTime: string | null }) => d)
  .handler(async ({ data }): Promise<Day> => {
    const s = await import("./trips.server");
    await s.requireAccess(data.tripId);
    const { generateStructured } = await import("./ai.server");
    const { daySchema, withIdsDay, tripDays } = await import("./plan-schema");
    const { data: row } = await s.db.from("trips").select("brief,plan").eq("id", data.tripId).single();
    const brief = row!.brief as unknown as TripBrief;
    const plan = row!.plan as unknown as Plan;
    const day = plan.days[data.dayIndex];
    if (!day) throw new Error("That day doesn't exist.");
    const strip = (d: Day) => ({ title: d.title, theme: d.theme, budgetLow: d.budgetLow, budgetHigh: d.budgetHigh, stops: d.stops.map(({ id: _id, ...st }) => st) });
    const prompt = `Trip brief:\n${s.briefText(brief, tripDays(brief))}\n\nDestination: ${plan.destination}\n\nCurrent plan for day ${data.dayIndex + 1} (${day.date}):\n${JSON.stringify(strip(day))}\n\n${
      data.fromTime
        ? `LIVE RE-PLAN. It is now ${data.fromTime}. Keep stops before ${data.fromTime} unchanged, then rework the rest of the day because: ${data.request}`
        : `Rework this day because: ${data.request}`
    }\nReturn the full updated day.`;
    const ai = await generateStructured(daySchema, s.PLANNER_INSTRUCTIONS, prompt);
    const next = withIdsDay(ai, day.date);
    // Keep ids of unchanged earlier stops so their ticks survive.
    next.stops = next.stops.map((st) => day.stops.find((o) => o.title === st.title && o.time === st.time) ?? st);
    plan.days[data.dayIndex] = next;
    await s.db.from("trips").update({ plan: plan as never, updated_at: new Date().toISOString() }).eq("id", data.tripId);
    return next;
  });

export const rebalanceRoles = createServerFn({ method: "POST" })
  .inputValidator((d: { tripId: string }) => d)
  .handler(async ({ data }) => {
    const s = await import("./trips.server");
    await s.requireAccess(data.tripId);
    const { generateStructured } = await import("./ai.server");
    const { rolesSchema, tripDays } = await import("./plan-schema");
    const { data: row } = await s.db.from("trips").select("brief,plan").eq("id", data.tripId).single();
    const brief = row!.brief as unknown as TripBrief;
    const plan = row!.plan as unknown as Plan;
    const ai = await generateStructured(
      rolesSchema,
      s.PLANNER_INSTRUCTIONS,
      `Trip brief:\n${s.briefText(brief, tripDays(brief))}\nDestination: ${plan.destination}\nCurrent roles: ${JSON.stringify(plan.roles)}\n\nRebalance roles so the load is genuinely fair: each of ${brief.members.join(", ")} gets one fresh role and a bring-list of the same length (4 items), covering all shared gear without duplicates.`,
    );
    plan.roles = ai.roles.map((r) => ({ ...r, id: Math.random().toString(36).slice(2, 10) }));
    await s.db.from("trips").update({ plan: plan as never, updated_at: new Date().toISOString() }).eq("id", data.tripId);
    return { ok: true };
  });

export const forgetTripOnServer = createServerFn({ method: "POST" })
  .inputValidator((d: { tripId: string }) => ({ tripId: String(d.tripId) }))
  .handler(async ({ data }) => {
    const s = await import("./trips.server");
    await s.requireAccess(data.tripId);
    await s.db.from("trips").delete().eq("id", data.tripId);
    return { ok: true };
  });
