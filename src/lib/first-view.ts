/**
 * Puts the first screen ahead of everything else. The hero calls
 * `finishFirstView` once its sky has grown in; heavy work that can wait
 * (glass buttons, pictures further down) holds on `firstViewDone` until then.
 */
let finish: () => void;

export const firstViewDone = new Promise<void>((resolve) => {
  finish = resolve;
});
export const finishFirstView = () => finish();

if (typeof window !== "undefined") {
  // Someone already scrolling needs the next pictures now, and nothing may
  // wait for ever on a hero that never draws.
  window.addEventListener("scroll", finishFirstView, { once: true, passive: true });
  window.setTimeout(finishFirstView, 5000);
}

/**
 * Whether the page arrived with its markup already in it. If so the hero is
 * on screen before React runs, and fading it in again would make it blink.
 */
export const prerendered =
  typeof document !== "undefined" && !!document.getElementById("root")?.childElementCount;
