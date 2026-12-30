/* Shared behaviour for every page. Settings live in config.js. */
(() => {
  "use strict";
  const cfg = window.EXAMOB_CONFIG;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const calm = matchMedia("(prefers-reduced-motion: reduce)");

  // Storage can throw in private windows, so every access is wrapped.
  const store = (area) => ({
    get(k) { try { return JSON.parse(window[area].getItem("examob:" + k)); } catch { return null; } },
    set(k, v) { try { window[area].setItem("examob:" + k, JSON.stringify(v)); } catch { /* not saved */ } },
    remove(k) { try { window[area].removeItem("examob:" + k); } catch { /* nothing to remove */ } },
  });
  const local = store("localStorage"), session = store("sessionStorage");

  /* ---------- Config: links, fonts, social ---------- */
  $$("[data-link=store]").forEach((a) => (a.href = cfg.links.store));
  $$("[data-link=email]").forEach((a) => {
    a.href = "mailto:" + cfg.links.supportEmail;
    a.textContent = cfg.links.supportEmail;
  });
  $$("[data-window]").forEach((el) => (el.textContent = cfg.game.launchWindow));

  const faces = cfg.font.enabled ? cfg.font.files.map((f) => [cfg.font.family, f.url, f.weight]) : [];
  if (cfg.font.monoUrl) faces.push(["JetBrains Mono", cfg.font.monoUrl, "100 800"]);
  if (faces.length) {
    const style = document.createElement("style");
    style.textContent = faces.map(([n, u, w]) =>
      `@font-face{font-family:"${n}";src:url("${new URL(u, document.baseURI)}") format("woff2");font-weight:${w};font-display:swap}`).join("");
    document.head.append(style);
  }

  const social = $("#social");
  const profiles = Object.entries(cfg.social).filter(([, url]) => url);
  if (social && profiles.length) {
    social.hidden = false;
    $("ul", social).append(...profiles.map(([name, url]) => {
      const li = document.createElement("li"), a = document.createElement("a");
      a.href = url; a.textContent = name; a.rel = "noopener"; li.append(a); return li;
    }));
  }

  /* ---------- Menu ---------- */
  const menuBtn = $(".menu-btn"), nav = $("#nav");
  const setMenu = (open) => { nav.classList.toggle("open", open); menuBtn.setAttribute("aria-expanded", open); };
  menuBtn.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
  nav.addEventListener("click", (e) => e.target.closest("a") && setMenu(false));
  addEventListener("keydown", (e) => {
    if (e.key === "Escape" && nav.classList.contains("open")) { setMenu(false); menuBtn.focus(); }
  });

  /* ---------- Sound: synthesised, off until asked for ---------- */
  const sound = {
    on: false, ctx: null, wind: null,
    noise(seconds) {
      const b = this.ctx.createBuffer(1, this.ctx.sampleRate * seconds, this.ctx.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const src = this.ctx.createBufferSource(); src.buffer = b; return src;
    },
    set(on) {
      this.on = on;
      if (on && !this.ctx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return;
        this.ctx = new Ctx();
        const src = this.noise(6), low = this.ctx.createBiquadFilter(), lfo = this.ctx.createOscillator(), depth = this.ctx.createGain();
        this.wind = this.ctx.createGain(); this.wind.gain.value = 0; src.loop = true;
        low.type = "bandpass"; low.frequency.value = 320; low.Q.value = 0.8;
        lfo.frequency.value = 0.09; depth.gain.value = 140; lfo.connect(depth).connect(low.frequency); lfo.start();
        src.connect(low).connect(this.wind).connect(this.ctx.destination); src.start();
      }
      if (!this.ctx) return;
      if (on) this.ctx.resume();
      this.wind.gain.setTargetAtTime(on ? 0.05 : 0, this.ctx.currentTime, 0.4);
    },
    hit(freq, length, level, cutoff) {
      if (!this.on || !this.ctx) return;
      const t = this.ctx.currentTime, osc = this.ctx.createOscillator(), g = this.ctx.createGain();
      osc.frequency.setValueAtTime(freq, t); osc.frequency.exponentialRampToValueAtTime(freq / 3, t + length);
      g.gain.setValueAtTime(level, t); g.gain.exponentialRampToValueAtTime(0.001, t + length);
      osc.connect(g).connect(this.ctx.destination); osc.start(t); osc.stop(t + length);
      const n = this.noise(length), f = this.ctx.createBiquadFilter(), ng = this.ctx.createGain();
      f.type = "lowpass"; f.frequency.value = cutoff;
      ng.gain.setValueAtTime(level * 0.6, t); ng.gain.exponentialRampToValueAtTime(0.001, t + length * 0.6);
      n.connect(f).connect(ng).connect(this.ctx.destination); n.start(t);
    },
    stamp() { this.hit(130, 0.2, 0.55, 900); },
    click() { this.hit(900, 0.04, 0.08, 4000); },
  };
  const soundBtn = $(".sound");
  soundBtn.addEventListener("click", () => {
    const on = soundBtn.getAttribute("aria-pressed") !== "true";
    soundBtn.setAttribute("aria-pressed", on);
    sound.set(on);
  });
  document.addEventListener("visibilitychange", () => {
    if (sound.ctx && sound.on) document.hidden ? sound.ctx.suspend() : sound.ctx.resume();
  });

  /* ---------- Cookie choice ---------- */
  const consent = $("#consent");
  const loadAnalytics = () => {
    if (!cfg.analyticsScript || $("#analytics")) return;
    const s = document.createElement("script");
    s.id = "analytics"; s.src = cfg.analyticsScript; s.async = true; document.head.append(s);
  };
  const askConsent = (show) => { consent.hidden = !show; document.body.classList.toggle("asking", show); };
  const choice = local.get("consent");
  if (choice === "all") loadAnalytics();
  askConsent(!choice);
  consent.addEventListener("click", (e) => {
    const b = e.target.closest("[data-consent]");
    if (!b) return;
    const had = !!$("#analytics");
    local.set("consent", b.dataset.consent); askConsent(false);
    if (b.dataset.consent === "all") loadAnalytics(); else if (had) location.reload();
  });
  $$("[data-cookie-settings]").forEach((b) => b.addEventListener("click", () => {
    askConsent(true); $("button", consent).focus();
  }));

  /* ---------- Forms ---------- */
  const post = async (url, data) => {
    const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(data) });
    if (!r.ok) throw new Error("HTTP " + r.status);
  };
  const check = (form) => {
    let first = null;
    $$("input,select,textarea", form).forEach((f) => {
      const bad = !f.checkValidity(), msg = document.getElementById(f.id + "-err");
      f.setAttribute("aria-invalid", bad);
      if (msg) msg.textContent = bad ? msg.dataset.msg : "";
      if (bad && !first) first = f;
    });
    first?.focus();
    return !first;
  };

  /* ---------- Pre-registration ---------- */
  const dialog = $("#register");
  if (dialog) {
    const form = $("form", dialog), done = $("#pass-view"), status = $("#reg-status"), live = !!cfg.forms.preRegister;
    $("#headset").append(...cfg.headsets.map((h) => new Option(h, h)));
    $("#preview-note").hidden = live;

    const newId = () => {
      const set = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", r = crypto.getRandomValues(new Uint8Array(8));
      const c = [...r].map((n) => set[n % set.length]).join("");
      return `WM-${c.slice(0, 4)}-${c.slice(4)}`;
    };
    const showPass = (pass) => {
      $("#pass-id").textContent = pass.id; $("#pass-headset").textContent = pass.headset; $("#pass-date").textContent = pass.date;
      $("#pass-note").textContent = pass.sent
        ? "You're on the list. We'll email you when I Am Watchman launches."
        : "This pass is saved on this device only. Your email was not sent, so wishlist the game on Meta Quest to be told when it launches.";
      form.hidden = true; $("#reg-intro").hidden = true; done.hidden = false; $("#reg-title").textContent = "Clearance granted";
    };
    const showForm = () => { form.hidden = false; $("#reg-intro").hidden = false; done.hidden = true; $("#reg-title").textContent = "Pre-register"; status.textContent = ""; };

    $$("[data-register]").forEach((b) => b.addEventListener("click", () => {
      const saved = local.get("pass");
      // A preview pass must not stop someone signing up once email is connected.
      saved && (saved.sent || !live) ? showPass(saved) : showForm();
      dialog.showModal();
    }));
    dialog.addEventListener("click", (e) => { if (e.target === dialog || e.target.closest("[data-close]")) dialog.close(); });

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!check(form)) return;
      const btn = $("[type=submit]", form), headset = $("#headset").value;
      const pass = { id: newId(), headset, date: new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }), sent: live };
      btn.disabled = true;
      try {
        if (live) await post(cfg.forms.preRegister, { email: $("#email").value, headset, watchmanId: pass.id, consent: true });
        local.set("pass", pass); form.reset(); showPass(pass); sound.stamp(); $("#copy-id").focus();
      } catch {
        status.textContent = "Your registration didn't go through. Check your connection and press Pre-register again.";
      } finally { btn.disabled = false; }
    });

    $("#copy-id").addEventListener("click", async (e) => {
      const btn = e.currentTarget, id = $("#pass-id");
      try { await navigator.clipboard.writeText(id.textContent); btn.textContent = "Copied"; }
      catch { getSelection().selectAllChildren(id); btn.textContent = "Selected, now copy it"; }
      setTimeout(() => (btn.textContent = "Copy ID"), 2200);
    });
    $("#forget-pass").addEventListener("click", () => { local.remove("pass"); showForm(); $("#email").focus(); });
  }

  /* ---------- Contact ---------- */
  const contact = $("#contact-form");
  if (contact) {
    const wanted = new URLSearchParams(location.search).get("topic");
    if (wanted) [...$("#topic").options].forEach((o) => { if (o.dataset.key === wanted) o.selected = true; });
    const live = !!cfg.forms.contact, status = $("#contact-status"), btn = $("[type=submit]", contact);
    btn.textContent = live ? "Send message" : "Open in email app";
    $("#mail-note").hidden = live;
    contact.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!check(contact)) return;
      const d = Object.fromEntries(new FormData(contact));
      if (!live) {
        const body = `${d.message}\n\n${d.name}\n${d.email}${d.device ? "\nHeadset: " + d.device : ""}`;
        location.href = `mailto:${cfg.links.supportEmail}?subject=${encodeURIComponent(d.topic)}&body=${encodeURIComponent(body)}`;
        status.textContent = `Your email app should open with the message filled in. If it doesn't, write to ${cfg.links.supportEmail}.`;
        return;
      }
      btn.disabled = true;
      try { await post(cfg.forms.contact, d); contact.reset(); status.textContent = "Message sent. We'll reply by email."; }
      catch { status.textContent = `The message didn't send. Try again, or write to ${cfg.links.supportEmail}.`; }
      finally { btn.disabled = false; }
    });
  }

  /* ---------- Scroll reveals ---------- */
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    }), { rootMargin: "0px 0px -8% 0px" });
    $$(".reveal").forEach((el) => io.observe(el));
  } else $$(".reveal").forEach((el) => el.classList.add("in"));

  window.Examob = { cfg, $, $$, local, session, sound, calm };
})();
