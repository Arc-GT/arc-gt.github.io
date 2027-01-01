// Links used by every page. Set the real URLs here (contact: "mailto:you@example.com").
const LINKS = { contact: "#", discord: "https://discord.gg/n7b7kQJsgt", x: "https://x.com/arcatgt", linkedin: "#" };
for (const [k, url] of Object.entries(LINKS)) {
  for (const a of document.querySelectorAll(`[data-${k}]`)) {
    a.href = url;
    if (url.startsWith("http")) { a.target = "_blank"; a.rel = "noopener"; }
  }
}

// The arch sweeps and fades with phone scrolling. On desktop the rim also follows the pointer.
const planet = document.querySelector(".planet");
if (planet) {
  const hero = planet.parentElement;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let lo, hi, phoneExit, heroHeight, a = null, aim = 0, aimT = -1e9, on = false, frame = 0;
  const queue = () => {
    if (!frame && !reduced.matches) frame = requestAnimationFrame(tick);
  };
  const measure = () => {
    const style = getComputedStyle(planet);
    lo = parseFloat(style.getPropertyValue("--lo"));
    hi = parseFloat(style.getPropertyValue("--hi"));
    phoneExit = style.getPropertyValue("--scroll-exit").trim() === "1";
    heroHeight = hero.offsetHeight;
    queue();
  };
  const track = e => {
    if (phoneExit || reduced.matches) return;
    const r = planet.getBoundingClientRect();
    const deg = Math.atan2(e.clientX - (r.left + r.width / 2), r.top + r.height / 2 - e.clientY) * 180 / Math.PI;
    aim = Math.min(hi, Math.max(lo, deg)); aimT = performance.now();
  };
  const tick = t => {
    frame = 0;
    if (reduced.matches) return;
    if (phoneExit) {
      const y = Math.max(0, Math.min(scrollY, heroHeight));
      const portion = Math.min(1, y / (heroHeight * .6));
      const sweep = portion * portion * (3 - 2 * portion);
      planet.style.setProperty("--exit-progress", sweep.toFixed(4));
      planet.style.setProperty("--a", (hi - (hi - lo) * (1 - sweep) / 2).toFixed(2) + "deg");
      planet.style.setProperty("--y", (y * .2).toFixed(1) + "px");
      return;
    }
    if (!on) return;
    const drift = (lo + hi) / 2 + (hi - lo) / 2 * Math.sin(t * Math.PI / 14000);  // one sweep every 14 s
    const target = t - aimT < 3000 ? aim : drift;
    a = a === null ? target : a + (target - a) * 0.05;
    planet.style.setProperty("--a", a.toFixed(2) + "deg");
    planet.style.setProperty("--y", (Math.min(scrollY, innerHeight) * 0.2).toFixed(1) + "px");
    queue();
  };
  measure();
  addEventListener("resize", measure);
  addEventListener("scroll", () => { if (phoneExit) queue(); }, { passive: true });
  hero.addEventListener("pointermove", track);
  hero.addEventListener("pointerdown", track);
  reduced.addEventListener("change", () => {
    if (reduced.matches) {
      cancelAnimationFrame(frame);
      frame = 0;
      for (const property of ["--exit-progress", "--a", "--y"]) planet.style.removeProperty(property);
    } else queue();
  });
  new IntersectionObserver(([e]) => {
    on = e.isIntersecting;
    if (on && !phoneExit) queue();
  }).observe(hero);
}
