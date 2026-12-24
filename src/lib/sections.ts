/** Scroll so a section's top meets the top of the screen. */
export function scrollToSection(id: string, smooth = true) {
  const section = document.getElementById(id);
  if (!section) return;
  const y = section.getBoundingClientRect().top + window.scrollY;
  window.scrollTo({ top: y, behavior: smooth ? "smooth" : "auto" });
}
