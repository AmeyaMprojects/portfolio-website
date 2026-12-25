import { WebHaptics } from "web-haptics";

/**
 * A small tap under the finger for every link and button on touch devices.
 *
 * One listener on the document, so new controls get it for free. A control
 * that does more than navigate asks for a firmer tap with
 * `data-haptic="medium"`.
 */
export function startHaptics() {
  const haptics = new WebHaptics();
  const touch = window.matchMedia("(pointer: coarse)");

  document.addEventListener(
    "click",
    (event) => {
      // Where there is no Vibration API (iOS), the library clicks a hidden
      // switch of its own. Those clicks aren't trusted, so they stop here.
      if (!event.isTrusted || !touch.matches) return;
      const control = (event.target as Element).closest<HTMLElement>("a, button");
      if (!control) return;
      void haptics.trigger(control.dataset.haptic === "medium" ? "medium" : "light");
    },
    { capture: true },
  );
}
