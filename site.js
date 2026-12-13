(() => {
  const header = document.querySelector(".site-header");
  if (header) {
    let previousScroll = Math.max(0, window.scrollY);

    function syncHeaderHeight() {
      document.documentElement.style.setProperty("--header-height", `${header.offsetHeight}px`);
    }

    syncHeaderHeight();
    if (typeof ResizeObserver === "function") new ResizeObserver(syncHeaderHeight).observe(header);
    setupMobileMenu(header);

    window.addEventListener("scroll", () => {
      const scroll = Math.max(0, window.scrollY);
      if (scroll < 8) {
        header.classList.remove("site-header--hidden");
      } else {
        const difference = scroll - previousScroll;
        if (Math.abs(difference) < 8) return;
        header.classList.toggle("site-header--hidden", difference > 0);
      }
      previousScroll = scroll;
    }, { passive: true });
  }

  function setupMobileMenu(header) {
    const top = header.querySelector(".header-top");
    const links = header.querySelector(".header-nav nav");
    if (!top || !links) return;

    const mobile = matchMedia("(max-width: 42rem)");
    const toggle = document.createElement("button");
    toggle.className = "header-menu-toggle";
    toggle.type = "button";
    toggle.append(document.createElement("span"));
    links.id ||= "main-navigation";
    toggle.setAttribute("aria-controls", links.id);

    function setMenu(open) {
      header.classList.toggle("site-header--menu-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
    }

    setMenu(false);
    top.append(toggle);
    header.classList.add("site-header--with-menu");
    header.classList.toggle("site-header--without-action", !header.querySelector(".header-login"));

    toggle.addEventListener("click", () => setMenu(toggle.getAttribute("aria-expanded") !== "true"));
    header.addEventListener("keydown", (event) => {
      if (event.key !== "Escape" || toggle.getAttribute("aria-expanded") !== "true") return;
      event.preventDefault();
      setMenu(false);
      toggle.focus();
    });
    document.addEventListener("pointerdown", (event) => {
      if (!header.contains(event.target)) setMenu(false);
    });
    document.addEventListener("focusin", (event) => {
      if (!header.contains(event.target)) setMenu(false);
    });
    mobile.addEventListener("change", () => setMenu(false));
    window.addEventListener("pageshow", () => setMenu(false));
  }

  let navigationControl;
  let navigationFrame;
  let navigationTimer;

  function clearNavigationBusy() {
    cancelAnimationFrame(navigationFrame);
    clearTimeout(navigationTimer);
    navigationControl?.removeAttribute("aria-busy");
    navigationControl = null;
  }

  function setNavigationBusy(control) {
    if (control.getAttribute("aria-busy") === "true") return false;
    clearNavigationBusy();
    navigationControl = control;
    control.setAttribute("aria-busy", "true");
    return true;
  }

  function showNavigationBusy(event, control) {
    if (!control.matches(".button:not(.button--secondary), .portal-button, a.header-login, .lookup-controls button, .contact-card a.button")) return;
    queueMicrotask(() => {
      if (event.defaultPrevented || !setNavigationBusy(control)) return;
      navigationTimer = setTimeout(clearNavigationBusy, 12000);
    });
  }

  function launchContactAction(event, control, destination) {
    if (event.defaultPrevented) return;
    event.preventDefault();
    if (!setNavigationBusy(control)) return;

    navigationFrame = requestAnimationFrame(() => {
      navigationTimer = setTimeout(() => {
        try {
          location.assign(destination.href);
        } finally {
          clearNavigationBusy();
        }
      }, 240);
    });
  }

  function opensInThisTab(destination, target) {
    return /^https?:$/.test(destination.protocol) && (!target || target.toLowerCase() === "_self");
  }

  window.addEventListener("click", (event) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (!(event.target instanceof Element)) return;
    const link = event.target.closest("a[href]");
    if (!(link instanceof HTMLAnchorElement) || link.hasAttribute("download")) return;

    const destination = new URL(link.href);
    if ((destination.protocol === "mailto:" || destination.protocol === "tel:") && link.matches(".contact-card a.button")) {
      launchContactAction(event, link, destination);
      return;
    }
    if (!opensInThisTab(destination, link.target)) return;
    const samePage = destination.origin === location.origin
      && destination.pathname === location.pathname
      && destination.search === location.search;
    if (samePage) return;
    showNavigationBusy(event, link);
  });

  window.addEventListener("submit", (event) => {
    const form = event.target;
    if (!(form instanceof HTMLFormElement) || event.defaultPrevented) return;
    const button = event.submitter ?? form.querySelector('button[type="submit"], button:not([type])');
    if (!(button instanceof HTMLButtonElement)) return;
    if ((button.getAttribute("formmethod") || form.method).toLowerCase() === "dialog") return;

    const destination = new URL(button.hasAttribute("formaction") ? button.formAction : form.action);
    const target = button.getAttribute("formtarget") ?? form.target;
    if (opensInThisTab(destination, target)) showNavigationBusy(event, button);
  });

  window.addEventListener("pageshow", clearNavigationBusy);
})();
