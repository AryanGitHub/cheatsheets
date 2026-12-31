(function () {
  var STORAGE_KEY = "cheatsheets-hide-nav";
  var CLASS_NAME = "sidebar-hidden";
  var BTN_ID = "sidebar-toggle-btn";

  // Restore saved preference immediately
  try {
    if (localStorage.getItem(STORAGE_KEY) === "1") {
      document.documentElement.classList.add(CLASS_NAME);
    }
  } catch (_) {}

  var ICON_SVG =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true">' +
    '<rect x="3" y="4" width="18" height="16" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/>' +
    '<line x1="9" y1="4" x2="9" y2="20" stroke="currentColor" stroke-width="1.8"/>' +
    "</svg>";

  function updateButton(btn) {
    var hidden = document.documentElement.classList.contains(CLASS_NAME);
    var label = hidden ? "Show menu" : "Hide menu";
    btn.setAttribute("aria-label", label);
    btn.setAttribute("title", label);
    btn.setAttribute("aria-pressed", hidden ? "true" : "false");
  }

  function mountButton() {
    if (document.getElementById(BTN_ID)) return;
    var header = document.querySelector(".md-header__inner");
    var title = document.querySelector(".md-header__title");
    if (!header || !title) return;

    var btn = document.createElement("button");
    btn.id = BTN_ID;
    btn.type = "button";
    btn.className = "md-header__button md-icon sidebar-toggle-btn";
    btn.innerHTML = ICON_SVG;
    updateButton(btn);

    btn.addEventListener("click", function () {
      var hidden = document.documentElement.classList.toggle(CLASS_NAME);
      try {
        localStorage.setItem(STORAGE_KEY, hidden ? "1" : "0");
      } catch (_) {}
      updateButton(btn);
    });

    header.insertBefore(btn, title);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountButton);
  } else {
    mountButton();
  }
})();
