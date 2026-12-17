import { useSyncExternalStore } from "react";

/** Vrai si la requête média correspond ; suit ses changements. */
export function useMediaQuery(query: string) {
  return useSyncExternalStore(
    (onChange) => {
      const liste = window.matchMedia(query);
      liste.addEventListener("change", onChange);
      return () => liste.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}
