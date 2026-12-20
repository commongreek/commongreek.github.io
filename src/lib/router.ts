import { signal } from "@preact/signals";
import { parseParam, parseRoute, type RouteId } from "./sections";

export const route = signal<RouteId>(parseRoute(location.hash));
/** What follows the screen in the hash, such as a passage id; "" if nothing. */
export const routeParam = signal<string>(parseParam(location.hash));

export function startRouter(): void {
  window.addEventListener("hashchange", () => {
    route.value = parseRoute(location.hash);
    routeParam.value = parseParam(location.hash);
    window.scrollTo(0, 0);
  });
}
