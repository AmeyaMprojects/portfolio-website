"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowDown, Download, Github, Linkedin, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AnimatedBackground } from "@/components/AnimatedBackground";
import { spring } from "@/lib/motion";
import { RESUME_FILE, RESUME_DOWNLOAD_NAME } from "@/lib/resume";

const socials = [
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/ameya-mhatre-553003307/",
    icon: Linkedin,
  },
  { label: "GitHub", href: "https://github.com/AmeyaMprojects", icon: Github },
  { label: "Email", href: "mailto:ameyam.projects@gmail.com", icon: Mail },
];

/**
 * Hero.
 *
 * One idea, stated large, over an animated ribbon field. The field paints its
 * own near-black backdrop, so the hero always renders in the dark palette
 * (the `dark` class scopes the theme tokens to this section) regardless of
 * the site-wide theme.
 */
const HeroSection = () => {
  const reduceMotion = useReducedMotion();

  const scrollTo = (id: string) =>
    document.getElementById(id)?.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
    });

  return (
    <section
      id="home"
      className="dark relative flex min-h-[100svh] items-center justify-center overflow-hidden bg-[#05070f] px-6 pb-24 pt-32"
    >
      {/* Not pointer-events-none: the embed follows the cursor. Content sits
          above it at z-10, so buttons and links still take the clicks. */}
      <div className="absolute inset-0" aria-hidden>
        <AnimatedBackground />
      </div>
      {/* Soft scrim behind the copy: the ribbon passes straight through the
          headline band and would otherwise wash out the grey lead text. */}
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_75%_34%_at_50%_45%,rgba(5,7,15,0.78),transparent)] sm:bg-[radial-gradient(ellipse_42%_38%_at_50%_52%,rgba(5,7,15,0.72),transparent)]"
        aria-hidden
      />

      <div className="relative z-10 mx-auto flex w-full max-w-3xl flex-col items-center text-center">
        <motion.div
          initial={{ opacity: 0, scale: reduceMotion ? 1 : 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={reduceMotion ? { duration: 0.25 } : spring.move}
          className="mb-8"
        >
          <img
            src="/pfp.jpg"
            alt="Ameya Mhatre"
            className="h-24 w-24 rounded-full object-cover shadow-md ring-1 ring-border md:h-28 md:w-28"
            width={112}
            height={112}
            fetchPriority="high"
          />
        </motion.div>

        {/* What I'm after, stated before anything else: a recruiter scanning
            for fit shouldn't have to reach the contact form to find out. */}
        <motion.p
          className="mb-5 inline-flex items-center gap-2 rounded-full border border-border bg-secondary/60 px-3.5 py-1.5 text-[0.8125rem] font-medium text-foreground backdrop-blur"
          initial={{ opacity: 0, y: reduceMotion ? 0 : 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={reduceMotion ? { duration: 0.25 } : { ...spring.reveal, delay: 0.03 }}
        >
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden />
          Seeking software engineering internships · Summer 2027
        </motion.p>

        <motion.h1
          className="type-display text-foreground"
          initial={{ opacity: 0, y: reduceMotion ? 0 : 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={reduceMotion ? { duration: 0.25 } : { ...spring.reveal, delay: 0.06 }}
        >
          Ameya Mhatre
        </motion.h1>

        <motion.p
          className="type-lead mt-5 max-w-xl text-balance text-muted-foreground"
          initial={false}
          animate={{ opacity: 1, y: 0 }}
          transition={reduceMotion ? { duration: 0.25 } : { ...spring.reveal, delay: 0.12 }}
        >
          I build backend and distributed systems — payment networks, LLM agent
          pipelines, and quantitative engines. Third-year Computer Science (Data
          Science) at Manipal Institute of Technology, Bengaluru · Class of 2028.
        </motion.p>

        <motion.div
          className="mt-10 flex flex-wrap items-center justify-center gap-3"
          initial={{ opacity: 0, y: reduceMotion ? 0 : 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={reduceMotion ? { duration: 0.25 } : { ...spring.reveal, delay: 0.18 }}
        >
          <Button size="lg" onClick={() => scrollTo("projects")}>
            View work
          </Button>
          {/* Downloading a file is a different kind of act from navigating, so
              it reads as a quieter, secondary control rather than a third
              equally-weighted call to action. */}
          <Button asChild size="lg" variant="secondary">
            <a href={RESUME_FILE} download={RESUME_DOWNLOAD_NAME}>
              <Download className="h-4 w-4" />
              Résumé
            </a>
          </Button>
          <Button size="lg" variant="ghost" onClick={() => scrollTo("contact")}>
            Get in touch
          </Button>
        </motion.div>

        <motion.div
          className="mt-10 flex items-center gap-1"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.28 }}
        >
          {socials.map(({ label, href, icon: Icon }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={label}
              className="pressable-sm flex h-11 w-11 items-center justify-center rounded-full text-muted-foreground transition-colors duration-200 ease-apple hover:bg-secondary hover:text-foreground"
            >
              <Icon size={19} />
            </a>
          ))}
        </motion.div>
      </div>

      {/* Directional hint: the arrow points where the gesture goes next. */}
      <motion.button
        type="button"
        onClick={() => scrollTo("resume")}
        className="pressable-sm absolute bottom-8 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2 rounded-full px-4 py-2 text-[0.8125rem] font-medium text-subtle transition-colors duration-200 hover:text-foreground"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4, delay: 0.5 }}
      >
        <ArrowDown className="h-3.5 w-3.5" />
        Scroll
      </motion.button>
    </section>
  );
};

export default HeroSection;
