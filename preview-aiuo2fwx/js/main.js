/* NYE · Val di Fassa: countdown, nav, scroll reveals, media slots, snow */

// ---------- Countdown to midnight, Italian time (CET = UTC+1 on 1 January) ----------
const TARGET = new Date("2027-01-01T00:00:00+01:00").getTime();
const $ = id => document.getElementById(id);
const pad = n => String(n).padStart(2, "0");

function tick() {
  const diff = TARGET - Date.now();
  if (diff <= 0) {
    // Set every second so it follows a language switch too
    const cd = $("countdown");
    cd.classList.add("done");
    cd.textContent = I18N.t("cd.done", "Happy New Year 2027");
    $("heroSub").textContent = "Val di Fassa · 01 · 01 · 2027";
    return;
  }
  $("cdD").textContent = pad(Math.floor(diff / 864e5));
  $("cdH").textContent = pad(Math.floor(diff / 36e5) % 24);
  $("cdM").textContent = pad(Math.floor(diff / 6e4) % 60);
  $("cdS").textContent = pad(Math.floor(diff / 1e3) % 60);
}
tick();
setInterval(tick, 1000);

// ---------- Nav: solid background after scrolling, mobile menu ----------
const nav = $("nav"), toggle = $("navToggle"), links = $("navLinks");
const onScroll = () => nav.classList.toggle("scrolled", scrollY > 40);
addEventListener("scroll", onScroll, { passive: true });
onScroll();
toggle.addEventListener("click", () => {
  const open = links.classList.toggle("open");
  toggle.setAttribute("aria-expanded", open);
});
links.addEventListener("click", e => {
  if (e.target.tagName === "A") { links.classList.remove("open"); toggle.setAttribute("aria-expanded", "false"); }
});

// ---------- Reveal elements as they scroll into view ----------
const revealer = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); revealer.unobserve(e.target); } });
}, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });
document.querySelectorAll(".reveal").forEach(el => revealer.observe(el));

// ---------- Media slots: show a placeholder until the real file exists in media/ ----------
function placeholder(el) {
  const ph = document.createElement("div");
  ph.className = "ph";
  ph.textContent = el.dataset.placeholder || "Photo";
  if (el.dataset.ph) ph.dataset.i18n = el.dataset.ph;
  el.replaceWith(ph);
  if (ph.dataset.i18n) I18N.register(ph);
}
document.querySelectorAll("img[data-media]").forEach(img => {
  if (img.complete && img.naturalWidth === 0) placeholder(img);
  else img.addEventListener("error", () => placeholder(img), { once: true });
});
document.querySelectorAll("video[data-media]").forEach(async video => {
  const src = video.querySelector("source")?.getAttribute("src");
  try {
    const r = await fetch(src, { method: "HEAD" });
    if (!r.ok) throw 0;
  } catch { placeholder(video); return; }
  // Play only while visible (saves battery and data on phones)
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting) { video.preload = "auto"; video.play().catch(() => {}); }
    else video.pause();
  }, { threshold: 0.2 }).observe(video);
});

// ---------- Light snowfall over the hero ----------
(function snow() {
  const cv = $("snow");
  if (!cv || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const cx = cv.getContext("2d");
  const dpr = Math.min(devicePixelRatio || 1, 2);
  let W, H, flakes = [], running = true;
  const resize = () => {
    W = cv.width = cv.offsetWidth * dpr;
    H = cv.height = cv.offsetHeight * dpr;
    const n = Math.round((cv.offsetWidth * cv.offsetHeight) / 9000);
    flakes = Array.from({ length: n }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      r: (Math.random() * 1.6 + .4) * dpr,
      v: (Math.random() * .5 + .25) * dpr,
      d: Math.random() * Math.PI * 2,
      a: Math.random() * .5 + .25
    }));
  };
  resize();
  addEventListener("resize", resize);
  // Stop drawing when the hero is off screen
  new IntersectionObserver(([e]) => { running = e.isIntersecting; if (running) requestAnimationFrame(draw); }).observe(cv);
  function draw(t) {
    if (!running) return;
    cx.clearRect(0, 0, W, H);
    for (const f of flakes) {
      f.y += f.v;
      f.x += Math.sin(t / 2400 + f.d) * .3 * dpr;
      if (f.y > H) { f.y = -4; f.x = Math.random() * W; }
      cx.globalAlpha = f.a;
      cx.fillStyle = "#fff";
      cx.beginPath(); cx.arc(f.x, f.y, f.r, 0, 6.283); cx.fill();
    }
    requestAnimationFrame(draw);
  }
})();

// ---------- Slow background snow over the whole page ----------
(function bgSnow() {
  const cv = $("snowBg");
  if (!cv || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const cx = cv.getContext("2d");
  const dpr = Math.min(devicePixelRatio || 1, 2);
  let W = 0, H, flakes = [];
  const resize = () => {
    const w = innerWidth * dpr;
    H = cv.height = innerHeight * dpr;
    if (w === W && flakes.length) return; // phone address bar: keep the flakes
    W = cv.width = w;
    const n = Math.round((innerWidth * innerHeight) / 14000);
    flakes = Array.from({ length: n }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      r: (Math.random() * 1.5 + .8) * dpr,
      v: (Math.random() * .25 + .12) * dpr,
      d: Math.random() * Math.PI * 2,
      a: Math.random() * .35 + .3
    }));
  };
  resize();
  addEventListener("resize", resize);
  function draw(t) {
    if (!document.hidden) {
      cx.clearRect(0, 0, W, H);
      cx.fillStyle = "#fff";
      for (const f of flakes) {
        f.y += f.v;
        f.x += Math.sin(t / 3200 + f.d) * .2 * dpr;
        if (f.y > H + 4) { f.y = -4; f.x = Math.random() * W; }
        cx.globalAlpha = f.a;
        cx.beginPath(); cx.arc(f.x, f.y, f.r, 0, 6.283); cx.fill();
      }
    }
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
})();
