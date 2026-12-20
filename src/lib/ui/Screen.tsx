import type { ComponentChildren } from "preact";

interface ScreenProps {
  title: string;
  /** Wider on desktop, for a reader with a side panel. */
  wide?: boolean;
  children?: ComponentChildren;
}

/** Page frame for one section: heading plus content, with the design's side margins. */
export function Screen({ title, wide = false, children }: ScreenProps) {
  return (
    <section
      aria-labelledby="screen-title"
      class={
        "mx-auto w-full px-4 py-6 md:px-0 md:py-10 " +
        (wide ? "max-w-[660px] md:max-w-5xl" : "max-w-[660px]")
      }
    >
      <h1
        id="screen-title"
        tabIndex={-1}
        class="text-2xl font-semibold outline-none tracking-tight md:text-3xl"
      >
        {title}
      </h1>
      <div class="mt-4">{children}</div>
    </section>
  );
}

/** Empty-state card for sections that are not built yet. */
export function Placeholder({ children }: { children: ComponentChildren }) {
  return <div class="rounded-3xl border border-border bg-surface p-6 text-muted">{children}</div>;
}
