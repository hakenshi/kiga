import { useAuthStore } from "@/stores/auth-store";
import { useFeedFilterStore } from "@/stores/feed-filter-store";
import {
  createContext,
  PropsWithChildren,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { AppState } from "react-native";

interface HomeHeaderContextValue {
  hidden: boolean;
  toggleFilters: () => void;
}

const HomeHeaderContext = createContext<HomeHeaderContextValue | null>(null);

export function useHomeHeader() {
  const context = useContext(HomeHeaderContext);
  if (!context) {
    throw new Error(
      "useHomeHeader must be used inside HomeHeaderContextProvider.",
    );
  }

  return context;
}

export default function HomeHeaderContextProvider({
  children,
}: PropsWithChildren) {
  const user = useAuthStore((s) => s.user);
  const syncFilters = useFeedFilterStore((f) => f.sync);
  const [hidden, setHidden] = useState(true);

  const toggleFilters = useCallback(() => {
    syncFilters(user?.id, user?.createdAt);
    setHidden((h) => !h);
  }, [syncFilters, user?.createdAt, user?.id]);

  useEffect(() => {
    syncFilters(user?.id, user?.createdAt);
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") {
        syncFilters(user?.id, user?.createdAt);
      }
    });
    return () => subscription.remove();
  }, [syncFilters, user?.createdAt, user?.id]);

  return (
    <HomeHeaderContext value={{ hidden, toggleFilters }}>
      {children}
    </HomeHeaderContext>
  );
}
