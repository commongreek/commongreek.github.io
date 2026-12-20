import { LazyBody } from "../../lib/ui/LazyBody";
import { Screen } from "../../lib/ui/Screen";

export function SpeakScreen() {
  return (
    <Screen title="Speak along" wide>
      <LazyBody
        load={() => import("./SpeakBody").then((m) => m.SpeakBody)}
        failed="Speak along could not be loaded."
      />
    </Screen>
  );
}
