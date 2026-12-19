"use client";

import * as React from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { cn } from "@/lib/utils";

/**
 * Colour stack, scroll-linked, for the whole page.
 *
 * Every section pins once its end reaches the bottom of the screen, and the
 * next one slides up over it as a rounded sheet while the pinned one recedes
 * (shrinks and dims). It runs with the reader's scroll in both directions.
 *
 * Pinned sections stay on screen under the ones covering them, so their own
 * boxes can't be used to tell where you are. Each one gets a zero-height
 * marker in normal flow (`data-stack-mark`) that `scrollToSection` and the
 * navbar's scroll spy read instead.
 *
 * Under reduced motion the sections render as a plain column.
 */
export function StackSections({ children }: { children: React.ReactNode }) {
  const reduce = useReducedMotion();
  const items = React.Children.toArray(children);
  const refs = React.useMemo(
    () => items.map(() => React.createRef<HTMLDivElement>()),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [items.length],
  );

  if (reduce) return <>{children}</>;

  return (
    // Black behind the stack: a receding section shrinks onto shadow, not onto
    // the page colour (which in light mode reads as a white gap).
    <div className="relative bg-black">
      {items.map((child, i) => (
        <React.Fragment key={i}>
          <div data-stack-mark aria-hidden />
          <StackItem
            index={i}
            self={refs[i]}
            next={refs[i + 1]}
          >
            {child}
          </StackItem>
        </React.Fragment>
      ))}
    </div>
  );
}

function StackItem({
  index,
  self,
  next,
  children,
}: {
  index: number;
  self: React.RefObject<HTMLDivElement>;
  next?: React.RefObject<HTMLDivElement>;
  children: React.ReactNode;
}) {
  const [top, setTop] = React.useState(0);

  // A section taller than the screen pins by its bottom edge, so all of it
  // is read before the next one starts to cover it.
  React.useEffect(() => {
    const el = self.current;
    if (!el || !next) return;
    const measure = () => setTop(Math.min(0, window.innerHeight - el.offsetHeight));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [self, next]);

  return (
    <div
      ref={self}
      data-stack-item
      className={cn(
        "relative",
        next ? "sticky" : "bg-background",
        // overflow-clip (not hidden) rounds the corners without becoming a
        // scroll container, which would break the sticky inside it.
        index > 0 &&
          "overflow-clip rounded-t-[2rem] shadow-[0_-24px_60px_-28px_rgba(0,0,0,0.35)] sm:rounded-t-[2.5rem]",
      )}
      style={{ top: next ? top : undefined, zIndex: index }}
    >
      {next ? <Recede next={next}>{children}</Recede> : children}
    </div>
  );
}

/** Shrinks and dims its content as `next` slides up over it. */
function Recede({
  next,
  children,
}: {
  next: React.RefObject<HTMLDivElement>;
  children: React.ReactNode;
}) {
  const { scrollYProgress } = useScroll({
    target: next,
    offset: ["start end", "start start"],
  });
  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.92]);
  const dim = useTransform(scrollYProgress, [0, 1], [0, 0.5]);
  return (
    <motion.div className="relative origin-[50%_85%] bg-background" style={{ scale }}>
      {children}
      <Dim opacity={dim} />
    </motion.div>
  );
}

function Dim({ opacity }: { opacity: MotionValue<number> }) {
  return (
    <motion.div
      aria-hidden
      data-glass-skip=""
      className="pointer-events-none absolute inset-0 bg-black"
      style={{ opacity }}
    />
  );
}
