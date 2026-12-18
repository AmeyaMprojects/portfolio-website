import * as React from "react";
import { cn } from "@/lib/utils";

type GlassBackdropProps = {
  /** Which way the colour pools, so neighbouring sections don't repeat. */
  variant?: "a" | "b";
  className?: string;
};

/**
 * Soft colour for glass to bend.
 *
 * Glass over a flat grey band just reads as a pale card: its rim has nothing
 * to refract. These pools of the site's own accent hues give it something to
 * pick up, while staying quiet enough that text on top is unaffected. Static
 * on purpose — the hero's field is the only thing on the page that drifts.
 *
 * The parent section needs `relative isolate overflow-hidden`; this sits
 * behind its content.
 */
export const GlassBackdrop = ({ variant = "a", className }: GlassBackdropProps) => {
  const blobs =
    variant === "a"
      ? [
          "radial-gradient(34% 44% at 14% 34%, hsl(211 100% 58% / var(--blob)), transparent 72%)",
          "radial-gradient(30% 40% at 86% 26%, hsl(258 90% 66% / var(--blob)), transparent 72%)",
          "radial-gradient(36% 46% at 58% 88%, hsl(190 90% 55% / var(--blob)), transparent 72%)",
        ]
      : [
          "radial-gradient(36% 46% at 84% 40%, hsl(211 100% 58% / var(--blob)), transparent 72%)",
          "radial-gradient(30% 42% at 16% 20%, hsl(190 90% 55% / var(--blob)), transparent 72%)",
          "radial-gradient(34% 44% at 40% 94%, hsl(258 90% 66% / var(--blob)), transparent 72%)",
        ];

  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-0 -z-10 [--blob:0.3] dark:[--blob:0.34]",
        className,
      )}
      style={{
        backgroundImage: blobs.join(", "),
        /* Fade out toward the section's top and bottom edges so the colour
           never ends in a hard line against the neighbouring band. */
        maskImage: "linear-gradient(to bottom, transparent, black 22%, black 78%, transparent)",
        WebkitMaskImage:
          "linear-gradient(to bottom, transparent, black 22%, black 78%, transparent)",
      }}
    />
  );
};
