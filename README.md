# X Dark Grey

A tiny Chrome (Manifest V3) extension that replaces X / Twitter's pure-black
"Lights Out" background with a softer dark grey (`#1b1d1f`), and lifts the
surrounding surfaces and borders so contrast still reads well.

It only activates when you're on the Lights Out theme — the Default (white) and
Dim (navy) themes are left alone.

## How it works

X's UI is built with react-native-web, which generates thousands of hashed
atomic classes at runtime (`.r-kemksi { background-color: rgba(0,0,0,1) }`).
Those live in real stylesheet rules, not inline styles, and the class names
change on every deploy — so a static user stylesheet can't reliably override
them.

Instead, `dark-grey.js` walks the CSSOM and rewrites any rule that paints a
pure-black background, swapping in the grey. No class names are hard-coded, and
it's self-limiting: black background rules only exist while Lights Out is
active, so the other two themes are untouched. `dark-grey.css` handles the two
cases the sweep can't — the very first paint (so there's no black flash on load)
and inline `style` attributes.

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

…and the matching `GREY` / `GREY_RGB` constants at the top of `dark-grey.js`.
Reload the extension on `chrome://extensions` afterwards.

## Files

| File | Purpose |
| --- | --- |
| `manifest.json` | MV3 manifest, registers the content script on x.com / twitter.com |
| `dark-grey.js` | Theme detection + the CSSOM rewrite pass |
| `dark-grey.css` | First-paint background and inline-style overrides |

## Licence

MIT
