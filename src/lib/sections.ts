/** Section lookups that work with the pinned stack in ScrollTransitions. */

/** The flow position of a section: its stack marker if it has one. */
export function sectionAnchor(id: string): Element | null {
  const el = document.getElementById(id);
  if (!el) return null;
  const item = el.closest("[data-stack-item]");
  const mark = item?.previousElementSibling;
  return mark?.hasAttribute("data-stack-mark") ? mark : el;
}

/** Scroll so a section's top meets the top of the screen. */
export function scrollToSection(id: string, smooth = true) {
  const anchor = sectionAnchor(id);
  if (!anchor) return;
  const y = anchor.getBoundingClientRect().top + window.scrollY;
  window.scrollTo({ top: y, behavior: smooth ? "smooth" : "auto" });
}
