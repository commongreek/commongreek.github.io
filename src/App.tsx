import type { FunctionComponent } from "preact";
import { useEffect, useRef } from "preact/hooks";
import { ProgressScreen } from "./features/progress/ProgressScreen";
import { ReadScreen } from "./features/read/ReadScreen";
import { SpeakScreen } from "./features/speak/SpeakScreen";
import { TodayScreen } from "./features/today/TodayScreen";
import { VocabScreen } from "./features/vocab/VocabScreen";
import { route } from "./lib/router";
import type { SectionId } from "./lib/sections";
import { Nav } from "./lib/ui/Nav";

const SCREENS: Record<SectionId, FunctionComponent> = {
  today: TodayScreen,
  vocab: VocabScreen,
  read: ReadScreen,
  speak: SpeakScreen,
  progress: ProgressScreen,
};

export function App() {
  const id = route.value;
  const Current = SCREENS[id];

  // After navigation (not on first load), move focus to the new heading for screen readers and keyboards.
  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    document.getElementById("screen-title")?.focus({ preventScroll: true });
  }, [id]);

  return (
    <div class="min-h-dvh">
      <header class="flex items-center justify-between gap-6 px-4 pt-[env(safe-area-inset-top)] md:sticky md:top-0 md:z-10 md:grid md:grid-cols-[1fr_auto_1fr] md:border-b md:border-border md:bg-surface md:px-8">
        <p class="py-2 font-semibold md:text-lg">Common Greek</p>
        <div class="hidden md:block">
          <Nav />
        </div>
      </header>

      <main class="pb-[calc(4.5rem+env(safe-area-inset-bottom))] md:px-12 md:pb-0">
        <Current />
      </main>

      <div class="fixed inset-x-0 bottom-0 border-t border-border bg-surface pb-[env(safe-area-inset-bottom)] md:hidden">
        <Nav />
      </div>
    </div>
  );
}
