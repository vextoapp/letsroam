import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { CREW, type CrewMember } from "./trip-data";

const STORAGE_KEY = "boytrip.crew.v1";

type CrewContextValue = {
  me: CrewMember | null;
  ready: boolean;
  setMe: (id: string) => void;
  clear: () => void;
};

const CrewContext = createContext<CrewContextValue>({
  me: null,
  ready: false,
  setMe: () => {},
  clear: () => {},
});

export function CrewProvider({ children }: { children: ReactNode }) {
  const [meId, setMeId] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored && CREW.some((c) => c.id === stored)) setMeId(stored);
    setReady(true);
  }, []);

  const setMe = (id: string) => {
    window.localStorage.setItem(STORAGE_KEY, id);
    setMeId(id);
  };

  const clear = () => {
    window.localStorage.removeItem(STORAGE_KEY);
    setMeId(null);
  };

  const me = CREW.find((c) => c.id === meId) ?? null;

  return (
    <CrewContext.Provider value={{ me, ready, setMe, clear }}>{children}</CrewContext.Provider>
  );
}

export function useCrew() {
  return useContext(CrewContext);
}
