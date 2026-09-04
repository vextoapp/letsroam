import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export type CheckRow = {
  key: string;
  list_key: string;
  item_id: string;
  owner: string | null;
  done_by: string;
  done_at: string;
};

export type VoteRow = { crew_id: string; choice: string; voted_at: string };
export type NoteRow = { id: string; author: string; body: string; created_at: string };
export type SettingsRow = { id: number; booked: boolean; chosen_site: string | null };
export type ExpenseRow = {
  id: string;
  day_id: string;
  category: string;
  label: string;
  amount_cents: number;
  paid_by: string;
  created_at: string;
};
export type PriceRow = {
  key: string;
  list_key: string;
  item_id: string;
  cents: number;
  set_by: string;
};

export function checkKey(listKey: string, itemId: string, owner?: string | null) {
  return `${listKey}|${itemId}|${owner ?? "_shared"}`;
}

/** Subscribes to every trip table and refreshes the matching queries. */
export function useTripRealtime() {
  const qc = useQueryClient();
  useEffect(() => {
    const channel = supabase
      .channel("trip-live")
      .on("postgres_changes", { event: "*", schema: "public", table: "checks" }, () =>
        qc.invalidateQueries({ queryKey: ["checks"] }),
      )
      .on("postgres_changes", { event: "*", schema: "public", table: "campsite_votes" }, () =>
        qc.invalidateQueries({ queryKey: ["votes"] }),
      )
      .on("postgres_changes", { event: "*", schema: "public", table: "trip_settings" }, () =>
        qc.invalidateQueries({ queryKey: ["settings"] }),
      )
      .on("postgres_changes", { event: "*", schema: "public", table: "notes" }, () =>
        qc.invalidateQueries({ queryKey: ["notes"] }),
      )
      .on("postgres_changes", { event: "*", schema: "public", table: "expenses" }, () =>
        qc.invalidateQueries({ queryKey: ["expenses"] }),
      )
      .on("postgres_changes", { event: "*", schema: "public", table: "item_prices" }, () =>
        qc.invalidateQueries({ queryKey: ["prices"] }),
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [qc]);
}

export function useChecks() {
  return useQuery({
    queryKey: ["checks"],
    queryFn: async () => {
      const { data, error } = await supabase.from("checks").select("*");
      if (error) throw error;
      return (data ?? []) as CheckRow[];
    },
  });
}

export function useToggleCheck() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      listKey: string;
      itemId: string;
      owner?: string | null;
      done: boolean;
      doneBy: string;
    }) => {
      const key = checkKey(input.listKey, input.itemId, input.owner);
      if (input.done) {
        const { error } = await supabase.from("checks").upsert({
          key,
          list_key: input.listKey,
          item_id: input.itemId,
          owner: input.owner ?? null,
          done_by: input.doneBy,
          done_at: new Date().toISOString(),
        });
        if (error) throw error;
      } else {
        const { error } = await supabase.from("checks").delete().eq("key", key);
        if (error) throw error;
      }
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["checks"] }),
  });
}

export function useVotes() {
  return useQuery({
    queryKey: ["votes"],
    queryFn: async () => {
      const { data, error } = await supabase.from("campsite_votes").select("*");
      if (error) throw error;
      return (data ?? []) as VoteRow[];
    },
  });
}

export function useCastVote() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: { crewId: string; choice: string }) => {
      const { error } = await supabase.from("campsite_votes").upsert({
        crew_id: input.crewId,
        choice: input.choice,
        voted_at: new Date().toISOString(),
      });
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["votes"] }),
  });
}

export function useSettings() {
  return useQuery({
    queryKey: ["settings"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("trip_settings")
        .select("*")
        .eq("id", 1)
        .maybeSingle();
      if (error) throw error;
      return (data ?? { id: 1, booked: false, chosen_site: null }) as SettingsRow;
    },
  });
}

export function useUpdateSettings() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (patch: { booked?: boolean; chosen_site?: string | null }) => {
      const { error } = await supabase
        .from("trip_settings")
        .update({ ...patch, updated_at: new Date().toISOString() })
        .eq("id", 1);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["settings"] }),
  });
}

export function useNotes() {
  return useQuery({
    queryKey: ["notes"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("notes")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as NoteRow[];
    },
  });
}

export function useAddNote() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: { author: string; body: string }) => {
      const { error } = await supabase.from("notes").insert(input);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["notes"] }),
  });
}

export function useDeleteNote() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("notes").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["notes"] }),
  });
}

// --------------------------------------------------------------------------
// Budget
// --------------------------------------------------------------------------

export function useExpenses() {
  return useQuery({
    queryKey: ["expenses"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("expenses")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as ExpenseRow[];
    },
  });
}

export function useAddExpense() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      dayId: string;
      category: string;
      label: string;
      amountCents: number;
      paidBy: string;
    }) => {
      const { error } = await supabase.from("expenses").insert({
        day_id: input.dayId,
        category: input.category,
        label: input.label,
        amount_cents: input.amountCents,
        paid_by: input.paidBy,
      });
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["expenses"] }),
  });
}

export function useDeleteExpense() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("expenses").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["expenses"] }),
  });
}

// --------------------------------------------------------------------------
// Grocery item prices
// --------------------------------------------------------------------------

export function useItemPrices() {
  return useQuery({
    queryKey: ["prices"],
    queryFn: async () => {
      const { data, error } = await supabase.from("item_prices").select("*");
      if (error) throw error;
      return (data ?? []) as PriceRow[];
    },
  });
}

export function usePriceMap(listKey: string) {
  const { data } = useItemPrices();
  const map = new Map<string, number>();
  for (const row of data ?? []) {
    if (row.list_key === listKey) map.set(row.item_id, row.cents);
  }
  return map;
}

export function useSetItemPrice() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      listKey: string;
      itemId: string;
      cents: number | null;
      setBy: string;
    }) => {
      const key = `${input.listKey}|${input.itemId}`;
      if (input.cents === null || input.cents <= 0) {
        const { error } = await supabase.from("item_prices").delete().eq("key", key);
        if (error) throw error;
        return;
      }
      const { error } = await supabase.from("item_prices").upsert({
        key,
        list_key: input.listKey,
        item_id: input.itemId,
        cents: input.cents,
        set_by: input.setBy,
        updated_at: new Date().toISOString(),
      });
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["prices"] }),
  });
}

export const money = (cents: number) =>
  new Intl.NumberFormat("en-AU", { style: "currency", currency: "AUD", maximumFractionDigits: cents % 100 === 0 ? 0 : 2 }).format(cents / 100);
