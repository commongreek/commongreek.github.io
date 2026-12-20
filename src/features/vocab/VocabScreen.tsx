import { LazyBody } from "../../lib/ui/LazyBody";
import { Screen } from "../../lib/ui/Screen";

export function VocabScreen() {
  return (
    <Screen title="Vocabulary">
      <LazyBody
        load={() => import("./VocabBody").then((m) => m.VocabBody)}
        failed="Vocabulary could not be loaded."
      />
    </Screen>
  );
}
