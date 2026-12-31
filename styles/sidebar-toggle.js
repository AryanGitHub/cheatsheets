(function () {
  var STORAGE_KEY = "cheatsheets-hide-nav";
  var CLASS_NAME = "sidebar-hidden";
  var BTN_ID = "sidebar-toggle-btn";
  var DESKTOP_MQL = window.matchMedia
    ? window.matchMedia("(min-width: 76.25em)")
    : null;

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

  function mountButton() {
    var header = document.querySelector(".md-header__inner");
    var title = document.querySelector(".md-header__title");
    if (!header || !title) return;

    var btn = document.getElementById(BTN_ID);
    if (!btn) {
      btn = document.createElement("button");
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
  }

  restoreState();

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountButton);
  } else {
    mountButton();
  }

  // Re-sync after Material for MkDocs instant navigation swaps page DOM
  if (typeof document$ !== "undefined" && document$.subscribe) {
    document$.subscribe(mountButton);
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
