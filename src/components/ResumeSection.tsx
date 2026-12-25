"use client";

import React from "react";
import { Download } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/apple/Reveal";
import { Section } from "@/components/apple/Section";
import { SurfaceCard } from "@/components/apple/SurfaceCard";
import { ghatRoad } from "@/components/stipple/ghat-road";
import { StipplePicture } from "@/components/stipple/StipplePicture";
import { RESUME_FILE, RESUME_DOWNLOAD_NAME } from "@/lib/resume";

interface TimelineItemProps {
  title: string;
  subtitle: string;
  location: string;
  date: string;
  description: string[];
  /** Short factual notes — grades, coursework. Rendered as quiet metadata. */
  meta?: string[];
}

/** Reverse chronological: the most recent thing is what people came to read. */
const timelineData: TimelineItemProps[] = [
  {
    title: "Software Engineering Intern",
    subtitle: "Mastek Ltd.",
    location: "Mumbai, India",
    date: "Jun — Jul 2026",
    description: [
      "Built an evaluation pipeline for an AI ticket-resolution service using Azure AI Search and Azure OpenAI, testing embedding strategies and product pre-filtering on a real, high-volume support dataset to improve retrieval accuracy.",
      "Architected RAG and LLM agent pipelines in LangChain and LangGraph, including a three-stage research, draft and edit flow with isolated, testable components.",
    ],
  },
  {
    title: "Chair, IEEE Computational Intelligence Society",
    subtitle: "MIT Bengaluru Student Chapter",
    location: "Bengaluru, India",
    date: "Sep 2025 — Sep 2026",
    description: [
      "Led a 15+ member technical chapter, running AI and cybersecurity workshops for 200+ students and growing membership by 40%.",
      "Owned planning, budgeting, and cross-team coordination for chapter initiatives.",
    ],
  },
  {
    title: "Cybersecurity Intern",
    subtitle: "Mastek Ltd.",
    location: "Mumbai, India",
    date: "Jun — Aug 2025",
    description: [
      "Assessed a production web application against NIST CSF and ISO 27001 controls to identify compliance gaps.",
      "Designed standardized NIST CSF and ISO 27001 audit checklists adopted across multiple client engagements.",
    ],
  },
  {
    title: "B.Tech. in Computer Science (Data Science)",
    subtitle: "Manipal Institute of Technology",
    location: "Bengaluru, India",
    date: "Expected May 2028",
    description: [],
    meta: [
      "CGPA 8.42 / 10",
      "Coursework: Data Structures & Algorithms, Object-Oriented Programming, Database Management Systems, Operating Systems, Computer Networks, Distributed Systems, Machine Learning, Deep Learning, CUDA",
    ],
  },
];

/**
 * Timeline.
 *
 * A single continuous rail on the left at every breakpoint. The centred,
 * alternating timeline is a common pattern, but it forces the eye to
 * zig-zag and collapses awkwardly on narrow screens — one column reads
 * faster and behaves identically everywhere.
 *
 * That leaves the right side free on wide screens, where a ghat road climbs
 * alongside. Narrow screens get a low version of it above the timeline.
 */
const ResumeSection = () => {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);
  const night = mounted && resolvedTheme === "dark";

  return (
    <Section
      id="resume"
      title="Where I’ve been"
      description="Roles, study, and the work that shaped how I build."
      tone="raised"
      backdrop={
        <div
          className="pointer-events-none absolute inset-y-0 left-[max(44.5rem,calc(50%+11.25rem))] right-0 hidden lg:block"
          data-glass-skip=""
        >
          <StipplePicture scene={ghatRoad} night={night} className="absolute inset-0 h-full w-full" />
        </div>
      }
    >
      <div className="pointer-events-none -mx-6 -mt-10 mb-6 h-60 sm:h-72 lg:hidden" data-glass-skip="">
        <StipplePicture scene={ghatRoad} night={night} className="block h-full w-full" />
      </div>

      {/* Same width as the section header, which keeps bullets near 70
          characters a line. */}
      <ol className="relative ml-1 max-w-2xl border-l border-border pl-8 sm:pl-10">
        {timelineData.map((item, index) => (
          <Reveal
            as="li"
            key={item.title}
            delay={index * 0.05}
            className="relative pb-10 last:pb-0"
          >
            {/* The node sits on the rail, ringed in the section colour so the
                line appears to pass behind it rather than stop at it. */}
            <span
              className="absolute -left-[2.3rem] top-2 h-2.5 w-2.5 rounded-full bg-blue ring-4 ring-surface sm:-left-[2.8rem]"
              aria-hidden
            />

            <SurfaceCard interactive className="p-6 sm:p-7">
              {/* Date and place are the same kind of fact, so they share a line
                  and a weight instead of stacking into a third hierarchy. */}
              <p className="type-caption mb-2 flex flex-wrap gap-x-4 text-subtle">
                <span>{item.date}</span>
                <span>{item.location}</span>
              </p>
              <h3 className="type-headline text-foreground">{item.title}</h3>
              <p className="type-caption mt-1 text-blue">{item.subtitle}</p>

              {item.description.length > 0 && (
                <ul className="mt-4 space-y-3">
                  {item.description.map((desc) => (
                    <li
                      key={desc}
                      className="type-body relative pl-4 text-muted-foreground before:absolute before:left-0 before:top-[0.7em] before:h-1 before:w-1 before:rounded-full before:bg-subtle"
                    >
                      {desc}
                    </li>
                  ))}
                </ul>
              )}

              {item.meta && (
                <dl className="mt-4 space-y-2">
                  {item.meta.map((line) => (
                    <dd key={line} className="type-body text-muted-foreground">
                      {line}
                    </dd>
                  ))}
                </dl>
              )}
            </SurfaceCard>
          </Reveal>
        ))}
      </ol>

      <Reveal delay={0.1} className="mt-12">
        <Button asChild size="lg" variant="secondary">
          <a href={RESUME_FILE} download={RESUME_DOWNLOAD_NAME} data-haptic="medium">
            <Download className="h-4 w-4" />
            Download résumé
          </a>
        </Button>
      </Reveal>
    </Section>
  );
};

export default ResumeSection;
