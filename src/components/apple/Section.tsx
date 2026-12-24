"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Reveal } from "./Reveal";

type SectionProps = {
  id: string;
  title: string;
  description?: string;
  /** Alternating band so adjacent sections separate without drawing a rule. */
  tone?: "base" | "raised";
  className?: string;
  /** Decoration behind the content, positioned against the whole section. */
  backdrop?: React.ReactNode;
  children: React.ReactNode;
};

/**
 * One section shell for the whole page.
 *
 * Consistency is the point: every section headline lands at the same size,
 * the same measure, and the same distance from its content, so the reader
 * learns the rhythm once and can then predict where things are.
 */
export function Section({
  id,
  title,
  description,
  tone = "base",
  className,
  backdrop,
  children,
}: SectionProps) {
  return (
    <section
      id={id}
      className={cn(
        "scroll-mt-28 px-6 py-24 sm:py-32",
        tone === "raised" ? "bg-surface" : "bg-background",
        backdrop && "relative overflow-hidden",
        className,
      )}
    >
      {backdrop}
      <div className={cn("mx-auto w-full max-w-5xl", backdrop && "relative")}>
        <header className="mb-14 max-w-2xl">
          <Reveal>
            <h2 className="type-section text-foreground">{title}</h2>
          </Reveal>
          {description && (
            <Reveal delay={0.04}>
              <p className="type-body mt-4 text-muted-foreground">{description}</p>
            </Reveal>
          )}
        </header>
        {children}
      </div>
    </section>
  );
}
