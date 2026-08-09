/*
 * X Dark Grey - content script
 * -----------------------------------------------------------------------
 * X's UI is built with react-native-web, which generates thousands of
 * atomic CSS classes at runtime (`.r-kemksi { background-color: rgba(0,0,0,1) }`
 * and friends). Because those live in real stylesheet rules -- not inline
 * styles -- a plain user stylesheet can't reliably out-specify them without
 * a brittle list of hashed class names that X rotates on every deploy.
 *
 * So instead of guessing selectors, we walk the CSSOM and rewrite any rule
 * that paints a pure-black background, swapping it for our grey. That is
 * both future-proof (no class names hard-coded) and self-limiting: those
 * black rules only exist while the "Lights Out" theme is active, so the
 * Default (white) and Dim (navy) themes are untouched.
 *
 * Rules are appended as X lazily loads UI, so we re-sweep -- cheaply, by
 * remembering how far into each sheet we've already looked.
 */

(function () {
  "use strict";

  /* ------------------------------------------------------------------ *
   * Palette - keep in sync with the :root block in dark-grey.css
   * ------------------------------------------------------------------ */

  var GREY = "#1b1d1f";
  var GREY_RGB = "27, 29, 31";

  var OPAQUE_BLACK = /^(?:black|#000(?:000)?|rgb\(0,\s*0,\s*0\)|rgba\(0,\s*0,\s*0,\s*1(?:\.0+)?\))$/i;
  var TRANSLUCENT_BLACK = /^rgba\(0,\s*0,\s*0,\s*(0?\.\d+)\)$/i;

  /* Original values, so a theme switch can be undone cleanly. */
  var originals = new Map();   // CSSStyleDeclaration -> previous colour
  var progress = new WeakMap(); // CSSStyleSheet -> rules already inspected
  var active = false;

  /* ------------------------------------------------------------------ *
   * Rule rewriting
   * ------------------------------------------------------------------ */

  function recolor(style) {
    var bg = style.backgroundColor;
    if (!bg) return false;

    var next;
    if (OPAQUE_BLACK.test(bg)) {
      next = GREY;
    } else {
      var m = TRANSLUCENT_BLACK.exec(bg);
      if (!m) return false;
      // Sticky headers sit on top of the timeline at ~65% black; nudge the
      // alpha up slightly so the grey still reads as a distinct surface.
      next = "rgba(" + GREY_RGB + ", " + Math.min(1, parseFloat(m[1]) + 0.07) + ")";
    }

    if (!originals.has(style)) originals.set(style, bg);
    style.setProperty("background-color", next, "important");
    return true;
  }

  function sweepSheet(sheet) {
    var rules;
    try {
      rules = sheet.cssRules; // throws on cross-origin sheets
    } catch (e) {
      return;
    }
    if (!rules) return;

    var from = progress.get(sheet) || 0;
    if (from > rules.length) from = 0; // sheet was reset; start over
    for (var i = from; i < rules.length; i++) {
      var rule = rules[i];
      if (rule.style) recolor(rule.style);
      else if (rule.cssRules) sweepSheet(rule); // @media / @supports blocks
    }
    progress.set(sheet, rules.length);
  }

  function sweep() {
    var sheets = document.styleSheets;
    for (var i = 0; i < sheets.length; i++) sweepSheet(sheets[i]);
  }

  function restore() {
    originals.forEach(function (bg, style) {
      style.setProperty("background-color", bg);
    });
    originals.clear();
    progress = new WeakMap();
  }

  /* ------------------------------------------------------------------ *
   * Theme detection
   * ------------------------------------------------------------------ */

  function isLightsOut() {
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      var c = (meta.getAttribute("content") || "").trim().toLowerCase();
      if (c === "#000000" || c === "#000") return true;
      if (c === GREY) return true; // already ours
      if (c) return false;         // Default / Dim theme
    }
    if (!document.body) return true; // assume yes until we know better
    var bg = getComputedStyle(document.body).backgroundColor;
    return bg === "rgb(0, 0, 0)" || bg === "rgba(0, 0, 0, 1)" || bg === "rgb(27, 29, 31)";
  }

  function apply() {
    var on = isLightsOut();

    if (on !== active) {
      active = on;
      document.documentElement.classList.toggle("xdg-on", on);
      if (!on) {
        restore();
        return;
      }
    }
    if (!on) return;

    sweep();

    // Keep the browser's own tab/toolbar tint in step with the page.
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta && meta.getAttribute("content") !== GREY) {
      meta.setAttribute("content", GREY);
    }
  }

  /* ------------------------------------------------------------------ *
   * Scheduling
   * ------------------------------------------------------------------ */

  var queued = false;
  function schedule() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(function () {
      queued = false;
      apply();
    });
  }

  apply();
  document.addEventListener("DOMContentLoaded", schedule);
  window.addEventListener("load", schedule);

  // X appends new atomic rules as you navigate around the SPA. DOM churn is
  // a good proxy for "new styles may exist", and the sheet-progress cache
  // keeps each pass to just the rules we haven't seen yet.
  new MutationObserver(schedule).observe(document.documentElement, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["content", "style", "class"]
  });

  // Safety net for rules inserted without any accompanying DOM change.
  setInterval(schedule, 1000);
})();
