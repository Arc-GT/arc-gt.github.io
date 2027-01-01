// Links used by every page. Set the real URLs here (contact: "mailto:you@example.com").
const LINKS = { contact: "#", discord: "https://discord.gg/n7b7kQJsgt", x: "https://x.com/arcatgt", linkedin: "#" };
for (const [k, url] of Object.entries(LINKS)) {
  for (const a of document.querySelectorAll(`[data-${k}]`)) {
    a.href = url;
    if (url.startsWith("http")) { a.target = "_blank"; a.rel = "noopener"; }
  }
}

// Hero arch: the rim highlight drifts on its own, follows the pointer or finger, and the arch lags a little on scroll.
const planet = document.querySelector(".planet");
if (planet && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const hero = planet.parentElement;
  let lo, hi, a = null, aim = 0, aimT = -1e9, on = false;
  const range = () => { const s = getComputedStyle(planet); lo = parseFloat(s.getPropertyValue("--lo")); hi = parseFloat(s.getPropertyValue("--hi")); };
  range(); addEventListener("resize", range);
  const track = e => {
    const r = planet.getBoundingClientRect();
    const deg = Math.atan2(e.clientX - (r.left + r.width / 2), r.top + r.height / 2 - e.clientY) * 180 / Math.PI;
    aim = Math.min(hi, Math.max(lo, deg)); aimT = performance.now();
  };
  hero.addEventListener("pointermove", track);
  hero.addEventListener("pointerdown", track);
  const tick = t => {
    if (!on) return;
    const drift = (lo + hi) / 2 + (hi - lo) / 2 * Math.sin(t * Math.PI / 14000);  // one sweep every 14 s
    const target = t - aimT < 3000 ? aim : drift;
    a = a === null ? target : a + (target - a) * 0.05;
    planet.style.setProperty("--a", a.toFixed(2) + "deg");
    planet.style.setProperty("--y", (Math.min(scrollY, innerHeight) * 0.2).toFixed(1) + "px");
    requestAnimationFrame(tick);
  };
  new IntersectionObserver(([e]) => { const was = on; on = e.isIntersecting; if (on && !was) requestAnimationFrame(tick); }).observe(hero);
}
