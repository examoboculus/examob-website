/* The guard-booth inspection. Add or edit visitors in VISITORS. */
(() => {
  "use strict";
  const { $, $$, sound } = window.Examob;
  const TODAY = "14 January";

  const VISITORS = [
    {
      name: "Marek Dolny", job: "Courier", until: "28 February", parcel: "1 parcel, 2.4 kg. Declared: books.", time: "22:41", breath: true, snow: true,
      face: { skin: "#b98f76", hat: "#3b3f40", coat: "#4a5148", scarf: "#7b3a34", brow: "#3a2c24", beard: "#4b392e", jaw: 60 },
      see: {
        face: "Same broad jaw and beard as the photo. He breathes out and the glass clouds between you.",
        permit: `Valid until 28 February. The booth calendar says ${TODAY}.`,
        parcel: "The scale settles at 2.4 kg. The corners feel like books.",
      },
      answer: "allow", why: "His face, permit and parcel all agree. The barrier goes up.",
      miss: "Nothing was wrong with him. He waits in the cold while you check again, and the books arrive late.",
    },
    {
      name: "Ilona Vesk", job: "Courier", until: "12 January", parcel: "1 parcel, 0.6 kg. Declared: medicine.", time: "01:17", breath: true, snow: true,
      face: { skin: "#c6a18b", hat: "#5b4a3b", coat: "#39424d", scarf: "#a8adb0", brow: "#5a4334", hair: "#5a4334", jaw: 52 },
      see: {
        face: "Same face as the photo, a little more tired. Her breath hangs in the lamplight.",
        permit: `Valid until 12 January. The booth calendar says ${TODAY}.`,
        parcel: "0.6 kg, as declared. A pharmacy label, slightly wet.",
      },
      answer: "deny", why: "Her permit ran out two days ago. She nods, as if she hoped you wouldn't look.",
      miss: "Her permit ran out two days ago. The date was the only thing wrong.",
    },
    {
      name: "Tomas Hrel", job: "Resident", until: "30 June", parcel: "Nothing to declare.", time: "03:12", breath: false, snow: false,
      face: { skin: "#a99a90", hat: "#2c3138", coat: "#2b2f36", scarf: "#535b63", brow: "#25211f", jaw: 55 },
      see: {
        face: "An exact match for the photo. Even the expression. The glass between you stays clear.",
        permit: `Valid until 30 June. The booth calendar says ${TODAY}.`,
        parcel: "His hands are empty. It has snowed since midnight and his shoulders are dry.",
      },
      answer: "report", why: "Minus nineteen, and no breath on the glass. You pick up the phone. When you look back, the road is empty.",
      miss: "His papers were perfect. But it's minus nineteen out there, and he wasn't breathing.",
    },
  ];

  // One drawing serves both the visitor and the ID photo, so any
  // difference between them is always a deliberate one.
  const bust = (f, snow) => `
    <path d="M58 440c4-74 44-104 96-116h92c52 12 92 42 96 116z" fill="${f.coat}"/>
    <path d="M200 330v110h142c-4-74-44-104-96-116z" fill="#000" opacity=".2"/>
    <path d="M200 352v88" stroke="#000" stroke-opacity=".35" stroke-width="3"/>
    ${snow ? '<path d="M84 364c14-22 38-34 66-39l6 7c-30 6-52 18-66 37zM316 364c-14-22-38-34-66-39l-6 7c30 6 52 18 66 37z" fill="#dfe8ee"/>' : ""}
    ${f.hair ? `<path d="M138 190c-12 60-8 110 2 140h120c10-30 14-80 2-140z" fill="${f.hair}"/>` : ""}
    <path d="M${200 - f.jaw} 188c-2 52 2 84 20 106 12 14 26 20 40 20s28-6 40-20c18-22 22-54 20-106z" fill="${f.skin}"/>
    <path d="M200 188v126c14 0 28-6 40-20 18-22 22-54 20-106z" fill="#000" opacity=".16"/>
    ${f.beard ? `<path d="M${201 - f.jaw} 244c4 38 14 78 59 78s55-40 59-78c-10 14-20 18-30 16-8-8-50-8-58 0-10 2-20-2-30-16z" fill="${f.beard}"/>` : ""}
    <path d="M156 216q16-9 32-1M212 215q16-8 32 1" fill="none" stroke="${f.brow}" stroke-width="6" stroke-linecap="round"/>
    <path d="M160 232q12-9 25 0-12 7-25 0zM215 232q13-9 25 0-13 7-25 0z" fill="#d8d6d0"/>
    <circle cx="173" cy="231.500" r="4.600" fill="#15181b"/><circle cx="227" cy="231.500" r="4.600" fill="#15181b"/>
    <path d="M158 231q14-11 29-1M213 230q15-10 29 1M163 243q10 5 20 1M217 244q10 4 20-1" fill="none" stroke="#000" stroke-opacity=".42" stroke-width="2.200" stroke-linecap="round"/>
    <path d="M198 226c-2 16-8 26-9 33 3 5 17 6 22 1" fill="none" stroke="#000" stroke-opacity=".36" stroke-width="3" stroke-linecap="round"/>
    <path d="M184 281q16 4 32 0" fill="none" stroke="#50302a" stroke-width="4" stroke-linecap="round"/>
    <path d="M140 312c22 16 98 16 120 0l12 34c-40 22-104 22-144 0z" fill="${f.scarf}"/>
    <path d="M150 330c30 12 70 12 100 0" fill="none" stroke="#000" stroke-opacity=".25" stroke-width="4"/>
    <path d="M132 202c-10-60 18-98 68-98s78 38 68 98c-6-12-12-18-20-20-30-7-66-7-96 0-8 2-14 8-20 20z" fill="${f.hat}"/>
    <path d="M132 200c-6 26-6 48 2 64 8-2 14-12 14-28v-52c-8 2-12 8-16 16zM268 200c6 26 6 48-2 64-8-2-14-12-14-28v-52c8 2 12 8 16 16z" fill="${f.hat}"/>
    <path d="M144 190c4-22 8-34 16-38 26-8 54-8 80 0 8 4 12 16 16 38-34-12-78-12-112 0z" fill="#fff" opacity=".09"/>
    ${snow ? '<path d="M150 128c14-18 30-25 50-25s36 7 50 25c-10-7-18-6-26-10-14 6-30-2-42 4-10-2-20 0-32 6z" fill="#e6eef3"/>' : ""}`;

  const scene = (v) => `
    <svg viewBox="0 0 400 440" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
      <defs>
        <linearGradient id="night" x2="0" y2="1"><stop stop-color="#0c1219"/><stop offset=".75" stop-color="#25323e"/><stop offset="1" stop-color="#3a4753"/></linearGradient>
        <radialGradient id="lamp" cx=".5" cy="1.050" r=".95"><stop stop-color="#e0a45d" stop-opacity=".34"/><stop offset="1" stop-color="#d99b52" stop-opacity="0"/></radialGradient>
        <radialGradient id="cold" cx=".84" cy=".22" r=".5"><stop stop-color="#b9dcf4" stop-opacity=".5"/><stop offset="1" stop-color="#7cc4fa" stop-opacity="0"/></radialGradient>
        <filter id="soft"><feGaussianBlur stdDeviation="9"/></filter>
      </defs>
      <rect x="-300" width="1000" height="440" fill="url(#night)"/><rect x="-300" width="1000" height="440" fill="url(#cold)"/>
      <path d="M-300 340q180-22 340-8t340-6 320 6v110h-1000z" fill="#4b5a67" opacity=".5"/>
      <g fill="#e8eef2">${Array.from({ length: 64 }, (_, i) => `<circle cx="${(i * 137) % 780 - 190}" cy="${(i * 89) % 430}" r="${1 + (i % 4) * .6}" opacity="${.25 + (i % 5) * .1}"/>`).join("")}</g>
      ${bust(v.face, v.snow)}
      ${v.breath ? '<g class="breath" filter="url(#soft)" fill="#eef4f8"><ellipse cx="206" cy="276" rx="34" ry="20"/><ellipse cx="228" cy="262" rx="26" ry="18"/></g>' : ""}
      <rect x="-300" width="1000" height="440" fill="url(#lamp)"/>
    </svg><p class="time">${v.time}, minus 19 °C</p>`;

  const el = { window: $("#visitor"), permit: $("#permit"), out: $("#readout"), verdict: $("#verdict") };
  const stamps = $$(".stamp"), looks = $$("[data-look]");
  let at = 0, right = 0;

  const load = () => {
    const v = VISITORS[at];
    el.window.innerHTML = scene(v);
    el.permit.innerHTML = `<h3>Gate permit</h3>
      <div class="photo"><svg viewBox="100 90 200 250" aria-hidden="true">${bust(v.face, false)}</svg></div>
      <dl><div><dt>Name</dt><dd>${v.name}</dd></div><div><dt>Status</dt><dd>${v.job}</dd></div><div><dt>Valid until</dt><dd>${v.until}</dd></div></dl>
      <p class="parcel">${v.parcel}</p>`;
    el.out.textContent = `Visitor ${at + 1} of ${VISITORS.length} is at the window. Check the face, the permit and the parcel, then stamp.`;
    el.verdict.textContent = "";
    looks.forEach((b) => b.setAttribute("aria-pressed", "false"));
    stamps.forEach((b) => (b.disabled = false));
  };

  looks.forEach((b) => b.addEventListener("click", () => {
    looks.forEach((o) => o.setAttribute("aria-pressed", o === b));
    el.out.textContent = VISITORS[at].see[b.dataset.look];
    sound.click();
  }));

  stamps.forEach((b) => b.addEventListener("click", () => {
    const v = VISITORS[at], pick = b.dataset.stamp, ok = pick === v.answer, end = at === VISITORS.length - 1;
    if (ok) right++;
    sound.stamp();
    const ink = document.createElement("span");
    ink.className = "ink " + pick; ink.textContent = pick.toUpperCase(); ink.setAttribute("aria-hidden", "true");
    el.permit.append(ink);
    stamps.forEach((s) => (s.disabled = true));

    const p = document.createElement("p"), next = document.createElement("button");
    p.textContent = ok ? v.why : `Wrong stamp. ${v.miss}`;
    if (end) p.textContent += ` Shift over: ${right} of ${VISITORS.length} correct.`;
    next.type = "button"; next.className = "btn btn-ghost"; next.textContent = end ? "Work the shift again" : "Next visitor";
    next.addEventListener("click", () => {
      if (end) { at = 0; right = 0; } else at++;
      load(); looks[0].focus({ preventScroll: true });
    });
    el.verdict.replaceChildren(p, next); next.focus({ preventScroll: true });
    if (end) document.dispatchEvent(new CustomEvent("examob:task", { detail: "inspect" }));
  }));

  load();
})();
