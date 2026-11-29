(() => {
  const desktop = window.matchMedia("(min-width: 721px)");


  function isDesktopView() {
    const mode = document.documentElement.dataset.viewMode;
    return mode === "pc" || (mode !== "mobile" && desktop.matches);
  }

  function setupViewSwitch() {
    const group = document.querySelector(".view-switch");
    if (!group) return;
    const buttons = [...group.querySelectorAll("[data-view-choice]")];
    function sync() {
      const current = isDesktopView() ? "pc" : "mobile";
      buttons.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.viewChoice === current)));
    }
    buttons.forEach(button => button.addEventListener("click", () => {
      const choice = button.dataset.viewChoice;
      if (document.documentElement.dataset.viewMode === choice) return;
      let saved = false;
      try { localStorage.setItem("wabuk-view-mode", choice); saved = true; } catch (_) {}
      try { sessionStorage.setItem("wabuk-view-mode", choice); saved = true; } catch (_) {}
      if (saved) location.reload();
      else {
        document.documentElement.dataset.viewMode = choice;
        if (choice === "pc" && !desktop.matches) document.querySelector('meta[name="viewport"]').content = "width=1024";
        if (choice === "mobile") document.querySelector('meta[name="viewport"]').content = "width=device-width, initial-scale=1";
        sync();
        window.dispatchEvent(new Event("wabuk-view-change"));
      }
    }));
    group.hidden = false;
    sync();
    desktop.addEventListener("change", sync);
  }

  function setupMobileMenu() {
    const header = document.querySelector(".site-header");
    const toggle = document.querySelector(".nav-toggle");
    const nav = document.querySelector("#main-nav");

    if (!header || !toggle || !nav) return;

    function setOpen(isOpen) {
      nav.classList.toggle("is-open", isOpen);
      toggle.setAttribute("aria-expanded", String(isOpen));
      toggle.setAttribute("aria-label", isOpen ? "메뉴 닫기" : "메뉴 열기");
    }

    setOpen(false);
    toggle.hidden = false;

    toggle.addEventListener("click", () => {
      setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });

    nav.addEventListener("click", (event) => {
      if (event.target.closest("a[href]")) {
        setOpen(false);
      }
    });

    header.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && nav.classList.contains("is-open")) {
        setOpen(false);
        toggle.focus();
      }
    });

    desktop.addEventListener("change", () => setOpen(false));
  }

  function setupPageLinks() {
    const links = [...document.querySelectorAll("a[href][data-page]")].map((link) => ({
      element: link,
      mobileHref: link.getAttribute("href"),
      desktopHref: link.dataset.page,
    }));

    if (links.length === 0) return;

    function updateLinks() {
      links.forEach(({ element, mobileHref, desktopHref }) => {
        element.setAttribute("href", isDesktopView() ? desktopHref : mobileHref);
      });

      document.documentElement.classList.toggle("has-desktop-pages", isDesktopView());
    }

    updateLinks();
    desktop.addEventListener("change", updateLinks);
    window.addEventListener("wabuk-view-change", updateLinks);
  }


  function setupBrandMenu() {
    const menu = document.querySelector(".brand-menu");
    if (!menu) return;
    const summary = menu.querySelector("summary");
    const navToggle = document.querySelector(".nav-toggle");
    document.addEventListener("click", (event) => {
      if (menu.open && !menu.contains(event.target)) menu.open = false;
    });
    menu.addEventListener("click", (event) => {
      if (event.target.closest("a[href]")) menu.open = false;
    });
    menu.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && menu.open) {
        event.preventDefault();
        event.stopPropagation();
        menu.open = false;
        summary.focus();
      }
    });
    if (navToggle) navToggle.addEventListener("click", () => { menu.open = false; });
    desktop.addEventListener("change", () => { menu.open = false; });
  }

  setupViewSwitch();
  setupBrandMenu();

  setupMobileMenu();
  setupPageLinks();
})();
