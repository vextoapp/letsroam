import { createContext, useContext } from "react";
import type { TripBundle, TripOp } from "./trips.functions";
import type { Plan } from "./plan-schema";

export type TripCtx = {
  tripId: string;
  bundle: TripBundle;
  plan: Plan;
  me: string;
  offline: boolean;
  op: (o: TripOp) => void;
  setMe: (m: string | null) => void;
};

export const TripContext = createContext<TripCtx | null>(null);

export function useTripCtx() {
  const c = useContext(TripContext);
  if (!c) throw new Error("useTripCtx outside trip");
  return c;
}
