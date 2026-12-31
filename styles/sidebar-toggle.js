(function () {
  var STORAGE_KEY = "cheatsheets-hide-nav";
  var CLASS_NAME = "sidebar-hidden";
  var BTN_ID = "sidebar-toggle-btn";
  var SECTION_ID = "header-section-topic";
  var DESKTOP_MQL = window.matchMedia
    ? window.matchMedia("(min-width: 76.25em)")
    : null;
  var scrollBound = false;
  var rafPending = false;
  var cachedHeadings = [];

  var ICON_SVG =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true">' +
    '<rect x="3" y="4" width="18" height="16" rx="2" fill="none" stroke="currentColor" stroke-width="2"/>' +
    '<line x1="9" y1="4" x2="9" y2="20" stroke="currentColor" stroke-width="2"/>' +
    "</svg>";

  function isHidden() {
    return document.documentElement.classList.contains(CLASS_NAME);
  }

  function syncSidebar() {
    var hidden = isHidden();
    var isDesktop = !DESKTOP_MQL || DESKTOP_MQL.matches;
    var sidebar = document.querySelector(".md-sidebar--primary");
    if (sidebar) {
      sidebar.hidden = Boolean(hidden && isDesktop);
    }
    var btn = document.getElementById(BTN_ID);
    if (btn) {
      var label = hidden ? "Show menu" : "Hide menu";
      btn.setAttribute("aria-label", label);
      btn.setAttribute("title", label);
      btn.setAttribute("aria-pressed", hidden ? "true" : "false");
      var text = btn.querySelector(".sidebar-toggle-label");
      if (text) text.textContent = label;
    }
  }

  function restoreState() {
    try {
      if (localStorage.getItem(STORAGE_KEY) === "1") {
        document.documentElement.classList.add(CLASS_NAME);
      }
    } catch (_) {}
    syncSidebar();
  }

  function getCleanHeadingText(el) {
    var clone = el.cloneNode(true);
    var links = clone.querySelectorAll(".headerlink");
    for (var i = 0; i < links.length; i++) {
      links[i].remove();
    }
    return (clone.textContent || "").replace(/\s+/g, " ").trim();
  }

  function ensureSectionCrumb() {
    var ellipsis = document.querySelector(".md-header__title > .md-header__ellipsis");
    if (!ellipsis) return null;
    var el = document.getElementById(SECTION_ID);
    if (!el) {
      el = document.createElement("div");
      el.id = SECTION_ID;
      el.className = "md-header__topic md-header__topic--section";
      el.hidden = true;
      var span = document.createElement("span");
      span.className = "md-ellipsis";
      el.appendChild(span);
      ellipsis.appendChild(el);
    }
    return el;
  }

  function updateSectionCrumb() {
    rafPending = false;
    var el = ensureSectionCrumb();
    if (!el) return;
    var span = el.querySelector(".md-ellipsis");
    if (!span) return;

    if (!cachedHeadings.length) {
      el.hidden = true;
      span.textContent = "";
      return;
    }

    var header = document.querySelector(".md-header");
    var threshold = (header ? header.getBoundingClientRect().height : 48) + 40;
    var active = "";
    for (var i = 0; i < cachedHeadings.length; i++) {
      if (cachedHeadings[i].getBoundingClientRect().top <= threshold) {
        active = getCleanHeadingText(cachedHeadings[i]);
      } else {
        break;
      }
    }

    if (active) {
      span.textContent = active;
      el.hidden = false;
    } else {
      span.textContent = "";
      el.hidden = true;
    }
  }

  function scheduleSectionUpdate() {
    if (rafPending) return;
    rafPending = true;
    if (window.requestAnimationFrame) {
      window.requestAnimationFrame(updateSectionCrumb);
    } else {
      updateSectionCrumb();
    }
  }

  function refreshHeadings() {
    cachedHeadings = Array.prototype.slice.call(
      document.querySelectorAll(".md-content__inner h2")
    );
    ensureSectionCrumb();
    updateSectionCrumb();
    if (!scrollBound) {
      scrollBound = true;
      window.addEventListener("scroll", scheduleSectionUpdate, { passive: true });
      window.addEventListener("resize", scheduleSectionUpdate, { passive: true });
    }
  }

  function mountUI() {
    var header = document.querySelector(".md-header__inner");
    var title = document.querySelector(".md-header__title");
    if (header && title && !document.getElementById(BTN_ID)) {
      var btn = document.createElement("button");
      btn.id = BTN_ID;
      btn.type = "button";
      btn.className = "md-header__button md-icon sidebar-toggle-btn";
      btn.innerHTML =
        ICON_SVG + '<span class="sidebar-toggle-label">Hide menu</span>';

      btn.addEventListener("click", function () {
        var hidden = document.documentElement.classList.toggle(CLASS_NAME);
        try {
          localStorage.setItem(STORAGE_KEY, hidden ? "1" : "0");
        } catch (_) {}
        syncSidebar();
      });

      header.insertBefore(btn, title);
    }

    syncSidebar();
    refreshHeadings();
  }

  restoreState();

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountUI);
  } else {
    mountUI();
  }

  // Re-sync after Material for MkDocs instant navigation swaps page DOM
  if (typeof document$ !== "undefined" && document$.subscribe) {
    document$.subscribe(mountUI);
  }

  // Re-sync if viewport crosses mobile/desktop breakpoint
  if (DESKTOP_MQL) {
    if (DESKTOP_MQL.addEventListener) {
      DESKTOP_MQL.addEventListener("change", syncSidebar);
    } else if (DESKTOP_MQL.addListener) {
      DESKTOP_MQL.addListener(syncSidebar);
    }
  }
})();
