document.addEventListener("DOMContentLoaded", () => {
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  normalizeButtonTypes();
  initFaqAccordion();
  initMobileMenu();
  initStickyNavbar();
  initRevealAnimations(prefersReducedMotion);
  initPricingToggle();
  initMediaSectionToggle();
  initNavbarShortcuts();
  initFooterSocialLinks();
  initPlanCtas();
  initContactForm();
});

function getSitePrefix() {
  const body = document.body;

  if (body.classList.contains("page--movie")) {
    return "../../";
  }

  if (
    body.classList.contains("page--catalog") ||
    body.classList.contains("page--support") ||
    body.classList.contains("page--subscriptions")
  ) {
    return "../";
  }

  return "./";
}

function buildSiteUrl(path) {
  if (!path) return "";
  if (/^(https?:|mailto:|tel:|#)/.test(path)) return path;

  return `${getSitePrefix()}${path.replace(/^\/+/, "")}`;
}

function normalizeButtonTypes() {
  document.querySelectorAll("button:not([type])").forEach((button) => {
    button.type = button.closest("form") ? "submit" : "button";
  });
}

function initFaqAccordion() {
  document.querySelectorAll(".faq-item").forEach((item, index) => {
    const toggle = item.querySelector(".faq-toggle");
    const answer = item.querySelector(".faq__answer");

    if (!toggle || !answer) return;

    if (!answer.id) {
      answer.id = `faq-answer-${index + 1}`;
    }

    item.classList.remove("open");
    answer.classList.remove("open");
    toggle.setAttribute("role", "button");
    toggle.setAttribute("tabindex", "0");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-controls", answer.id);

    const toggleAnswer = () => {
      const isOpen = item.classList.toggle("open");
      answer.classList.toggle("open", isOpen);
      toggle.setAttribute("aria-expanded", String(isOpen));
    };

    toggle.addEventListener("click", toggleAnswer);
    toggle.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        toggleAnswer();
      }
    });
  });
}

function initMobileMenu() {
  const menuBtn = document.getElementById("menuBtn");
  const mobileMenu = document.getElementById("mobileMenu");
  const overlay = document.getElementById("mobileMenuOverlay");

  if (!menuBtn || !mobileMenu || !overlay) return;

  let menuOpen = false;

  const syncMenuState = () => {
    menuBtn.classList.toggle("active", menuOpen);
    mobileMenu.classList.toggle("open", menuOpen);
    overlay.classList.toggle("visible", menuOpen);
    menuBtn.setAttribute("aria-expanded", String(menuOpen));
    mobileMenu.setAttribute("aria-hidden", String(!menuOpen));
    document.body.style.overflow = menuOpen ? "hidden" : "";
  };

  const openMenu = () => {
    menuOpen = true;
    syncMenuState();
  };

  const closeMenu = () => {
    menuOpen = false;
    syncMenuState();
  };

  menuBtn.addEventListener("click", () => {
    if (menuOpen) {
      closeMenu();
      return;
    }

    openMenu();
  });

  overlay.addEventListener("click", closeMenu);
  mobileMenu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menuOpen) {
      closeMenu();
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth >= 1201 && menuOpen) {
      closeMenu();
    }
  });
}

function initStickyNavbar() {
  const navbar = document.querySelector(".navbar");

  if (!navbar) return;

  const updateNavbar = () => {
    navbar.classList.toggle("bg-blackShades-6", window.scrollY > 0);
  };

  updateNavbar();
  window.addEventListener("scroll", updateNavbar, { passive: true });
}

function initRevealAnimations(prefersReducedMotion) {
  const revealTargets = document.querySelectorAll(
    [
      "main section",
      ".category-card",
      ".device-card",
      ".faq-item",
      ".plan",
      ".trial",
      ".form-container",
      ".movie-main__info",
      ".movie-sidebar__info",
      ".review-testimonial",
      ".season__card",
    ].join(", ")
  );

  revealTargets.forEach((element, index) => {
    element.classList.add("reveal-item");
    element.style.setProperty("--reveal-delay", `${(index % 6) * 80}ms`);
  });

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealTargets.forEach((element) => element.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    {
      threshold: 0.12,
      rootMargin: "0px 0px -40px 0px",
    }
  );

  revealTargets.forEach((element) => observer.observe(element));
}

function initPricingToggle() {
  const billingGroups = document.querySelectorAll(".billing-toggle");

  if (!billingGroups.length) return;

  const planPriceMap = [
    {
      monthly: { amount: "$9.99", period: "/month" },
      yearly: { amount: "$99.99", period: "/year" },
    },
    {
      monthly: { amount: "$12.99", period: "/month" },
      yearly: { amount: "$129.99", period: "/year" },
    },
    {
      monthly: { amount: "$14.99", period: "/month" },
      yearly: { amount: "$149.99", period: "/year" },
    },
  ];

  const comparisonPriceMap = {
    monthly: ["$9.99/Month", "$12.99/Month", "$14.99/Month"],
    yearly: ["$99.99/Year", "$129.99/Year", "$149.99/Year"],
  };

  billingGroups.forEach((group) => {
    const buttons = Array.from(group.querySelectorAll(".billing-option"));

    if (buttons.length !== 2) return;

    const applyPricing = (mode) => {
      buttons.forEach((button) => {
        const isActive = button.dataset.billingMode === mode;
        button.classList.toggle("billing-option--active", isActive);
        button.setAttribute("aria-pressed", String(isActive));
      });

      document.querySelectorAll(".plan").forEach((plan, index) => {
        const amount = plan.querySelector(".price");
        const period = plan.querySelector(".period-label");
        const values = planPriceMap[index]?.[mode];

        if (!amount || !period || !values) return;

        amount.textContent = values.amount;
        period.textContent = values.period;
      });

      const comparisonRows = document.querySelectorAll(".pricing-table .table-row");
      const priceRow = comparisonRows[0];

      if (!priceRow) return;

      comparisonPriceMap[mode].forEach((value, index) => {
        const cell = priceRow.children[index + 1];
        if (cell) {
          cell.textContent = value;
        }
      });
    };

    buttons.forEach((button, index) => {
      const mode = index === 0 ? "monthly" : "yearly";

      button.dataset.billingMode = mode;
      button.setAttribute(
        "aria-pressed",
        String(button.classList.contains("billing-option--active"))
      );

      button.addEventListener("click", () => applyPricing(mode));
    });
  });
}

function initMediaSectionToggle() {
  const toggleButtons = document.querySelectorAll(".movies-and-shows__option");

  if (!toggleButtons.length) return;

  const sectionTargets = [
    document.getElementById("genres__movies"),
    document.getElementById("genres__shows"),
  ];

  toggleButtons.forEach((button, index) => {
    button.addEventListener("click", () => {
      toggleButtons.forEach((currentButton) => {
        currentButton.classList.remove("movies-and-shows__option--active");
      });

      button.classList.add("movies-and-shows__option--active");
      sectionTargets[index]?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });
  });
}

function initNavbarShortcuts() {
  const shortcutTargets = [
    "movies-&-shows/#genres__movies",
    "subscriptions/#pricing",
  ];

  document.querySelectorAll(".navbar__icons .icon-button").forEach((button, index) => {
    const target = button.dataset.target || shortcutTargets[index];

    if (!target) return;

    button.addEventListener("click", () => {
      window.location.href = buildSiteUrl(target);
    });
  });
}

function initFooterSocialLinks() {
  const socialTargets = [
    {
      href: "https://www.facebook.com/",
      label: "Visit StreamVibe on Facebook",
    },
    {
      href: "https://x.com/",
      label: "Visit StreamVibe on Twitter",
    },
    {
      href: "https://www.linkedin.com/",
      label: "Visit StreamVibe on LinkedIn",
    },
  ];

  document.querySelectorAll(".footer-social-links li").forEach((item, index) => {
    if (item.querySelector("a")) return;

    const target = socialTargets[index];

    if (!target) return;

    item.setAttribute("role", "link");
    item.setAttribute("tabindex", "0");
    item.setAttribute("aria-label", target.label);

    const openLink = () => {
      window.open(target.href, "_blank", "noopener,noreferrer");
    };

    item.addEventListener("click", openLink);
    item.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openLink();
      }
    });
  });
}

function initPlanCtas() {
  const planButtons = document.querySelectorAll(".plan .btn-primary, .plan .btn-plan");

  planButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const planName =
        button.closest(".plan")?.querySelector(".plan__name")?.textContent?.trim() ||
        "StreamVibe Plan";
      const intent = button.classList.contains("btn-primary") ? "trial" : "plan";
      const params = new URLSearchParams({
        plan: planName,
        intent,
      });

      window.location.href = buildSiteUrl(
        `support/?${params.toString()}#contact`
      );
    });
  });

  document.querySelectorAll("button.btn__trial").forEach((button) => {
    button.type = "button";
    button.addEventListener("click", () => {
      window.location.href = buildSiteUrl("support/?intent=trial#contact");
    });
  });
}

function initContactForm() {
  const contactForm = document.querySelector(".contact-form");

  if (!contactForm) return;

  const status =
    document.getElementById("formStatus") || createFormStatus(contactForm);
  const messageField = contactForm.querySelector("#message");
  const params = new URLSearchParams(window.location.search);
  const selectedPlan = params.get("plan");
  const intent = params.get("intent");

  if (messageField && selectedPlan && !messageField.value.trim()) {
    const prefilledMessage =
      intent === "trial"
        ? `Hi StreamVibe team, I'd like to start a free trial for the ${selectedPlan}. Please share the next steps.`
        : `Hi StreamVibe team, I'm interested in the ${selectedPlan}. Please help me complete my subscription.`;

    messageField.value = prefilledMessage;
  }

  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!contactForm.checkValidity()) {
      status.textContent = "Please complete all required fields before sending.";
      status.dataset.state = "error";
      contactForm.reportValidity();
      return;
    }

    status.textContent = selectedPlan
      ? `Message sent. Your interest in the ${selectedPlan} has been recorded for follow-up.`
      : "Message sent. We will get back to you shortly.";
    status.dataset.state = "success";

    contactForm.reset();
  });
}

function createFormStatus(contactForm) {
  const status = document.createElement("p");
  status.id = "formStatus";
  status.className = "form-status";
  status.setAttribute("aria-live", "polite");
  contactForm.appendChild(status);
  return status;
}
