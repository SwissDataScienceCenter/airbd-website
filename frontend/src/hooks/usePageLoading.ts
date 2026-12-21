import { createContext, useContext, useEffect } from "react";

type Dispatch = (update: (count: number) => number) => void;

/** Holds the setter of the in-flight page-loading counter owned by the layout. */
export const PageLoadingContext = createContext<Dispatch | null>(null);

/** Report an in-page fetch to the layout's loading overlay. Several components can report concurrently; the overlay stays up until all are done. */
export function usePageLoading(isLoading: boolean) {
  const setCount = useContext(PageLoadingContext);

  useEffect(() => {
    if (!isLoading || !setCount) return;
    setCount((count) => count + 1);
    return () => setCount((count) => count - 1);
  }, [isLoading, setCount]);
}
