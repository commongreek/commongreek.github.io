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
import { ThemeToggle } from "./lib/ui/ThemeToggle";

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
    <div class="min-h-dvh md:flex">
      <aside class="hidden md:sticky md:top-0 md:flex md:h-dvh md:w-[220px] md:shrink-0 md:flex-col md:border-r md:border-border md:bg-surface md:p-4">
        <p class="px-3 pb-6 pt-2 text-lg font-semibold">Common Greek</p>
        <div class="flex-1">
          <Nav />
        </div>
        <ThemeToggle />
      </aside>

      <header class="flex items-center justify-between px-4 pt-[env(safe-area-inset-top)] md:hidden">
        <p class="py-2 font-semibold">Common Greek</p>
        <ThemeToggle />
      </header>

      <main class="flex-1 pb-[calc(4.5rem+env(safe-area-inset-bottom))] md:px-12 md:pb-0">
        <Current />
      </main>

      <div class="fixed inset-x-0 bottom-0 border-t border-border bg-surface pb-[env(safe-area-inset-bottom)] md:hidden">
        <Nav />
      </div>
    </div>
  );
}
