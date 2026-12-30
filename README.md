# Examob website

The site for Examob and *I Am Watchman*. Plain HTML, CSS and JavaScript with no build step: open `index.html` to view it, or upload the files to any web host.

## Settings

Edit `assets/config.js`. It holds the launch date, store link, support email, social links, trailer, form addresses, headset list and fonts.

## Before you go live

- [ ] **Launch date.** The store says February 2027, so the countdown points at 1 February. Set the real date and `dateConfirmed: true`.
- [ ] **Support mailbox.** `support@examob.com` must exist and be read. Data deletion requests go there.
- [ ] **Privacy policy.** Check every row of the "Data in the game" table against the real build, including Unity services, crash reporting, cloud saves and permissions. Correct anything that differs.
- [ ] **Pre-registration.** Add a form address in `forms.preRegister`. Until then the form shows a notice and sends nothing.
- [ ] **Artwork.** The images are concept renders made for this site, not game footage. Replace them with real key art using the same file names.
- [ ] **Fonts.** Add the `examob-sans` `.woff2` files to `assets/` and set `font.enabled: true`. The site uses Inter until then.
- [ ] **Trailer and social links.** Fill them in when they exist.

## Files

| File | What it is |
| --- | --- |
| `index.html` | Landing page |
| `privacy-policy.html`, `terms-of-service.html`, `cookie-policy.html` | Legal pages |
| `support.html`, `press-kit.html` | Contact form and press downloads |
| `assets/config.js` | Settings |
| `assets/site.js` | Menu, sound, cookie choice, forms, pre-registration |
| `assets/home.js` | Countdown, snow, trailer, clearance level |
| `assets/checkpoint.js` | Guard-booth inspection and its visitors |
| `assets/site.css` | Styles |

Inter is used under the SIL Open Font License (`assets/inter-font-license.txt`).
