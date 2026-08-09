# X Dark Grey

A tiny Chrome (Manifest V3) extension that replaces X / Twitter's pure-black
"Lights Out" background with a softer dark grey (`#1b1d1f`), and lifts the
surrounding surfaces and borders so contrast still reads well.

It only activates when you're on the Lights Out theme — the Default (white) and
Dim (navy) themes are left alone.

## Install (load unpacked)

1. Download or clone this repo.
2. Open `chrome://extensions` in Chrome (or any Chromium browser).
3. Turn on **Developer mode** (top-right toggle).
4. Click **Load unpacked** and pick this folder.
5. Open [x.com](https://x.com) — the background is now dark grey.

## Customising the colour

Edit the variables at the top of `dark-grey.css`:

```css
:root {
  --xdg-bg: #1b1d1f;        /* page background      */
  --xdg-surface: #212427;   /* cards, modals        */
  --xdg-surface-2: #2a2e31; /* inputs, hover states */
  --xdg-border: #33383c;    /* dividers             */
}
```

Also update the `GREY` constant in `dark-grey.js` if you want the browser
theme-color to match. Reload the extension on `chrome://extensions` afterwards.

## Files

| File | Purpose |
| --- | --- |
| `manifest.json` | MV3 manifest, registers the content script on x.com / twitter.com |
| `dark-grey.css` | All the restyling |
| `dark-grey.js` | Detects the Lights Out theme and toggles the `xdg-on` flag |

## Licence

MIT
