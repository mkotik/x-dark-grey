/*
 * X Dark Grey - content script
 *
 * X ships three themes: Default (white), Dim (navy #15202b) and
 * Lights Out (pure black #000). We only want to intervene on Lights Out,
 * so this script watches the page background and toggles an `xdg-on`
 * class on <html>. All the actual restyling lives in dark-grey.css.
 */

(function () {
  "use strict";

  var GREY = "#1b1d1f";
  var root = document.documentElement;

  function isBlackTheme() {
    // Before React boots, X writes the theme colour straight onto <body>
    // (and a matching <meta name="theme-color">). After boot the computed
    // background of <body> is the source of truth.
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      var c = (meta.getAttribute("content") || "").trim().toLowerCase();
      if (c === "#000000" || c === "#000" || c === "rgb(0, 0, 0)") return true;
      if (c && c !== GREY) return false;
    }

    if (!document.body) return false;
    var bg = getComputedStyle(document.body).backgroundColor;
    return bg === "rgb(0, 0, 0)" || bg === "rgba(0, 0, 0, 1)";
  }

  function sync() {
    var on = isBlackTheme();
    root.classList.toggle("xdg-on", on);

    // Keep the browser chrome (tab strip / mobile status bar) in step.
    var meta = document.querySelector('meta[name="theme-color"]');
    if (on && meta && meta.getAttribute("content") !== GREY) {
      meta.setAttribute("content", GREY);
    }
  }

  // Apply as early as possible, then again once the body exists.
  sync();
  document.addEventListener("DOMContentLoaded", sync);
  window.addEventListener("load", sync);

  // X is a SPA and lets you flip themes without a reload, so keep watching.
  var mo = new MutationObserver(function () {
    sync();
  });

  function observe() {
    if (document.head) {
      mo.observe(document.head, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ["content"]
      });
    }
    if (document.body) {
      mo.observe(document.body, {
        attributes: true,
        attributeFilter: ["style", "class"]
      });
    }
    if (!document.body) requestAnimationFrame(observe);
  }
  observe();
})();
