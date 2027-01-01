// Links used by every page. Set the real URLs here (contact: "mailto:you@example.com").
const LINKS = { contact: "#", discord: "https://discord.gg/n7b7kQJsgt", x: "https://x.com/arcatgt", linkedin: "#" };
for (const [k, url] of Object.entries(LINKS)) {
  for (const a of document.querySelectorAll(`[data-${k}]`)) {
    a.href = url;
    if (url.startsWith("http")) { a.target = "_blank"; a.rel = "noopener"; }
  }
}

// The arch sweeps and fades with phone scrolling; the headline stays in the normal page flow.
const planet = document.querySelector(".planet");
if (planet) {
  const hero = planet.parentElement;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let phoneExit, heroHeight, frame = 0;
  const queue = () => {
    if (!frame && !reduced.matches) frame = requestAnimationFrame(tick);
  };
  const measure = () => {
    phoneExit = getComputedStyle(planet).getPropertyValue("--scroll-exit").trim() === "1";
    heroHeight = hero.offsetHeight;
    queue();
  };
  const tick = () => {
    frame = 0;
    if (reduced.matches) return;
    const y = Math.max(0, Math.min(scrollY, heroHeight));
    planet.style.setProperty("--y", (y * .2).toFixed(1) + "px");
    if (phoneExit) {
      const portion = Math.min(1, y / (heroHeight * .6));
      const sweep = portion * portion * (3 - 2 * portion);
      planet.style.setProperty("--exit-progress", sweep.toFixed(4));
    }
  };
  measure();
  addEventListener("resize", measure);
  addEventListener("scroll", queue, { passive: true });
  reduced.addEventListener("change", () => {
    if (reduced.matches) {
      cancelAnimationFrame(frame);
      frame = 0;
      for (const property of ["--exit-progress", "--y"]) planet.style.removeProperty(property);
    } else queue();
  });
}
