import { LazyBody } from "../../lib/ui/LazyBody";
import { Screen } from "../../lib/ui/Screen";

export function SettingsScreen() {
  return (
    <Screen title="Settings">
      <LazyBody
        load={() => import("./SettingsBody").then((m) => m.SettingsBody)}
        failed="Settings could not be loaded."
      />
    </Screen>
  );
}
