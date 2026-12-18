"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  Bot,
  Braces,
  Boxes,
  Cloud,
  Code,
  Coffee,
  Container,
  Cpu,
  Database,
  GitBranch,
  HardDrive,
  Link2,
  Layers,
  Network,
  Repeat,
  Search,
  Server,
  Terminal,
  Waypoints,
  Workflow,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { Reveal } from "@/components/apple/Reveal";
import { Section } from "@/components/apple/Section";
import { GlassBackdrop } from "@/components/GlassBackdrop";
import { GlassCard } from "@/components/liquid-glass/glass-card";
import { spring, staggerContainer, revealVariants, viewportOnce } from "@/lib/motion";
import { cn } from "@/lib/utils";

type Skill = { name: string; icon: LucideIcon };

/**
 * How a tile lays out its skills.
 * - feature: the tall tile; names set large, one per line, filling the height.
 * - row: wide tiles; skills flow left to right as chips.
 * - stack: narrow tiles; a plain vertical list.
 */
type Layout = "feature" | "row" | "stack";

type Group = {
  title: string;
  skills: Skill[];
  layout: Layout;
  /** Grid placement at lg, where the six-column bento kicks in. */
  span: string;
};

/** Grouped the way the résumé groups them, so the two documents agree. */
const groups: Group[] = [
  {
    title: "Languages",
    layout: "feature",
    span: "lg:col-span-2 lg:row-span-2",
    skills: [
      { name: "Java", icon: Coffee },
      { name: "Go", icon: Zap },
      { name: "Python", icon: Code },
      { name: "C++", icon: Terminal },
      { name: "JavaScript", icon: Braces },
      { name: "SQL", icon: Database },
    ],
  },
  {
    title: "AI & LLM systems",
    layout: "row",
    span: "lg:col-span-4",
    skills: [
      { name: "LangChain", icon: Link2 },
      { name: "LangGraph", icon: Workflow },
      { name: "Embeddings & hybrid search", icon: Search },
      { name: "Agent pipelines", icon: Bot },
    ],
  },
  {
    title: "Backend & messaging",
    layout: "stack",
    span: "lg:col-span-2",
    skills: [
      { name: "Microservices", icon: Boxes },
      { name: "REST APIs", icon: Network },
      { name: "Kafka", icon: Workflow },
      { name: "FastAPI", icon: Server },
      { name: "Node.js / Express", icon: Server },
    ],
  },
  {
    title: "Databases",
    layout: "stack",
    span: "lg:col-span-2",
    skills: [
      { name: "PostgreSQL", icon: Database },
      { name: "Redis", icon: HardDrive },
      { name: "MongoDB", icon: Layers },
    ],
  },
  {
    title: "Cloud & tools",
    layout: "row",
    span: "lg:col-span-4",
    skills: [
      { name: "AWS", icon: Cloud },
      { name: "Docker", icon: Container },
      { name: "Git", icon: GitBranch },
      { name: "Linux", icon: Cpu },
      { name: "Bash", icon: Terminal },
    ],
  },
  {
    title: "Systems design",
    layout: "stack",
    span: "lg:col-span-2",
    skills: [
      { name: "Distributed systems", icon: Waypoints },
      { name: "System design", icon: Layers },
      { name: "Concurrency", icon: Repeat },
    ],
  },
];

const listClass: Record<Layout, string> = {
  feature: "grid grid-cols-2 gap-x-6 gap-y-5 lg:grid-cols-1 lg:gap-y-6",
  row: "flex flex-wrap gap-2.5",
  stack: "space-y-3",
};

const itemClass: Record<Layout, string> = {
  feature: "group flex items-center gap-2.5",
  row: "group flex items-center gap-2 rounded-full border border-border bg-background/60 px-3.5 py-2",
  stack: "group flex items-start gap-2.5",
};

const nameClass: Record<Layout, string> = {
  feature: "text-[1.375rem] font-semibold leading-tight tracking-[-0.02em] text-foreground",
  row: "text-[0.9375rem] leading-none tracking-[-0.004em] text-foreground",
  stack: "text-[0.9375rem] leading-snug tracking-[-0.004em] text-foreground",
};

/**
 * Skills.
 *
 * Grouped, plain, and unranked. Proficiency bars are a fiction — nobody can
 * defend "React, 87%" — so this states what's in the toolbox and stops there.
 *
 * Laid out as a bento rather than equal columns: tile size follows weight.
 * Languages get the tall tile, the wide tiles carry the groups that read
 * well as a row of chips, and the short lists sit in the narrow slots.
 */
const SkillsSection = () => {
  const reduceMotion = useReducedMotion();

  return (
    <Section
      id="skills"
      eyebrow="Skills"
      title="What I work with"
      description="The languages, infrastructure, and fundamentals I build on."
      className="relative isolate overflow-hidden"
    >
      <GlassBackdrop variant="a" />
      <div className="grid grid-flow-row-dense grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-6">
        {groups.map(({ title, skills, layout, span }, index) => (
          <Reveal
            key={title}
            delay={index * 0.05}
            className={cn("h-full", span, layout === "row" && "sm:col-span-2")}
          >
            {/* Plain classes after the glass's own: they are what shows before
                the first frame draws, and the permanent look without WebGL2. */}
            <GlassCard
              className={cn(
                "h-full rounded-card border border-border/70 bg-white/80 p-6 backdrop-blur-sm dark:bg-[#282828]/70",
                layout === "feature" && "lg:p-8",
              )}
            >
              <h3 className="type-caption mb-5 text-subtle">{title}</h3>
              <motion.ul
                className={listClass[layout]}
                variants={reduceMotion ? undefined : staggerContainer()}
                initial={reduceMotion ? undefined : "hidden"}
                whileInView={reduceMotion ? undefined : "visible"}
                viewport={viewportOnce}
              >
                {skills.map(({ name, icon: Icon }) => (
                  <motion.li
                    key={name}
                    variants={reduceMotion ? undefined : revealVariants}
                    className={itemClass[layout]}
                  >
                    <motion.span
                      className={cn("shrink-0", layout === "stack" && "mt-0.5")}
                      whileHover={!reduceMotion ? { y: -1, scale: 1.08 } : undefined}
                      transition={spring.snap}
                    >
                      <Icon size={layout === "feature" ? 20 : 16} className="text-blue" aria-hidden />
                    </motion.span>
                    <span className={nameClass[layout]}>{name}</span>
                  </motion.li>
                ))}
              </motion.ul>
            </GlassCard>
          </Reveal>
        ))}
      </div>

      <Reveal delay={0.2} className="mt-8">
        <p className="type-body text-muted-foreground">
          Outside the stack: financial markets, sports analytics, and applied AI.
        </p>
      </Reveal>
    </Section>
  );
};

export default SkillsSection;
