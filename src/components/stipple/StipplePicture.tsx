"use client";

import * as React from "react";
import { firstViewDone } from "@/lib/first-view";
import { createStipple, type Stipple, type StippleScene } from "./engine";

interface StipplePictureProps {
  scene: StippleScene;
  night: boolean;
  /** Describes the finished picture. Leave out when it is only decoration. */
  label?: string;
  /** Draw at once instead of after the first screen. For the hero only. */
  priority?: boolean;
  /** Called when the dots begin to grow, or when they cannot be drawn. */
  onStart?: () => void;
  /** Must give the element a height. */
  className?: string;
}

/**
 * Draws a scene in dots. The dots are worked out shortly before the picture
 * scrolls into view, grow in once a third of it (or half the screen) is showing, and stop costing
 * anything while it is off screen.
 */
export function StipplePicture({ scene, night, label, priority = false, onStart, className }: StipplePictureProps) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const stippleRef = React.useRef<Stipple | null>(null);
  const nightRef = React.useRef(night);
  nightRef.current = night;
  const onStartRef = React.useRef(onStart);
  onStartRef.current = onStart;

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let stipple: Stipple | null = null;
    let near = false;
    let started = false;
    let visible = false;
    let timer = 0;
    let idle = 0;
    let gone = false;

    const play = () => {
      stipple?.play();
      onStartRef.current?.();
    };

    const start = () => {
      stipple?.destroy();
      stipple = createStipple(canvas, scene, { night: nightRef.current, still: motion.matches });
      stippleRef.current = stipple;
      stipple?.resize(canvas.clientWidth, canvas.clientHeight);
      if (visible && started) play();
    };

    const nearby = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || near) return;
        near = true;
        nearby.disconnect();
        if (priority) return start();
        // Working out the dots takes a moment, so let the first screen finish,
        // then wait for a gap in scrolling.
        firstViewDone.then(() => {
          if (gone) return;
          if ("requestIdleCallback" in window) idle = window.requestIdleCallback(start, { timeout: 500 });
          else start();
        });
      },
      { rootMargin: "800px 0px" },
    );
    const inView = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        // A picture taller than the screen may never show a third of itself.
        const filled = entry.intersectionRect.height / window.innerHeight;
        if (entry.intersectionRatio >= 0.33 || filled >= 0.5) started = true;
        if (visible && started && stipple) play();
        else stipple?.pause();
      },
      { threshold: [0, 0.1, 0.2, 0.33] },
    );
    const resized = new ResizeObserver(() => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => stipple?.resize(canvas.clientWidth, canvas.clientHeight), 150);
    });
    const onMotion = () => near && start();

    nearby.observe(canvas);
    inView.observe(canvas);
    resized.observe(canvas);
    motion.addEventListener("change", onMotion);
    return () => {
      gone = true;
      window.clearTimeout(timer);
      window.cancelIdleCallback?.(idle);
      nearby.disconnect();
      inView.disconnect();
      resized.disconnect();
      motion.removeEventListener("change", onMotion);
      stipple?.destroy();
      stippleRef.current = null;
    };
  }, [scene, priority]);

  React.useEffect(() => stippleRef.current?.setNight(night), [night]);

  return (
    <canvas
      ref={canvasRef}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={className}
    />
  );
}
