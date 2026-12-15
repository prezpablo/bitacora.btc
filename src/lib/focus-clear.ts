/** Scroll a focused control above the sticky submit bar. The bar covers the bottom of the viewport. */
export function liftAboveBar(event: Pick<FocusEvent, "target" | "currentTarget">) {
  const el = event.target;
  const form = event.currentTarget;
  if (!(el instanceof HTMLElement) || !(form instanceof HTMLElement)) return;
  if (el.closest(".m-sticky")) return;
  const bar = form.querySelector(".m-sticky");
  if (!(bar instanceof HTMLElement)) return;
  const nudge = () => {
    const over = el.getBoundingClientRect().bottom - (bar.getBoundingClientRect().top - 12);
    if (over > 1) window.scrollBy(0, over);
  };
  nudge();
  requestAnimationFrame(nudge);
}
