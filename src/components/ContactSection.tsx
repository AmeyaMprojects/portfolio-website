"use client";

import React from "react";
import { Linkedin, Mail } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/apple/Reveal";
import { Section } from "@/components/apple/Section";
import { StipplePicture } from "@/components/stipple/StipplePicture";
import { seaLink } from "@/components/stipple/sea-link";

/**
 * Contact, and the end of the page: two ways to reach me over the
 * Bandra-Worli Sea Link in dots, which thin out into the section above them.
 * It is one screen tall: the picture takes whatever height the text leaves.
 */
const ContactSection = () => {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);

  return (
    <div className="relative flex min-h-[100svh] flex-col overflow-hidden bg-surface">
      <Section
        id="contact"
        eyebrow="Contact"
        title="Get in touch"
        description="Looking for software engineering internships for Summer 2027. Email is the fastest way to reach me."
        tone="raised"
        className="pb-0 pt-24 sm:pb-0 sm:pt-28 [@media(max-height:480px)]:pt-20"
      >
        {/* The address is the label, so it can be read and copied where no
            mail app is set up. */}
        <Reveal className="-mt-6 flex flex-col gap-3 sm:flex-row">
          <Button asChild size="lg">
            <a href="mailto:ameyam.projects@gmail.com">
              <Mail aria-hidden />
              ameyam.projects@gmail.com
            </a>
          </Button>
          <Button asChild size="lg" variant="outline">
            <a
              href="https://www.linkedin.com/in/ameya-mhatre-553003307/"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Linkedin aria-hidden />
              Message on LinkedIn
            </a>
          </Button>
        </Reveal>
      </Section>

      <div className="relative min-h-24 flex-1">
        <StipplePicture
          scene={seaLink}
          night={mounted && resolvedTheme === "dark"}
          label="The Bandra-Worli Sea Link in Mumbai, with boats on the water and rocks and palms in front"
          className="absolute inset-0 h-full w-full"
        />
      </div>

      <footer className="absolute inset-x-0 bottom-0 px-6 pb-6">
        <div className="mx-auto flex w-full max-w-5xl">
          <p className="type-caption flex h-12 items-center rounded-xl bg-surface px-4 text-foreground">
            &copy; {new Date().getFullYear()} Ameya Mhatre
          </p>
        </div>
      </footer>
    </div>
  );
};

export default ContactSection;
