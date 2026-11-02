import { useCallback, useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { applyOps, getTrip, type TripBundle, type TripOp } from "./trips.functions";

// ---------- device storage ----------
export type SavedTrip = { id: string; title: string; destination: string; start: string; end: string };

const read = <T,>(k: string, fallback: T): T => {
  try {
    const v = localStorage.getItem(k);
    return v ? (JSON.parse(v) as T) : fallback;
  } catch {
    return fallback;
  }
};
const write = (k: string, v: unknown) => localStorage.setItem(k, JSON.stringify(v));

export function getSavedTrips() {
  return read<SavedTrip[]>("roam:trips", []);
}
export function saveTrip(t: SavedTrip) {
  write("roam:trips", [t, ...getSavedTrips().filter((x) => x.id !== t.id)]);
}
export function forgetTrip(id: string) {
  write("roam:trips", getSavedTrips().filter((x) => x.id !== id));
  localStorage.removeItem(`roam:bundle:${id}`);
}

export function useMe(tripId: string) {
  const [me, setMeState] = useState<string | null>(null);
  useEffect(() => setMeState(localStorage.getItem(`roam:me:${tripId}`)), [tripId]);
  const setMe = useCallback(
    (m: string | null) => {
      if (m) localStorage.setItem(`roam:me:${tripId}`, m);
      else localStorage.removeItem(`roam:me:${tripId}`);
      setMeState(m);
    },
    [tripId],
  );
  return { me, setMe };
}

// ---------- local optimistic reducer ----------
export function applyLocal(b: TripBundle, o: TripOp): TripBundle {
  switch (o.op) {
    case "check":
      return {
        ...b,
        checks: o.done
          ? [...b.checks.filter((c) => c.item_key !== o.key), { item_key: o.key, done_by: o.by, done_at: new Date().toISOString() }]
          : b.checks.filter((c) => c.item_key !== o.key),
      };
    case "vote":
      return { ...b, votes: [...b.votes.filter((v) => !(v.poll_id === o.pollId && v.member === o.member)), { poll_id: o.pollId, member: o.member, choice: o.choice }] };
    case "addExpense":
      return { ...b, expenses: [{ id: o.id, day_index: o.dayIndex, category: o.category, label: o.label, amount_cents: o.amountCents, paid_by: o.paidBy, created_at: new Date().toISOString() }, ...b.expenses] };
    case "deleteExpense":
      return { ...b, expenses: b.expenses.filter((e) => e.id !== o.id) };
    case "addNote":
      return { ...b, notes: [{ id: o.id, author: o.author, body: o.body, created_at: new Date().toISOString() }, ...b.notes] };
    case "deleteNote":
      return { ...b, notes: b.notes.filter((n) => n.id !== o.id) };
    case "setPlan":
      return { ...b, trip: { ...b.trip, plan: o.plan, title: o.plan.title } };
  }
}

// ---------- outbox (offline writes) ----------
const outboxKey = (id: string) => `roam:outbox:${id}`;
export const getOutbox = (id: string) => read<TripOp[]>(outboxKey(id), []);

export type TripState = { status: "locked" } | { status: "missing" } | { status: "ready"; bundle: TripBundle; offline: boolean };

export function tripQueryKey(id: string) {
  return ["trip", id] as const;
}

export function useTrip(tripId: string) {
  const fetchTrip = useServerFn(getTrip);
  return useQuery<TripState>({
    queryKey: tripQueryKey(tripId),
    refetchInterval: 8000,
    networkMode: "always",
    retry: false,
    queryFn: async () => {
      const cached = read<TripBundle | null>(`roam:bundle:${tripId}`, null);
      try {
        const res = await fetchTrip({ data: { tripId } });
        if (res.locked) return { status: "locked" };
        if ("missing" in res && res.missing) return { status: "missing" };
        if (!("bundle" in res)) return { status: "missing" };
        // Re-apply anything still waiting in the outbox.
        const bundle = getOutbox(tripId).reduce(applyLocal, res.bundle);
        write(`roam:bundle:${tripId}`, bundle);
        return { status: "ready", bundle, offline: false };
      } catch (e) {
        if (cached) return { status: "ready", bundle: cached, offline: true };
        throw e;
      }
    },
  });
}

export function useTripOps(tripId: string) {
  const qc = useQueryClient();
  const send = useServerFn(applyOps);

  const flush = useCallback(async () => {
    const box = getOutbox(tripId);
    if (!box.length) return;
    try {
      await send({ data: { tripId, ops: box } });
      // Drop only the ops we sent; new ones may have been queued meanwhile.
      write(outboxKey(tripId), getOutbox(tripId).slice(box.length));
      window.dispatchEvent(new Event("roam:synced"));
    } catch {
      /* still offline — keep queued */
    }
  }, [send, tripId]);

  useEffect(() => {
    const on = () => void flush().then(() => qc.invalidateQueries({ queryKey: tripQueryKey(tripId) }));
    window.addEventListener("online", on);
    const t = setInterval(on, 20000);
    void flush();
    return () => {
      window.removeEventListener("online", on);
      clearInterval(t);
    };
  }, [flush, qc, tripId]);

  return useCallback(
    (op: TripOp) => {
      const cur = qc.getQueryData<TripState>(tripQueryKey(tripId));
      if (cur?.status === "ready" && cur.bundle.trip.is_demo) {
        window.dispatchEvent(new Event("roam:demo-write"));
        return;
      }
      qc.setQueryData<TripState>(tripQueryKey(tripId), (prev) => {
        if (!prev || prev.status !== "ready") return prev;
        const bundle = applyLocal(prev.bundle, op);
        write(`roam:bundle:${tripId}`, bundle);
        return { ...prev, bundle };
      });
      write(outboxKey(tripId), [...getOutbox(tripId), op]);
      window.dispatchEvent(new Event("roam:queued"));
      void flush();
    },
    [flush, qc, tripId],
  );
}

export function uid() {
  return crypto.randomUUID();
}

export function money(cents: number, currency = "AUD") {
  try {
    return new Intl.NumberFormat(undefined, { style: "currency", currency, maximumFractionDigits: cents % 100 === 0 ? 0 : 2 }).format(cents / 100);
  } catch {
    return `$${(cents / 100).toFixed(2)}`;
  }
}

/** Number of changes still waiting to sync; updates live. */
export function usePendingCount(tripId: string) {
  const [n, setN] = useState(0);
  useEffect(() => {
    const upd = () => setN(getOutbox(tripId).length);
    upd();
    const evs = ["roam:queued", "roam:synced", "online", "offline"];
    evs.forEach((e) => window.addEventListener(e, upd));
    const t = setInterval(upd, 3000);
    return () => {
      evs.forEach((e) => window.removeEventListener(e, upd));
      clearInterval(t);
    };
  }, [tripId]);
  return n;
}
