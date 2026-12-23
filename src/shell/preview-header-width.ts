// The preview header's own width, stamped on it as data-width for styles.css.
// Not a container query: with one, WebKit lays the page out in the middle of a
// document refresh and clamps the scroll position of a reader near the end.

// Content widths. Below the first the toolbar takes a row of its own; below
// the second the facts strip leaves out the author too.
const NARROW_WIDTH = 544;
const TIGHT_WIDTH = 352;

/** Stamp it now, for a caller about to measure the header after a move. */
export function syncPreviewHeaderWidth(): void {
  const header = document.querySelector<HTMLElement>(".preview-header");
  if (!header) return;
  const style = getComputedStyle(header);
  const width = header.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
  // A hidden Preview tab has no width, which does not make it narrow.
  if (!(width > 0)) return;
  if (width >= NARROW_WIDTH) delete header.dataset.width;
  else header.dataset.width = width >= TIGHT_WIDTH ? "narrow" : "tight";
}

export function attachPreviewHeaderWidth(): void {
  const header = document.querySelector<HTMLElement>(".preview-header");
  if (header) new ResizeObserver(syncPreviewHeaderWidth).observe(header);
}
