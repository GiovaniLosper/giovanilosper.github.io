// Tabs for the effects projects.
const tabs = [...document.querySelectorAll("[role=tab]")];
function select(tab, focus) {
  tabs.forEach((t) => {
    const on = t === tab;
    t.setAttribute("aria-selected", on);
    t.tabIndex = on ? 0 : -1;
    document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
  });
  if (focus) tab.focus();
}
tabs.forEach((tab, i) => {
  tab.addEventListener("click", () => select(tab));
  tab.addEventListener("keydown", (event) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (step) { event.preventDefault(); select(tabs[(i + step + tabs.length) % tabs.length], true); }
  });
});
select(tabs[0]);

// Same maths as practical-fx-lights/firmware/fx_lights/effects.h.
function noise(x) { x = (x ^ (x >>> 16)) >>> 0; x = Math.imul(x, 0x7feb352d) >>> 0; x = (x ^ (x >>> 15)) >>> 0; x = Math.imul(x, 0x846ca68b) >>> 0; return (x ^ (x >>> 16)) >>> 0; }
const div = (a, b) => Math.floor(a / b);
function pixel(effect, t, i, n) {
  if (effect === 1) { const s = div(t, 90), m = t % 90, a = noise(s * 997 + div(i, 3)) % 160, b = noise((s + 1) * 997 + div(i, 3)) % 160, h = 95 + div(a * (90 - m) + b * m, 90); return [h, div(h * h, 700), 0]; }
  if (effect === 2) { const w = div(t, 400), r = noise(w + 11); if (r % 3 === 0 || t % 400 >= 60) return [0, 0, 0]; return (i - ((r >>> 8) % n) + n) % n < 6 ? [190, 215, 255] : [0, 0, 0]; }
  if (effect === 4) { const head = div((t % 1000) * n, 1000), behind = (head - i + n) % n, w = div(n, 4); return [behind < w ? 255 - div(behind * 255, w) : 0, 0, 0]; }
  return [0, 0, 0];
}
const canvas = document.getElementById("strip"), context = canvas.getContext("2d");
const still = matchMedia("(prefers-reduced-motion: reduce)");
let effect = 1, chosen = false, visible = false, frame = 0;
function draw(t) {
  context.clearRect(0, 0, 960, 40);
  for (let i = 0; i < 60; i++) {
    const [r, g, b] = pixel(effect, t, i, 60);
    context.fillStyle = r || g || b ? `rgb(${r},${g},${b})` : "#171a20";
    context.beginPath();
    context.roundRect(i * 16 + 2, 6, 12, 28, 3);
    context.fill();
  }
}
// Animates only while on screen. With reduced motion it waits for a deliberate choice.
function loop() {
  cancelAnimationFrame(frame);
  const animate = visible && effect !== 0 && (!still.matches || chosen);
  if (!animate) return draw(effect === 1 ? 1000 : 0);
  const step = (now) => { draw(Math.floor(now)); frame = requestAnimationFrame(step); };
  frame = requestAnimationFrame(step);
}
document.querySelectorAll("[data-effect]").forEach((button) => button.addEventListener("click", () => {
  effect = Number(button.dataset.effect);
  chosen = true;
  document.querySelectorAll("[data-effect]").forEach((b) => b.setAttribute("aria-pressed", b === button));
  loop();
}));
new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; loop(); }).observe(canvas);
