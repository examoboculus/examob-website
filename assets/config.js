/* ------------------------------------------------------------------
   Examob site settings. Everything you need to change before launch
   is in this file. No build step: save, upload, refresh.
------------------------------------------------------------------- */
window.EXAMOB_CONFIG = {
  game: {
    // Countdown target. The Meta listing says February 2027 with no day,
    // so this points at the first of the month. When you have the real
    // date, change it here and set dateConfirmed to true.
    launchDate: "2027-02-01T00:00:00Z",
    dateConfirmed: false,
    launchWindow: "February 2027",
  },

  links: {
    store: "https://www.meta.com/experiences/i-am-watchman-night-guard-horror-vr/1447449721794754/",
    supportEmail: "support@examob.com",
  },

  // Only the ones you fill in appear in the footer.
  social: {
    YouTube: "",
    TikTok: "",
    Instagram: "",
    Discord: "",
    X: "",
  },

  // Paste the ID from a YouTube link (the part after "v=").
  trailer: { youtubeId: "" },

  // Addresses that accept a JSON POST, e.g. a Formspree form URL.
  // preRegister empty: the form runs in preview mode and sends nothing.
  // contact empty: the form opens the visitor's email app instead.
  forms: { preRegister: "", contact: "" },

  headsets: ["Meta Quest 3", "Meta Quest 3S", "Meta Quest 2", "Another headset"],

  // examob-sans: put the .woff2 files in the assets folder and set
  // enabled to true. Until then the site uses the bundled Inter.
  font: {
    enabled: false,
    family: "examob-sans",
    files: [
      { weight: "400", url: "assets/examob-sans-regular.woff2" },
      { weight: "600", url: "assets/examob-sans-semibold.woff2" },
      { weight: "900", url: "assets/examob-sans-black.woff2" },
    ],
    // Optional: a JetBrains Mono .woff2 for codes and timestamps.
    monoUrl: "",
  },

  // Optional analytics script. It loads only after a visitor allows it.
  // If you add one, name the provider in cookie-policy.html and
  // privacy-policy.html first.
  analyticsScript: "",
};
