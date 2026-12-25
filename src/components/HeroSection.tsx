"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { useTheme } from "next-themes";
import { ArrowDown, Download, Github, Linkedin, Mail } from "lucide-react";
import { GlassButton } from "@/components/liquid-glass/glass-button";
import { monsoonSky } from "@/components/stipple/monsoon-sky";
import { StipplePicture } from "@/components/stipple/StipplePicture";
import { finishFirstView, prerendered } from "@/lib/first-view";
import { reveal } from "@/lib/motion";
import { scrollToSection } from "@/lib/sections";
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
 * One idea, stated large, in a gap between clouds. The sky is drawn in the
 * same dots as the Sea Link in the footer, and stays clear of the text.
 */
const HeroSection = () => {
  const reduceMotion = useReducedMotion();
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);
  const [skyStarted, setSkyStarted] = React.useState(false);
  React.useEffect(() => {
    if (!skyStarted) return;
    // About how long the clouds take to grow in.
    const timer = window.setTimeout(finishFirstView, 1600);
    return () => window.clearTimeout(timer);
  }, [skyStarted]);

  const scrollTo = (id: string) => scrollToSection(id, !reduceMotion);

  return (
    <section
      id="home"
      className="relative flex min-h-[100svh] items-center justify-center overflow-hidden px-6 pb-24 pt-32"
    >
      <div className="pointer-events-none absolute inset-0" data-glass-skip="">
        {/* In the page's first HTML, so something moves up there while the
            script that draws the clouds is still on its way. */}
        <div className="sky-loader" data-started={skyStarted || undefined} aria-hidden />
        <StipplePicture
          scene={monsoonSky}
          priority
          onStart={() => setSkyStarted(true)}
          night={mounted && resolvedTheme === "dark"}
          className="absolute inset-0 h-full w-full"
        />
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-xl flex-col items-center text-center">
        <motion.div
          initial={!prerendered && { opacity: 0, scale: reduceMotion ? 1 : 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={reduceMotion ? { duration: 0.25 } : reveal}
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
            for fit shouldn't have to reach the contact section to find out. */}
        <motion.p
          className="mb-5 inline-flex items-center gap-2 rounded-full border border-border type-caption bg-secondary/60 px-4 py-2 text-foreground backdrop-blur"
          initial={!prerendered && { opacity: 0, y: reduceMotion ? 0 : 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={reduceMotion ? { duration: 0.25 } : { ...reveal, delay: 0.03 }}
        >
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" aria-hidden />
          Seeking software engineering internships for Summer 2027
        </motion.p>

        <motion.h1
          className="type-display text-foreground"
          initial={!prerendered && { opacity: 0, y: reduceMotion ? 0 : 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={reduceMotion ? { duration: 0.25 } : { ...reveal, delay: 0.06 }}
        >
          Ameya Mhatre
        </motion.h1>

        <motion.p
          className="type-body mt-5 text-balance text-muted-foreground"
          initial={false}
          animate={{ opacity: 1, y: 0 }}
          transition={reduceMotion ? { duration: 0.25 } : { ...reveal, delay: 0.12 }}
        >
          I build backend and distributed systems — payment networks, LLM agent
          pipelines, and quantitative engines. Third-year Computer Science (Data
          Science) at Manipal Institute of Technology, Bengaluru. Class of 2028.
        </motion.p>

        <motion.div
          className="mt-10 flex flex-wrap items-center justify-center gap-3"
          initial={!prerendered && { opacity: 0, y: reduceMotion ? 0 : 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={reduceMotion ? { duration: 0.25 } : { ...reveal, delay: 0.18 }}
        >
          {/* The primary action is the one tinted pane; the others are clear
              glass, so the hierarchy survives the material. */}
          <GlassButton
            size="lg"
            material="tinted"
            className="bg-blue text-white"
            onClick={() => scrollTo("projects")}
          >
            View work
          </GlassButton>
          {/* Downloading a file is a different kind of act from navigating, so
              it reads as a quieter, secondary control rather than a third
              equally-weighted call to action. */}
          <GlassButton asChild size="lg" icon={<Download />} iconPosition="start">
            <a href={RESUME_FILE} download={RESUME_DOWNLOAD_NAME} data-haptic="medium">
              Résumé
            </a>
          </GlassButton>
          <GlassButton size="lg" onClick={() => scrollTo("contact")}>
            Get in touch
          </GlassButton>
        </motion.div>

        <motion.div
          className="mt-10 flex items-center gap-1"
          initial={!prerendered && { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ ...reveal, delay: 0.24 }}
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
        className="pressable-sm absolute bottom-8 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2 rounded-full type-ui px-4 py-2 text-subtle transition-colors duration-200 hover:text-foreground"
        initial={!prerendered && { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ ...reveal, delay: 0.3 }}
      >
        <ArrowDown className="h-3.5 w-3.5" />
        Scroll
      </motion.button>
    </section>
  );
};

export default HeroSection;
