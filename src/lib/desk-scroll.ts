import { HUB_ROOM_SELECTOR } from "@/domain/nav";

/** Scroll inside the active desk room (.scroll-free), not the window. */
let pinToken = 0;

export function cancelPinDeskScroll() {
  pinToken += 1;
}

export function visibleDeskRoom(): HTMLElement | null {
  const box = document.querySelector(".scroll-free:not([inert])");
  return box instanceof HTMLElement ? box : null;
}

function deskPad(box: HTMLElement, node: HTMLElement) {
  const room = node.closest(HUB_ROOM_SELECTOR);
  const hub = room?.querySelector(":scope > header") ?? box.querySelector("header");
  if (hub instanceof HTMLElement && getComputedStyle(hub).position === "sticky") {
    return hub.getBoundingClientRect().height + 8;
  }
  return 12;
}

/** True when this room is the scroller. A room in normal flow (the footer scrolls with the page) returns false and the window moves. */
function roomScrolls(box: HTMLElement) {
  const oy = getComputedStyle(box).overflowY;
  if (oy !== "auto" && oy !== "scroll" && oy !== "overlay") return false;
  return box.scrollHeight > box.clientHeight + 4;
}

function headerOffset() {
  const raw = getComputedStyle(document.documentElement).getPropertyValue("--header-offset");
  const n = Number.parseFloat(raw);
  return Number.isFinite(n) ? n : 12;
}

/** Reading line for the underline. A room in normal flow uses the header; a scrolling room uses its own top. */
export function roomPortTop(fallback = headerOffset()) {
  const box = visibleDeskRoom();
  if (!box || !roomScrolls(box)) return fallback;
  return box.getBoundingClientRect().top;
}

/** On a phone the desk room is in normal flow, so the window scrolls. */
function placeOnPage(node: HTMLElement, behavior: ScrollBehavior) {
  const top = Math.max(0, window.scrollY + node.getBoundingClientRect().top - headerOffset());
  if (Math.abs(window.scrollY - top) > 2) window.scrollTo({ top, behavior });
}

function placeInRoom(id: string, behavior: ScrollBehavior) {
  const node = document.getElementById(id);
  if (!node) return null;
  const box = node.closest(".scroll-free");
  if (!(box instanceof HTMLElement) || box === node || !roomScrolls(box)) {
    placeOnPage(node, behavior);
    return null;
  }
  const top = Math.max(0, node.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop - deskPad(box, node));
  if (Math.abs(box.scrollTop - top) > 2) box.scrollTo({ top, behavior });
  return { box, node };
}

function targetReady(node: HTMLElement | null): node is HTMLElement {
  if (!(node instanceof HTMLElement)) return false;
  const rect = node.getBoundingClientRect();
  return rect.width > 0 || rect.height > 0;
}

/** Document Y of the anchor. Layout shifts above the block change this; user scroll does not. */
function anchorDocY(node: HTMLElement) {
  const box = node.closest(".scroll-free");
  if (box instanceof HTMLElement && box !== node && roomScrolls(box)) {
    return node.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop;
  }
  return window.scrollY + node.getBoundingClientRect().top;
}

function aimLine(node: HTMLElement) {
  const box = node.closest(".scroll-free");
  if (box instanceof HTMLElement && box !== node && roomScrolls(box)) {
    return box.getBoundingClientRect().top + deskPad(box, node);
  }
  return headerOffset();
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
        const far = Math.abs(top - aimLine(node)) > window.innerHeight * 0.75;
        placeInRoom(id, !placed && !far ? "smooth" : "auto");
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

/** Keep the visible room still across a filter click. Nav cancels this. */
export function pinDeskScroll() {
  const box = visibleDeskRoom();
  if (!box) return () => {};
  const token = ++pinToken;
  const roomY = box.scrollTop;
  const pageY = window.scrollY;
  const stick = () => {
    if (token !== pinToken) return;
    if (roomScrolls(box)) {
      box.scrollTop = roomY;
      return;
    }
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
