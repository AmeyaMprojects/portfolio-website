"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { spring } from "@/lib/motion";

/**
 * Light/dark switch.
 *
 * The two icons enter and exit along the same arc, so the sun leaves the way
 * the moon arrives. The page's own colour change is eased (see the
 * `.theme-transition` class) because an instant full-viewport brightness jump
 * is uncomfortable, especially going light in a dark room.
 */
export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);
  const reduceMotion = useReducedMotion();

  React.useEffect(() => setMounted(true), []);

  const isDark = mounted && resolvedTheme === "dark";

  /* Browser address bar matches the page. */
  React.useEffect(() => {
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", isDark ? "#0a0a0b" : "#ffffff");
  }, [isDark]);

  const sweeping = React.useRef(false);

  /* A soft gradient sweeps from the current theme's colour to the next one's
     and the switch happens behind it. Reduced motion (or a click mid-sweep)
     keeps the plain eased colour change. */
  const toggle = async () => {
    const next = isDark ? "light" : "dark";
    if (reduceMotion || sweeping.current) {
      const root = document.documentElement;
      root.classList.add("theme-transition");
      window.setTimeout(() => root.classList.remove("theme-transition"), 360);
      setTheme(next);
      return;
    }
    sweeping.current = true;
    const [from, to] = next === "dark" ? ["#fff", "#000"] : ["#000", "#fff"];
    const ov = document.createElement("div");
    ov.setAttribute("aria-hidden", "true");
    ov.setAttribute("data-glass-skip", ""); // keep it out of glass snapshots
    Object.assign(ov.style, {
      position: "fixed",
      inset: "0",
      zIndex: "100",
      pointerEvents: "none",
      background: `linear-gradient(115deg,${from} 0 34%,${to} 66% 100%)`,
      backgroundSize: "300% 100%",
    });
    document.body.appendChild(ov);
    const run = (frames: Keyframe[], duration: number, easing: string) =>
      ov.animate(frames, { duration, easing, fill: "forwards" }).finished;
    try {
      await run(
        [
          { opacity: 0, backgroundPosition: "0% 0" },
          { opacity: 1, backgroundPosition: "0% 0" },
        ],
        260,
        "ease-out",
      );
      await run(
        [{ backgroundPosition: "0% 0" }, { backgroundPosition: "100% 0" }],
        420,
        "cubic-bezier(.65,0,.35,1)",
      );
      setTheme(next);
      // Let the page repaint in the new theme before uncovering it.
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      await run(
        [
          { opacity: 1, backgroundPosition: "100% 0" },
          { opacity: 0, backgroundPosition: "100% 0" },
        ],
        380,
        "ease-in-out",
      );
    } finally {
      ov.remove();
      sweeping.current = false;
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      data-haptic="medium"
      className="pressable-sm relative flex h-11 w-11 items-center justify-center overflow-hidden rounded-full text-foreground"
      aria-label={isDark ? "Switch to light appearance" : "Switch to dark appearance"}
    >
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span
          key={isDark ? "moon" : "sun"}
          initial={{ opacity: 0, rotate: reduceMotion ? 0 : -60, scale: reduceMotion ? 1 : 0.6 }}
          animate={{ opacity: 1, rotate: 0, scale: 1 }}
          exit={{ opacity: 0, rotate: reduceMotion ? 0 : 60, scale: reduceMotion ? 1 : 0.6 }}
          transition={reduceMotion ? { duration: 0.15 } : spring.snap}
          className="flex items-center justify-center"
        >
          {isDark ? <Moon className="h-[18px] w-[18px]" /> : <Sun className="h-[18px] w-[18px]" />}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}
