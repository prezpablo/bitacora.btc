/** Page scroll for the desk. Rooms sit in normal flow; the window is the scroller. */
let pinToken = 0;

function headerOffset() {
  const raw = getComputedStyle(document.documentElement).getPropertyValue("--header-offset");
  const n = Number.parseFloat(raw);
  return Number.isFinite(n) ? n : 12;
}

/** Reading line for the underline. The page scrolls, so the header is the port. */
export function roomPortTop(fallback = headerOffset()) {
  return fallback;
}

function placeOnPage(node: HTMLElement, behavior: ScrollBehavior) {
  const top = Math.max(0, window.scrollY + node.getBoundingClientRect().top - headerOffset());
  if (Math.abs(window.scrollY - top) > 2) window.scrollTo({ top, behavior });
}

function targetReady(node: HTMLElement | null): node is HTMLElement {
  if (!(node instanceof HTMLElement)) return false;
  const rect = node.getBoundingClientRect();
  return rect.width > 0 || rect.height > 0;
}

/** Document Y of the anchor. Layout shifts above the block change this; user scroll does not. */
function anchorDocY(node: HTMLElement) {
  return window.scrollY + node.getBoundingClientRect().top;
}

/**
 * Scroll until the anchor sits under the header.
 * Pie blocks mount after the room opens, and lazy content above them moves the anchor.
 * Keep correcting for a few seconds. A later nav call cancels this via pinToken.
 */
export function scrollDeskTo(id: string) {
  const token = ++pinToken;
  let placed = false;
  let seen = Number.NaN;
  let tries = 0;
  const step = () => {
    if (token !== pinToken) return;
    tries += 1;
    const node = document.getElementById(id);
    if (targetReady(node)) {
      const y = anchorDocY(node);
      const shifted = Number.isFinite(seen) && Math.abs(y - seen) > 48;
      if (!placed || shifted) {
        const top = node.getBoundingClientRect().top;
        const far = Math.abs(top - headerOffset()) > window.innerHeight * 0.75;
        placeOnPage(node, !placed && !far ? "smooth" : "auto");
        placed = true;
        const next = document.getElementById(id);
        seen = next instanceof HTMLElement ? anchorDocY(next) : y;
      }
    }
    if (tries < 62) window.setTimeout(step, 80);
  };
  step();
  return targetReady(document.getElementById(id));
}

/** Keep the page still across a filter click. Nav cancels this via pinToken. */
export function pinDeskScroll() {
  const token = ++pinToken;
  const pageY = window.scrollY;
  const stick = () => {
    if (token !== pinToken) return;
    if (Math.abs(window.scrollY - pageY) > 1) window.scrollTo({ top: pageY, behavior: "auto" });
  };
  stick();
  const a = requestAnimationFrame(() => {
    stick();
    requestAnimationFrame(stick);
  });
  const t = window.setTimeout(stick, 80);
  return () => {
    cancelAnimationFrame(a);
    window.clearTimeout(t);
  };
}
