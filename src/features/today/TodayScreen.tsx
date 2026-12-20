import { LazyBody } from "../../lib/ui/LazyBody";
import { Screen } from "../../lib/ui/Screen";

export function TodayScreen() {
  return (
    <Screen title="Today" wide>
      <LazyBody
        load={() => import("./TodayBody").then((m) => m.TodayBody)}
        failed="Today could not be loaded."
      />
    </Screen>
  );
}
