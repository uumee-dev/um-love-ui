import { createContext, type MouseEvent, useCallback, useContext, useSyncExternalStore } from "react";

const PAGE_IDS = ["home", "start", "principles", "design", "theme", "components", "sample"] as const;
export type PageId = (typeof PAGE_IDS)[number];

const listeners = new Set<() => void>();
const notify = () => {
  for (const listener of listeners) listener();
};

const hrefOf = (page: PageId, entry?: string) => `?page=${page}${entry ? `&entry=${entry}` : ""}`;

export function useRoute() {
  const search = useSyncExternalStore(
    (onChange) => {
      listeners.add(onChange);
      window.addEventListener("popstate", onChange);
      return () => {
        listeners.delete(onChange);
        window.removeEventListener("popstate", onChange);
      };
    },
    () => window.location.search,
  );
  const params = new URLSearchParams(search);
  const page = PAGE_IDS.find((id) => id === params.get("page")) ?? "home";
  const open = useCallback((next: PageId, entry?: string) => {
    window.history.pushState(null, "", hrefOf(next, entry));
    notify();
  }, []);
  return { page, entry: params.get("entry") ?? "", open };
}

export const RouteContext = createContext<ReturnType<typeof useRoute> | null>(null);

/** サイトの中のリンクに付ける props。修飾キーなしの左クリックだけ、読み込まずに切り替える */
export function useLinkProps() {
  const route = useContext(RouteContext);
  if (!route) throw new Error("RouteContext の外で useLinkProps を呼んでいる");
  const { open } = route;
  return (page: PageId, entry?: string) => ({
    href: hrefOf(page, entry),
    onClick: (event: MouseEvent) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      open(page, entry);
    },
  });
}
