/* Landing page: countdown, snow, trailer and clearance level. */
(() => {
  "use strict";
  const { cfg, $, $$, session, calm } = window.Examob;

  /* ---------- Countdown ---------- */
  const target = Date.parse(cfg.game.launchDate), spoken = $("#clock-spoken");
  const cells = Object.fromEntries($$("[data-unit]").map((el) => [el.dataset.unit, el]));
  $("#clock-note").textContent = cfg.game.dateConfirmed
    ? "until the gate opens on Meta Quest"
    : "Counting down to the launch month. The exact day is still to be announced.";
  let lastMinute = null, timer;
  const tick = () => {
    const left = target - Date.now();
    if (!(left > 0)) {
      clearInterval(timer);
      $(".digits").hidden = true;
      const text = cfg.game.dateConfirmed ? "I Am Watchman is out now on Meta Quest." : `Launching ${cfg.game.launchWindow}. Check the Meta Quest store for the day.`;
      $("#clock-note").textContent = text; spoken.textContent = "";
      return;
    }
    const s = Math.floor(left / 1000), v = { days: Math.floor(s / 86400), hours: Math.floor(s / 3600) % 24, minutes: Math.floor(s / 60) % 60, seconds: s % 60 };
    for (const k in v) cells[k].textContent = String(v[k]).padStart(2, "0");
    if (v.minutes !== lastMinute) { lastMinute = v.minutes; spoken.textContent = `${v.days} days, ${v.hours} hours and ${v.minutes} minutes to go`; }
  };
  timer = setInterval(tick, 1000); tick();

  /* ---------- Snow: runs only while the hero is on screen ---------- */
  const canvas = $(".snow"), g = canvas.getContext("2d");
  let w, h, flakes = [], raf = 0, visible = true, last = 0;
  const size = () => {
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
    flakes = Array.from({ length: Math.min(190, Math.round((w * h) / 6500)) }, () => {
      const z = Math.random() ** 2.2;
      return { x: Math.random() * w, y: Math.random() * h, z, r: 0.5 + z * 2.3, p: Math.random() * 6.28 };
    });
    draw(0);
  };
  const draw = (dt) => {
    g.clearRect(0, 0, w, h); g.fillStyle = "#E8EEF2";
    for (const f of flakes) {
      f.p += dt * 0.8;
      f.x -= dt * (16 + f.z * 62 + Math.sin(f.p) * 9); f.y += dt * (24 + f.z * 88);
      if (f.y > h + 4) { f.y = -4; f.x = Math.random() * (w + 80); }
      if (f.x < -4) f.x = w + 4;
      g.globalAlpha = 0.22 + f.z * 0.5;
      g.beginPath(); g.arc(f.x, f.y, f.r, 0, 6.28); g.fill();
    }
  };
  const loop = (t) => { draw(Math.min((t - last) / 1000, 0.05)); last = t; raf = requestAnimationFrame(loop); };
  const sync = () => {
    const run = visible && !document.hidden && !calm.matches;
    if (run && !raf) { last = performance.now(); raf = requestAnimationFrame(loop); }
    if (!run && raf) { cancelAnimationFrame(raf); raf = 0; }
  };
  size(); addEventListener("resize", size);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; sync(); }).observe(canvas);
  document.addEventListener("visibilitychange", sync); calm.addEventListener("change", sync);

  /* ---------- Trailer ---------- */
  const id = cfg.trailer.youtubeId, play = $("#play");
  if (id) {
    $("#trailer-title").textContent = "Watch the trailer"; $("#trailer-text").textContent = "Playing the video loads it from YouTube."; play.hidden = false;
    play.addEventListener("click", () => {
      const f = document.createElement("iframe");
      f.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1`;
      f.title = "I Am Watchman trailer"; f.allow = "autoplay; fullscreen; encrypted-media"; f.allowFullscreen = true;
      $(".trailer").replaceChildren(f); f.focus();
    });
  }

  /* ---------- Security clearance ---------- */
  const tasks = session.get("tasks") || {};
  const chip = $("#clear-btn"), panel = $("#clear-panel");
  const render = (announce) => {
    const n = ["explore", "inspect", "trailer"].filter((t) => tasks[t]).length, level = n === 3 ? 3 : n ? 2 : 1;
    $("#clear-label").textContent = "Clearance level " + level;
    $$(".pips i").forEach((p, i) => p.classList.toggle("lit", i < level));
    $$("[data-task]").forEach((li) => { li.classList.toggle("done", !!tasks[li.dataset.task]); $(".sr", li).textContent = tasks[li.dataset.task] ? " (done)" : " (to do)"; });
    $("#shut").hidden = level === 3; $("#opened").hidden = level !== 3;
    $("#clear-hint").textContent = level === 3 ? "The sealed page is open. It's in the Lore section." : "Reach level 3 to open the sealed page in the logbook.";
    if (level === 3) { const img = $("#opened img"); if (!img.src) img.src = img.dataset.src; }
    if (announce) $("#clear-live").textContent = level === 3 ? "Clearance level 3. The sealed page in the Lore section is open." : `Clearance level ${level}.`;
  };
  const complete = (t) => { if (tasks[t]) return; tasks[t] = true; session.set("tasks", tasks); render(true); };
  document.addEventListener("examob:task", (e) => complete(e.detail));
  const toggle = (open) => { panel.hidden = !open; chip.setAttribute("aria-expanded", open); };
  chip.addEventListener("click", () => toggle(panel.hidden));
  addEventListener("keydown", (e) => { if (e.key === "Escape" && !panel.hidden) { toggle(false); chip.focus(); } });
  document.addEventListener("click", (e) => { if (!e.target.closest(".clear")) toggle(false); });

  const seen = new Set();
  const watch = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    if (e.target.id === "trailer") return complete("trailer");
    seen.add(e.target.id); if (seen.size === 3) complete("explore");
  }), { rootMargin: "-35% 0px -35% 0px" });
  ["trailer", "games", "lore", "studio"].forEach((s) => watch.observe(document.getElementById(s)));
  render(false);
})();
