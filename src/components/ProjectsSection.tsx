"use client";

import React from "react";
import { ArrowUpRight, Github } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/apple/Reveal";
import { CardSwitchArt, ClubMcpArt, ScreenerArt } from "@/components/ProjectArt";
import { Section } from "@/components/apple/Section";
import { SurfaceCard } from "@/components/apple/SurfaceCard";
import { gulmohar } from "@/components/stipple/gulmohar";
import { StipplePicture } from "@/components/stipple/StipplePicture";

interface ProjectProps {
  title: string;
  /** About 110 characters, so three cards fit on one screen. */
  description: string;
  technologies: string[];
  /** A dotted drawing in the gulmohar's colours, not a screenshot. */
  Art: React.ComponentType;
  githubLink: string;
  liveDemoLink?: string;
}

const projects: ProjectProps[] = [
  {
    title: "CardSwitch",
    description:
      "A six-service card payments network. 0 double charges under 500 retries, p99 under 550 ms at 100 req/s.",
    technologies: ["Java", "Go", "Kafka", "PostgreSQL", "Redis", "Docker"],
    Art: CardSwitchArt,
    githubLink: "https://github.com/AmeyaMprojects/cardswitch",
  },
  {
    title: "Club MCP",
    description:
      "Lets an AI assistant answer a campus club’s questions from four apps. If one is down, the rest still answer.",
    technologies: ["Python", "MCP SDK", "REST APIs", "OAuth 2.0", "pytest"],
    Art: ClubMcpArt,
    githubLink: "https://github.com/AmeyaMprojects/club-mcp",
  },
  {
    title: "Multi-Market Quantitative Screening Engine",
    description:
      "Screens markets on many factors, with a risk model that adapts to volatility. REST API and CLI.",
    technologies: ["Python", "FastAPI", "REST APIs", "AWS"],
    Art: ScreenerArt,
    githubLink: "https://github.com/AmeyaMprojects/swing-screener",
    liveDemoLink: "https://s501e59h91.execute-api.ap-south-1.amazonaws.com",
  },
];

const ProjectCard: React.FC<ProjectProps & { index: number }> = ({
  title,
  description,
  technologies,
  Art,
  githubLink,
  liveDemoLink,
  index,
}) => (
  <Reveal
    as="li"
    delay={index * 0.06}
    className="w-[min(20rem,82vw)] shrink-0 snap-center lg:w-auto"
  >
    <SurfaceCard interactive className="flex h-full flex-col overflow-hidden">
      <div className="h-[clamp(7.5rem,19svh,12rem)] shrink-0 px-4 pt-4">
        <Art />
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="type-headline text-balance text-foreground">{title}</h3>
        <p className="type-body mt-2 flex-1 text-muted-foreground">{description}</p>

        {/* Technologies are metadata, not actions — they read as quiet text
            rather than as a row of tappable-looking chips. */}
        <ul className="type-caption mt-4 flex flex-wrap gap-x-4 gap-y-1 text-subtle">{technologies.map((tech) => (<li key={tech}>{tech}</li>))}</ul>

        <div className="mt-4 flex flex-wrap gap-2">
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

/**
 * One screen, like the hero and the footer. Three cards sit side by side where
 * they fit; on narrower screens they swipe sideways, so the section stays one
 * screen tall. A gulmohar grows in the left margin and arches over the top.
 */
const ProjectsSection = () => {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);

  return (
    <Section
      id="projects"
      title="Things I’ve built"
      description="Payments, an AI assistant server, and market screening, built end to end."
      className="min-h-[100svh] pb-12 pt-[max(8rem,14svh)] sm:pb-12 sm:pt-[max(8rem,14svh)]"
      backdrop={
        <div className="pointer-events-none absolute inset-0" data-glass-skip="">
          <StipplePicture
            scene={gulmohar}
            night={mounted && resolvedTheme === "dark"}
            className="absolute inset-0 h-full w-full"
          />
        </div>
      }
    >
      <ul className="-mx-6 -mt-7 flex snap-x snap-mandatory gap-4 overflow-x-auto px-6 pb-4 [scrollbar-width:none] lg:mx-0 lg:grid lg:grid-cols-3 lg:gap-6 lg:overflow-visible lg:px-0 lg:pb-0 [&::-webkit-scrollbar]:hidden">
        {projects.map((project, index) => (
          <ProjectCard key={project.title} {...project} index={index} />
        ))}
      </ul>
    </Section>
  );
};

export default ProjectsSection;
