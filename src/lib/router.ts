import { signal } from "@preact/signals";
import { parseRoute, type RouteId } from "./sections";

export const route = signal<RouteId>(parseRoute(location.hash));

export function startRouter(): void {
  window.addEventListener("hashchange", () => {
    route.value = parseRoute(location.hash);
    window.scrollTo(0, 0);
  });
}
