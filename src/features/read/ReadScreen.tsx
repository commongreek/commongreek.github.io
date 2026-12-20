import { routeParam } from "../../lib/router";
import { LazyBody } from "../../lib/ui/LazyBody";
import { Screen } from "../../lib/ui/Screen";

export function ReadScreen() {
  return (
    <Screen title="Read" wide={routeParam.value !== ""}>
      <LazyBody
        load={() => import("./ReadBody").then((m) => m.ReadBody)}
        failed="Read could not be loaded."
      />
    </Screen>
  );
}
