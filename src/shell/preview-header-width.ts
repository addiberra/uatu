// The preview's own width, stamped for styles.css: on the pane as data-pane
// (margins, card and gutters) and on the header as data-width (how it is laid
// out). Not container queries: with one, WebKit lays the page out in the middle
// of a document refresh and clamps the scroll position of a reader near the end.

// Pane widths. Up to the first the preview is laid out as on a phone, without
// a card; up to the second with less room around and inside the card.
const NARROW_PANE = 640;
const MEDIUM_PANE = 900;

// Content widths of the header. Below the first the toolbar takes a row of its
// own; below the second the facts strip leaves out the author too.
const NARROW_WIDTH = 656;
const TIGHT_WIDTH = 352;

function stamp(element: HTMLElement, name: "pane" | "width", value: string | null): void {
  if (value === null) delete element.dataset[name];
  else if (element.dataset[name] !== value) element.dataset[name] = value;
}

/** Stamp it now, for a caller about to measure the header after a move. */
export function syncPreviewHeaderWidth(): void {
  const header = document.querySelector<HTMLElement>(".preview-header");
  const pane = header?.closest<HTMLElement>(".preview-shell");
  if (!header || !pane) return;
  // Border box, without the scrollbar's coming and going. A hidden Preview tab
  // has no width, which does not make it narrow.
  const paneWidth = pane.offsetWidth;
  if (!(paneWidth > 0)) return;
  stamp(pane, "pane", paneWidth <= NARROW_PANE ? "narrow" : paneWidth <= MEDIUM_PANE ? "medium" : null);
  const style = getComputedStyle(header);
  const width = header.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
  stamp(header, "width", width >= NARROW_WIDTH ? null : width >= TIGHT_WIDTH ? "narrow" : "tight");
  // How much of a stacked header may scroll away under its title: the rows
  // between the title and the toolbar (styles.css, .preview-heading). On the
  // root, whose scroll padding clears the header.
  const heading = header.querySelector<HTMLElement>(".preview-heading");
  const title = header.querySelector<HTMLElement>("#preview-title");
  if (heading && title) {
    const collapse = header.dataset.width ? `${Math.max(0, heading.offsetHeight - title.offsetHeight)}px` : "0px";
    const root = document.documentElement.style;
    if (root.getPropertyValue("--preview-header-collapse") !== collapse) root.setProperty("--preview-header-collapse", collapse);
  }
}

export function attachPreviewHeaderWidth(): void {
  const header = document.querySelector<HTMLElement>(".preview-header");
  if (!header) return;
  syncPreviewHeaderWidth();
  // One frame later: what is stamped changes the size of boxes that this and
  // other observers watch, and answered at once those changes would come back
  // as resizes the browser cannot deliver in the same frame.
  let frame = 0;
  const observer = new ResizeObserver(() => {
    if (!frame) frame = requestAnimationFrame(() => { frame = 0; syncPreviewHeaderWidth(); });
  });
  observer.observe(header);
  const pane = header.closest(".preview-shell");
  if (pane) observer.observe(pane);
}
