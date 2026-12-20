import { route } from "../router";
import { SECTIONS, sectionHref } from "../sections";
import { NavIcon } from "./NavIcon";

/** Section links: a bottom tab bar on mobile, a vertical list in the desktop sidebar. */
export function Nav() {
  return (
    <nav aria-label="Sections">
      <ul class="grid grid-cols-5 md:flex md:flex-col md:gap-1">
        {SECTIONS.map((s) => {
          const current = route.value === s.id;
          return (
            <li key={s.id}>
              <a
                href={sectionHref(s.id)}
                aria-current={current ? "page" : undefined}
                class={
                  "flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-xl text-xs font-medium md:min-h-11 md:flex-row md:justify-start md:gap-3 md:px-3 md:text-sm " +
                  (current
                    ? "text-accent md:bg-accent-soft"
                    : "text-muted hover:text-text md:hover:bg-accent-soft")
                }
              >
                <NavIcon id={s.id} />
                <span>{s.label}</span>
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
