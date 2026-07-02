(function () {
  const body = document.body;
  const navToggle = document.querySelector("[data-nav-toggle]");
  const nav = document.querySelector("[data-nav]");
  const page = body.dataset.page;

  function markCurrentPage() {
    if (!page || !nav) return;
    const links = nav.querySelectorAll("a");
    links.forEach((link) => {
      const href = link.getAttribute("href") || "";
      const isCurrent =
        (page === "home" && href === "index.html") ||
        href.startsWith(page + ".html");
      if (isCurrent) link.setAttribute("aria-current", "page");
    });
  }

  function setupNavigation() {
    if (!navToggle || !nav) return;

    navToggle.addEventListener("click", () => {
      const isOpen = body.classList.toggle("nav-open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });

    nav.addEventListener("click", (event) => {
      if (event.target.closest("a")) {
        body.classList.remove("nav-open");
        navToggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  function setupHeroVideo() {
    const video = document.querySelector("[data-hero-video]");
    if (!video) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mobile = window.matchMedia("(max-width: 720px)");

    function setVideoSource() {
      if (reduceMotion.matches) {
        video.removeAttribute("src");
        video.pause();
        return;
      }

      const src = mobile.matches ? video.dataset.mobileSrc : video.dataset.desktopSrc;
      if (video.getAttribute("src") === src) return;
      video.setAttribute("src", src);
      video.load();
      video.play().catch(() => {});
    }

    setVideoSource();
    mobile.addEventListener("change", setVideoSource);
    reduceMotion.addEventListener("change", setVideoSource);
  }

  function setupTripFilters() {
    const form = document.querySelector("[data-trip-filters]");
    const list = document.querySelector("[data-trip-list]");
    const count = document.querySelector("[data-result-count]");
    if (!form || !list) return;

    const cards = Array.from(list.querySelectorAll("[data-region]"));

    function applyFilters() {
      const data = new FormData(form);
      let visible = 0;

      cards.forEach((card) => {
        const matches = ["region", "month", "country"].every((key) => {
          const value = data.get(key);
          return value === "all" || card.dataset[key] === value;
        });
        card.hidden = !matches;
        if (matches) visible += 1;
      });

      if (count) {
        count.textContent = visible === 1 ? "1 hike matches your filters." : `${visible} hikes match your filters.`;
      }
    }

    form.addEventListener("change", applyFilters);
    form.addEventListener("reset", () => window.setTimeout(applyFilters, 0));
    applyFilters();
  }

  function setupGallery() {
    const filters = document.querySelector("[data-gallery-filters]");
    const gallery = document.querySelector("[data-gallery]");
    const lightbox = document.querySelector("[data-lightbox]");
    if (!filters || !gallery) return;

    const items = Array.from(gallery.querySelectorAll("[data-theme]"));
    const image = document.querySelector("[data-lightbox-image]");
    const caption = document.querySelector("[data-lightbox-caption]");

    filters.addEventListener("click", (event) => {
      const button = event.target.closest("[data-filter]");
      if (!button) return;
      const filter = button.dataset.filter;

      filters.querySelectorAll("[data-filter]").forEach((item) => item.classList.remove("is-active"));
      button.classList.add("is-active");

      items.forEach((item) => {
        item.hidden = filter !== "all" && item.dataset.theme !== filter;
      });
    });

    gallery.addEventListener("click", (event) => {
      const item = event.target.closest("[data-src]");
      if (!item || !lightbox || !image || !caption) return;
      image.src = item.dataset.src;
      image.alt = item.querySelector("img")?.alt || "";
      caption.textContent = item.dataset.caption || "";
      lightbox.hidden = false;
      document.body.classList.add("nav-open");
      lightbox.querySelector("[data-lightbox-close]")?.focus();
    });

    document.addEventListener("click", (event) => {
      if (!event.target.closest("[data-lightbox-close]")) return;
      closeLightbox();
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        body.classList.remove("nav-open");
        if (navToggle) navToggle.setAttribute("aria-expanded", "false");
        closeLightbox();
      }
    });

    function closeLightbox() {
      if (!lightbox || lightbox.hidden) return;
      lightbox.hidden = true;
      document.body.classList.remove("nav-open");
      if (image) image.removeAttribute("src");
    }
  }

  function setupContactForm() {
    const form = document.querySelector("[data-contact-form]");
    const status = document.querySelector("[data-form-status]");
    if (!form || !status) return;

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const fields = Array.from(form.querySelectorAll("input, select, textarea"));
      const firstInvalid = fields.find((field) => !field.checkValidity());

      if (firstInvalid) {
        status.textContent = "Please complete the highlighted field before sending.";
        status.classList.add("is-error");
        firstInvalid.focus();
        firstInvalid.reportValidity();
        return;
      }

      status.textContent = "Thanks. Your message is ready for the Adventure Trails team.";
      status.classList.remove("is-error");
      form.reset();
    });
  }

  markCurrentPage();
  setupNavigation();
  setupHeroVideo();
  setupTripFilters();
  setupGallery();
  setupContactForm();
})();
