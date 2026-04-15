// Select key DOM nodes once to avoid repeated lookups.
const contactForm = document.getElementById("contact-form");
const formStatus = document.getElementById("form-status");
const thankYouMessage = document.getElementById("thank-you-message");
const mobileMenuToggle = document.getElementById("mobile-menu-toggle");
const mobileMenu = document.getElementById("mobile-menu");

// Split the hero title into individual words so we can stagger a blur-up animation.
function setupHeroWordAnimation() {
  const title = document.querySelector("[data-animate-split]");
  if (!title) return;

  const lines = title.innerHTML
    .trim()
    .split("<br>")
    .map((line) => line.trim());

  const wordsMarkup = lines
    .map((line) =>
      line
        .split(/\s+/)
        .map((word) => `<span class="word">${word}</span>`)
        .join(" ")
    )
    .join("<br>");

  title.innerHTML = wordsMarkup;

  // Delay each word a little so the headline feels editorial and intentional.
  const words = title.querySelectorAll(".word");
  words.forEach((word, index) => {
    word.style.animationDelay = `${0.08 + index * 0.06}s`;
  });
}

// Generic fade-up observer for every block marked with data-animate.
function setupSectionReveal() {
  const targets = document.querySelectorAll("[data-animate]");
  if (!targets.length) return;

  const observer = new IntersectionObserver(
    (entries, activeObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          activeObserver.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.16,
      rootMargin: "0px 0px -8% 0px"
    }
  );

  targets.forEach((target) => observer.observe(target));
}

// Stagger in card groups so "work" and "services" feel more dynamic on scroll.
function setupStaggeredCards() {
  const groups = document.querySelectorAll(".stagger-group");
  if (!groups.length) return;

  const observer = new IntersectionObserver(
    (entries, activeObserver) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        const items = entry.target.querySelectorAll(".stagger-item");
        items.forEach((item, index) => {
          item.style.transitionDelay = `${index * 0.12}s`;
          item.classList.add("is-visible");
        });

        activeObserver.unobserve(entry.target);
      });
    },
    {
      threshold: 0.2,
      rootMargin: "0px 0px -10% 0px"
    }
  );

  groups.forEach((group) => observer.observe(group));
}

// Toggle mobile navigation on small screens.
function setupMobileMenu() {
  if (!mobileMenuToggle || !mobileMenu) return;

  mobileMenuToggle.addEventListener("click", () => {
    const isOpen = mobileMenu.classList.toggle("is-open");
    mobileMenuToggle.setAttribute("aria-expanded", String(isOpen));
    mobileMenuToggle.textContent = isOpen ? "Close" : "Menu";
  });

  // Close menu after selecting a section link.
  const links = mobileMenu.querySelectorAll("a");
  links.forEach((link) => {
    link.addEventListener("click", () => {
      mobileMenu.classList.remove("is-open");
      mobileMenuToggle.setAttribute("aria-expanded", "false");
      mobileMenuToggle.textContent = "Menu";
    });
  });
}

// Keep nav state in sync with the section currently in view.
function setupActiveNavHighlight() {
  const navLinks = document.querySelectorAll('.site-nav a[href^="#"], .mobile-nav a[href^="#"]');
  const sections = document.querySelectorAll("main section[id]");
  if (!navLinks.length || !sections.length) return;

  const sectionById = {};
  sections.forEach((section) => {
    sectionById[section.id] = section;
  });

  const setActive = (id) => {
    navLinks.forEach((link) => {
      const targetId = link.getAttribute("href")?.slice(1);
      link.classList.toggle("is-active", targetId === id);
    });
  };

  const observer = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

      if (visible.length) {
        setActive(visible[0].target.id);
      }
    },
    {
      threshold: [0.25, 0.4, 0.6],
      rootMargin: "-20% 0px -55% 0px"
    }
  );

  Object.values(sectionById).forEach((section) => observer.observe(section));
}

// Submit the contact form to Formspree without leaving the page.
async function handleContactSubmit(event) {
  event.preventDefault();

  if (!contactForm) return;

  const formData = new FormData(contactForm);
  formStatus.textContent = "Sending...";

  try {
    const response = await fetch("https://formspree.io/f/meeveqrw", {
      method: "POST",
      headers: {
        Accept: "application/json"
      },
      body: formData
    });

    if (!response.ok) {
      throw new Error("Form submission failed.");
    }

    // Hide the form and reveal the success message in the same panel.
    contactForm.hidden = true;
    thankYouMessage.hidden = false;
    formStatus.textContent = "";
  } catch (error) {
    formStatus.textContent =
      "Could not send message right now. Please try again in a moment.";
  }
}

// Initialize all UI behavior after the browser parses the page.
function init() {
  setupHeroWordAnimation();
  setupSectionReveal();
  setupStaggeredCards();
  setupMobileMenu();
  setupActiveNavHighlight();

  if (contactForm) {
    contactForm.addEventListener("submit", handleContactSubmit);
  }
}

init();
