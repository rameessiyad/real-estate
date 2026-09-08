import { useSyncExternalStore } from "react";

const emptySubscribe = () => () => {};

/**
 * Returns false during SSR and the first client render, then true after
 * hydration — without the setState-in-effect pattern that triggers
 * React's "cascading renders" warning.
 */
export function useHasMounted() {
  return useSyncExternalStore(
    emptySubscribe,
    () => true, // client snapshot
    () => false, // server snapshot
  );
}