// The two panes of Both kept on the same section: an outline entry moves both,
// and while scrolling is linked the pane the reader scrolls takes the other
// along, in proportion between one heading and the next.

import { readLinkScrollPreference, writeLinkScrollPreference, type DocumentMeta } from "../shared/types";
import { safeLocalStorage } from "../shell/state";
import { collectHeadings } from "./outline-headings";
import { headingLines } from "./source-map";

type Pair = { heading: HTMLElement; line: HTMLElement };
type Panes = { source: HTMLElement; rendered: HTMLElement; pairs: Pair[]; leader: HTMLElement | null };

let panes: Panes | null = null;
let linked = readLinkScrollPreference(safeLocalStorage());

/** A new pair of panes is on screen, their content and line numbers mounted. */
export function attachLinkScroll(source: HTMLElement, rendered: HTMLElement, kind: DocumentMeta["kind"]): void {
  const lines = [...source.querySelectorAll<HTMLElement>(".uatu-cl")];
  const headings = collectHeadings(rendered);
  const at = headingLines(kind, lines.map(line => line.textContent ?? ""), headings);
  const pairs = headings.flatMap(({ element }, index) => {
    const line = at[index] == null ? undefined : lines[at[index]! - 1];
    return line ? [{ heading: element, line }] : [];
  });
  const current: Panes = { source, rendered, pairs, leader: null };
  panes = current;
  for (const pane of [source, rendered]) {
    // Only a scroll the reader makes leads. The other pane's own scroll events,
    // and a scroll the app makes there, follow nothing.
    const lead = (): void => { current.leader = pane; };
    for (const type of ["wheel", "touchstart", "pointerdown", "keydown"]) pane.addEventListener(type, lead, { passive: true, capture: true });
    let frame = 0;
    pane.addEventListener("scroll", () => {
      if (!linked || current.leader !== pane || frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        if (linked && current.leader === pane) follow(current, pane);
      });
    }, { passive: true });
  }
}

const topIn = (element: HTMLElement, pane: HTMLElement): number =>
  element.getBoundingClientRect().top - pane.getBoundingClientRect().top + pane.scrollTop;
const scrollEnd = (pane: HTMLElement): number => Math.max(0, pane.scrollHeight - pane.clientHeight);

// Scroll the other pane to where `leader` is: a stop at each heading both have,
// and at both ends, with the way between them in proportion.
function follow({ source, rendered, pairs }: Panes, leader: HTMLElement): void {
  const other = leader === source ? rendered : source;
  const position = leader.scrollTop;
  const [leaderEnd, otherEnd] = [scrollEnd(leader), scrollEnd(other)];
  let from = { here: 0, there: 0 };
  let to = { here: leaderEnd, there: otherEnd };
  for (const { heading, line } of pairs) {
    const [mine, its] = leader === source ? [line, heading] : [heading, line];
    const stop = { here: topIn(mine, leader), there: Math.min(otherEnd, topIn(its, other)) };
    if (stop.here >= leaderEnd) break;
    if (stop.here > position) {
      to = stop;
      break;
    }
    from = stop;
  }
  const share = to.here > from.here ? (position - from.here) / (to.here - from.here) : 0;
  other.scrollTo({ top: from.there + share * (to.there - from.there), behavior: "instant" });
}

/** The reader chose this heading: its source comes to the top of the Source pane too. */
export function showHeadingSource(heading: Element): void {
  if (!panes?.rendered.isConnected) return;
  const line = panes.pairs.find(pair => pair.heading === heading)?.line;
  if (!line) return;
  // Each pane goes there by itself, however little either has left to scroll.
  panes.leader = null;
  panes.source.scrollTo({ top: topIn(line, panes.source), behavior: "smooth" });
}

const control = document.querySelector<HTMLElement>("#link-scroll-control");
const toggle = document.querySelector<HTMLButtonElement>("#link-scroll-toggle");

/** Offered while both panes are shown and have a heading in common. */
export function syncLinkScroll(bothShown: boolean): void {
  if (!control || !toggle) return;
  control.hidden = !bothShown || !panes?.rendered.isConnected || panes.pairs.length === 0;
  toggle.setAttribute("aria-pressed", String(linked));
}

export function initLinkScroll(): void {
  toggle?.addEventListener("click", () => {
    linked = !linked;
    writeLinkScrollPreference(safeLocalStorage(), linked);
    toggle.setAttribute("aria-pressed", String(linked));
    // Back together at once, on the section the Rendered pane shows.
    if (linked && panes?.rendered.isConnected) follow(panes, panes.leader ?? panes.rendered);
  });
}
