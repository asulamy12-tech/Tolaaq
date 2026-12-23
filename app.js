(() => {
  const content = window.thesisSections;
  const sections = Array.isArray(content) ? content : content && content.value;
  const textContainer = document.getElementById("thesisText");
  const nav = document.getElementById("contentsNav");
  const search = document.getElementById("topicSearch");
  const contentsPanel = document.getElementById("contentsPanel");
  const toggle = document.getElementById("contentsToggle");
  const progressBar = document.getElementById("progressBar");

  if (!Array.isArray(sections)) {
    throw new Error("Thesis content failed to load.");
  }

  const escapeHtml = (value) => value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);

  const renderSection = (section, index) => {
    const blocks = section.blocks.map((block) => {
      const heading = block.heading
        ? `<h3 id="${escapeHtml(block.id)}">${escapeHtml(block.heading)}</h3>`
        : "";
      const paragraphs = block.paragraphs
        .map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`)
        .join("");
      return `<div class="article-block">${heading}${paragraphs}</div>`;
    }).join("");

    return `<section class="thesis-section" id="${escapeHtml(section.id)}">
      <p class="section-number">${String(index + 1).padStart(2, "0")} / ${escapeHtml(section.kicker)}</p>
      <h2>${escapeHtml(section.title)}</h2>
      ${blocks}
    </section>`;
  };

  textContainer.innerHTML = sections.map(renderSection).join("");

  nav.innerHTML = sections.map((section) => {
    const children = section.blocks.filter((block) => block.heading);
    const childLinks = children.map((block) => {
      const link = `<a class="nav-link nested" href="#${escapeHtml(block.id)}" data-search="${escapeHtml(block.heading.toLowerCase())}">${escapeHtml(block.heading)}</a>`;
      return link;
    }).join("");
    const group = `<div class="nav-group">
      <span class="nav-group-title">${escapeHtml(section.kicker)}</span>
      <a class="nav-link" href="#${escapeHtml(section.id)}" data-search="${escapeHtml(section.title.toLowerCase())}">${escapeHtml(section.title)}</a>
      ${childLinks}
    </div>`;
    return group;
  }).join("");

  const navAnchors = Array.from(nav.querySelectorAll(".nav-link"));
  const searchableAnchors = navAnchors.map((anchor) => ({
    anchor,
    target: document.getElementById(anchor.getAttribute("href").slice(1))
  }));

  search.addEventListener("input", () => {
    const query = search.value.trim().toLowerCase();
    navAnchors.forEach((anchor) => {
      const group = anchor.closest(".nav-group");
      const matches = !query || anchor.dataset.search.includes(query);
      anchor.hidden = !matches;
      if (group) {
        group.hidden = !Array.from(group.querySelectorAll(".nav-link")).some((item) => !item.hidden);
      }
    });
  });

  toggle.addEventListener("click", () => {
    const collapsed = contentsPanel.classList.toggle("contents-collapsed");
    toggle.setAttribute("aria-expanded", String(!collapsed));
    toggle.textContent = collapsed ? "Show" : "Hide";
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "/" && !["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)) {
      event.preventDefault();
      search.focus();
    }
    if (event.key === "Escape" && document.activeElement === search) {
      search.value = "";
      search.dispatchEvent(new Event("input"));
      search.blur();
    }
  });

  nav.addEventListener("click", (event) => {
    if (event.target.closest("a")) {
      contentsPanel.classList.remove("contents-collapsed");
      toggle.setAttribute("aria-expanded", "true");
      toggle.textContent = "Hide";
    }
  });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        navAnchors.forEach((anchor) => {
          const isActive = anchor.getAttribute("href") === `#${entry.target.id}`;
          anchor.classList.toggle("is-active", isActive);
          if (isActive) {
            anchor.setAttribute("aria-current", "location");
          } else {
            anchor.removeAttribute("aria-current");
          }
        });
      }
    });
  }, { rootMargin: "-15% 0px -72% 0px" });

  searchableAnchors.forEach(({ target }) => {
    if (target) observer.observe(target);
  });

  const updateProgress = () => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
    progressBar.style.width = `${Math.min(100, Math.max(0, progress))}%`;
  };
  window.addEventListener("scroll", updateProgress, { passive: true });
  window.addEventListener("resize", updateProgress);
  updateProgress();
})();
