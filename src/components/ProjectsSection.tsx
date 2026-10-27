"use client";

import React from "react";
import { ArrowUpRight, Github } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/apple/Reveal";
import { Section } from "@/components/apple/Section";
import { SurfaceCard } from "@/components/apple/SurfaceCard";

interface ProjectProps {
  title: string;
  description: string;
  technologies: string[];
  imageUrl?: string;
  githubLink: string;
  liveDemoLink?: string;
}

const projects: ProjectProps[] = [
  {
    title: "CardSwitch",
    description:
      "A six-service card payments network — gateway, authorization switch, issuer simulator, tokenization vault, ledger, settlement — with BIN-based routing, timeouts, retries, circuit breaking, and automatic reversals on issuer failure. Charging is idempotent over a double-entry PostgreSQL ledger: chaos-tested against issuer crashes, network delay, and duplicates with zero duplicate charges across 500 concurrent retries, and load-tested with k6 at 100 req/s, p99 under 550 ms on a single laptop. PANs are tokenized with AES-GCM at rest, and Kafka-driven settlement batches reconcile against the ledger.",
    technologies: ["Java", "Go", "Kafka", "PostgreSQL", "Redis", "Docker"],
    githubLink: "https://github.com/AmeyaMprojects/cardswitch",
  },
  {
    title: "Multi-Market Quantitative Screening Engine",
    description:
      "A modular backend service that decouples data ingestion, computation, and presentation, so each stage of the screening pipeline scales and configures independently. One core engine is exposed through two access patterns — a REST API on AWS and a CLI — and a rules-and-scoring engine evaluates multi-factor signals against an adaptive, volatility-anchored risk model instead of static thresholds.",
    technologies: ["Python", "FastAPI", "REST APIs", "AWS"],
    imageUrl: "/swing-screener.jpg",
    githubLink: "https://github.com/AmeyaMprojects/swing-screener",
    liveDemoLink: "https://s501e59h91.execute-api.ap-south-1.amazonaws.com",
  },
  {
    title: "NBA Trade Machine",
    description:
      "A full-stack trade validator and game over a 403-player dataset: a client-side rules engine plus an Express/MongoDB REST API, fault-tolerant by degrading to full local play when the API is down. Validation — salary-matching bands, apron restrictions — is written as pure, environment-agnostic functions shared verbatim between browser and server, so business rules have a single source of truth.",
    technologies: ["JavaScript", "Node.js / Express", "MongoDB", "Python"],
    imageUrl: "/nba-trade-machine.jpg",
    githubLink: "https://github.com/AmeyaMprojects/Nba-Contract-Analyzer",
    liveDemoLink: "https://nba-contract-analyzer.vercel.app/game.html",
  },
];

const ProjectCard: React.FC<ProjectProps & { index: number }> = ({
  title,
  description,
  technologies,
  imageUrl,
  githubLink,
  liveDemoLink,
  index,
}) => (
  <Reveal delay={index * 0.06} className="h-full">
    <SurfaceCard interactive className="flex h-full flex-col overflow-hidden">
      {/* Not every project has a screenshot worth showing. A card without one
          closes up rather than reserving an empty grey box. */}
      {imageUrl && (
        <div className="aspect-[16/10] overflow-hidden border-b border-border/70 bg-secondary">
          <img
            src={imageUrl}
            alt={`${title} interface`}
            loading="lazy"
            className="h-full w-full object-cover object-top"
          />
        </div>
      )}

      <div className="flex flex-1 flex-col p-6">
        <h3 className="type-headline text-balance text-foreground">{title}</h3>
        <p className="type-body mt-2.5 flex-1 text-muted-foreground">{description}</p>

        {/* Technologies are metadata, not actions — they read as quiet text
            rather than as a row of tappable-looking chips. */}
        <p className="type-caption mt-5 text-subtle">{technologies.join(" · ")}</p>

        <div className="mt-5 flex flex-wrap gap-2">
          {liveDemoLink && (
            <Button asChild size="sm">
              <a href={liveDemoLink} target="_blank" rel="noopener noreferrer">
                Live demo
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </Button>
          )}
          <Button asChild size="sm" variant="secondary">
            <a href={githubLink} target="_blank" rel="noopener noreferrer">
              <Github className="h-4 w-4" />
              Code
            </a>
          </Button>
        </div>
      </div>
    </SurfaceCard>
  </Reveal>
);

const ProjectsSection = () => {
  return (
    <Section
      id="projects"
      eyebrow="Work"
      title="Things I've built"
      description="Payment rails, backend services, and full-stack apps, built end to end — from the ledger to the interface."
    >
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {projects.map((project, index) => (
          <ProjectCard key={project.title} {...project} index={index} />
        ))}
      </div>
    </Section>
  );
};

export default ProjectsSection;
