(function () {
  "use strict";

  // 1. "View all topics" disclosure panel dismissal
  const disclosures = Array.from(document.querySelectorAll(".series-topics-more"));
  disclosures.forEach(function (disclosure) {
    disclosure.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && disclosure.open) {
        event.preventDefault();
        disclosure.open = false;
        const summary = disclosure.querySelector("summary");
        if (summary) summary.focus({ preventScroll: true });
      }
    });
  });

  if (disclosures.length) {
    document.addEventListener("pointerdown", function (event) {
      disclosures.forEach(function (disclosure) {
        if (disclosure.open && !disclosure.contains(event.target)) disclosure.open = false;
      });
    });
  }

  // 2. Interactive Series stream filtering on /series/
  const shell = document.querySelector(".series-shell");
  if (!shell) return;
  const pills = Array.from(shell.querySelectorAll("[data-series-filter]"));
  const streams = Array.from(shell.querySelectorAll("[data-series-stream]"));
  const statusEl = shell.querySelector("[data-series-status]");
  if (!pills.length || !streams.length) return;

  function applyFilter(target, updateHash) {
    const valid = target === "all" || streams.some(function (el) {
      return el.getAttribute("data-series-stream") === target;
    });
    const activeKey = valid ? target : "all";

    let visibleStreams = 0;
    let visibleNotes = 0;

    streams.forEach(function (section) {
      const slug = section.getAttribute("data-series-stream");
      const show = activeKey === "all" || slug === activeKey;
      section.hidden = !show;
      if (show) {
        visibleStreams++;
        visibleNotes += Number(section.getAttribute("data-series-count")) || 0;
      }
    });

    pills.forEach(function (pill) {
      const isMatch = pill.getAttribute("data-series-filter") === activeKey;
      pill.classList.toggle("is-active", isMatch);
      if (isMatch) pill.setAttribute("aria-current", "true");
      else pill.removeAttribute("aria-current");
    });

    if (statusEl) {
      const nWord = visibleNotes === 1 ? "note" : "notes";
      const sWord = visibleStreams === 1 ? "stream" : "streams";
      statusEl.textContent = activeKey === "all"
        ? visibleNotes + " " + nWord + " · " + visibleStreams + " " + sWord
        : visibleNotes + " " + nWord;
    }

    if (updateHash && window.history && typeof window.history.replaceState === "function") {
      const nextUrl = activeKey === "all"
        ? window.location.pathname + window.location.search
        : window.location.pathname + window.location.search + "#series-" + activeKey;
      window.history.replaceState(null, "", nextUrl);
    }
  }

  pills.forEach(function (pill) {
    pill.addEventListener("click", function (event) {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const target = pill.getAttribute("data-series-filter") || "all";
      applyFilter(target, true);
    });
  });

  function syncFromHash() {
    const hash = window.location.hash || "";
    if (hash.indexOf("#series-") === 0 && hash !== "#series-streams") {
      const slug = hash.slice("#series-".length);
      applyFilter(slug, false);
    } else if (!hash || hash === "#series-streams") {
      applyFilter("all", false);
    }
  }

  window.addEventListener("hashchange", syncFromHash);
  syncFromHash();
})();
