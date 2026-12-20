import type { ComponentChildren } from "preact";

interface ScreenProps {
  title: string;
  children?: ComponentChildren;
}

/** Page frame for one section: heading plus content, with the design's side margins. */
export function Screen({ title, children }: ScreenProps) {
  return (
    <section
      aria-labelledby="screen-title"
      class="mx-auto w-full max-w-[660px] px-4 py-6 md:px-0 md:py-10"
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
