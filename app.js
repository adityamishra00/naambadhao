// ----------------- NAAM BADHAO — interactions (patched) -----------------
(function () {
  // ---------- DOM elements ----------
  const header = document.querySelector(".site-header");
  const navToggle = document.getElementById("navToggle");
  const navMenu = document.getElementById("navMenu");
  const themeToggle = document.getElementById("themeToggle");
  const yearEl = document.getElementById("year");
  const authModal = document.getElementById("authModal");
  const modalClose = document.getElementById("modalClose");
  const btnSignIn = document.getElementById("btnSignIn");
  const btnSignUp = document.getElementById("btnSignUp");
  const authForm = document.getElementById("authForm");
  const authToggleMode = document.getElementById("authToggleMode");
  const authSubmit = document.getElementById("authSubmit");
  const authName = document.getElementById("authName");
  const authEmail = document.getElementById("authEmail");
  const authPassword = document.getElementById("authPassword");
  const authRoleToggle = document.getElementById("authRoleToggle");
  const authActions = document.getElementById("authActions");
  const headerActions = document.getElementById("headerActions");
  const saveDraftBtn = document.getElementById("saveDraft");

  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // ---------- Sticky header ----------
  window.addEventListener("scroll", () => {
    if (!header) return;
    header.style.borderBottomColor =
      window.scrollY > 8 ? "rgba(255,255,255,.12)" : "var(--muted)";
  });

  // ---------- Mobile nav toggle ----------
  if (navToggle && navMenu) {
    navToggle.addEventListener("click", () => {
      const expanded = navToggle.getAttribute("aria-expanded") === "true";
      navToggle.setAttribute("aria-expanded", String(!expanded));
      navMenu.classList.toggle("open");
    });
  }

  // ---------- Theme toggle ----------
  const root = document.documentElement;
  const savedTheme = localStorage.getItem("nb-theme");
  if (savedTheme) {
    root.setAttribute("data-theme", savedTheme);
  } else {
    const prefersLight = window.matchMedia(
      "(prefers-color-scheme: light)"
    ).matches;
    root.setAttribute("data-theme", prefersLight ? "light" : "dark");
  }

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const current = root.getAttribute("data-theme");
      const next = current === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      localStorage.setItem("nb-theme", next);
    });
  }

  // ---------- Smooth scroll + active nav ----------
  document.querySelectorAll("a[data-nav]").forEach((a) => {
    a.addEventListener("click", (e) => {
      e.preventDefault();
      const href = a.getAttribute("href");
      const el = document.querySelector(href);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      // close mobile menu
      if (navMenu.classList.contains("open")) navMenu.classList.remove("open");
    });
  });

  const sections = Array.from(document.querySelectorAll("section[id]"));
  const navLinks = Array.from(document.querySelectorAll("#navMenu a"));
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          navLinks.forEach((l) =>
            l.classList.toggle(
              "active",
              l.getAttribute("href") === "#" + entry.target.id
            )
          );
        }
      });
    },
    { threshold: 0.35 }
  );
  sections.forEach((s) => io.observe(s));

  // ---------- Custom selects/ dropdowns ----------
  document.querySelectorAll(".custom-select").forEach((selectWrapper) => {
    const selected = selectWrapper.querySelector(".select-selected");
    const items = selectWrapper.querySelector(".select-items");
    selected.addEventListener("click", (e) => {
      e.stopPropagation();
      closeAllDropdowns(selectWrapper);
      items.classList.toggle("select-hide");
      selected.classList.toggle("active");
    });
    items.querySelectorAll("div").forEach((option) => {
      option.addEventListener("click", () => {
        selected.textContent = option.textContent;
        items.classList.add("select-hide");
        selected.classList.remove("active");
      });
    });
    let currentFocus = -1;
    selected.addEventListener("keydown", (e) => {
      const options = Array.from(items.querySelectorAll("div"));
      if (!options.length) return;
      if (e.key === "ArrowDown") {
        currentFocus = (currentFocus + 1) % options.length;
        addActive(options, currentFocus);
        e.preventDefault();
      } else if (e.key === "ArrowUp") {
        currentFocus = (currentFocus - 1 + options.length) % options.length;
        addActive(options, currentFocus);
        e.preventDefault();
      } else if (e.key === "Enter") {
        if (currentFocus > -1) options[currentFocus].click();
        currentFocus = -1;
        e.preventDefault();
      } else if (e.key === "Escape") {
        items.classList.add("select-hide");
        selected.classList.remove("active");
      }
    });
  });
  function closeAllDropdowns(current = null) {
    document
      .querySelectorAll(".custom-select .select-items")
      .forEach((items) => {
        if (items !== current?.querySelector(".select-items"))
          items.classList.add("select-hide");
      });
    document
      .querySelectorAll(".custom-select .select-selected")
      .forEach((sel) => {
        if (sel !== current?.querySelector(".select-selected"))
          sel.classList.remove("active");
      });
  }
  function addActive(options, index) {
    options.forEach((opt) => opt.classList.remove("same-as-selected"));
    if (index >= 0 && index < options.length) {
      options[index].classList.add("same-as-selected");
      options[index].scrollIntoView({ block: "nearest" });
    }
  }
  document.addEventListener("click", closeAllDropdowns);

  // ---------- Reveal on scroll ----------
  const ioReveal = new IntersectionObserver(
    (entries2) => {
      entries2.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("in-view");
          ioReveal.unobserve(e.target);
        }
      });
    },
    { threshold: 0.15 }
  );
  document.querySelectorAll(".reveal").forEach((el) => ioReveal.observe(el));

  // ---------- Count up ----------
  function animateCount(el) {
    const target = parseFloat(el.dataset.target);
    const duration = 1200;
    const start = performance.now();
    const decimals = String(el.dataset.target).includes(".") ? 1 : 0;
    function tick(now) {
      const p = Math.min(1, (now - start) / duration);
      el.textContent = (target * p).toFixed(decimals);
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  document.querySelectorAll(".count").forEach((el) => {
    const io2 = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            animateCount(el);
            io2.unobserve(el);
          }
        });
      },
      { threshold: 0.6 }
    );
    io2.observe(el);
  });

  // ---------- Magnetic buttons ----------
  document.querySelectorAll(".magnetic").forEach((btn) => {
    btn.addEventListener("mousemove", (e) => {
      const r = btn.getBoundingClientRect();
      const x = e.clientX - (r.left + r.width / 2);
      const y = e.clientY - (r.top + r.height / 2);
      btn.style.transform = `translate(${x * 0.06}px, ${y * 0.06}px)`;
    });
    btn.addEventListener("mouseleave", () => {
      btn.style.transform = "";
    });
  });

  // ---------- Parallax hero ----------
  const parallaxEl = document.querySelector(".parallax .browser-mock");
  if (parallaxEl) {
    parallaxEl.addEventListener("mousemove", (e) => {
      const r = parallaxEl.getBoundingClientRect();
      const rx = ((e.clientY - r.top) / r.height - 0.5) * 6;
      const ry = ((e.clientX - r.left) / r.width - 0.5) * -6;
      parallaxEl.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg) translateZ(0)`;
    });
    parallaxEl.addEventListener("mouseleave", () => {
      parallaxEl.style.transform = "";
    });
  }

  // ---------- Grain canvas ----------
  const canvas = document.getElementById("grain");
  if (canvas) {
    const ctx = canvas.getContext("2d");
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = Math.max(600, window.innerHeight);
      draw();
    };
    const draw = () => {
      const w = canvas.width,
        h = canvas.height;
      const imgData = ctx.createImageData(w, h);
      for (let i = 0; i < imgData.data.length; i += 4) {
        const n = Math.random() * 12;
        imgData.data[i] = imgData.data[i + 1] = imgData.data[i + 2] = 128 + n;
        imgData.data[i + 3] = 16;
      }
      ctx.putImageData(imgData, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);
  }

  // ---------- Contact Form (EmailJS) improved UX ----------
  const form = document.getElementById("contactForm");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      const submitBtn = form.querySelector('button[type="submit"]');
      submitBtn.disabled = true;
      submitBtn.textContent = "Sending...";

      const selectedServices = Array.from(
        form.querySelectorAll('input[name="services"]:checked')
      )
        .map((cb) => cb.value)
        .join(", ");

      let hiddenServices = form.querySelector(
        'input[name="services_selected"]'
      );
      if (!hiddenServices) {
        hiddenServices = document.createElement("input");
        hiddenServices.type = "hidden";
        hiddenServices.name = "services_selected";
        form.appendChild(hiddenServices);
      }
      hiddenServices.value = selectedServices;

      // Save draft locally (for demonstration)
      try {
        localStorage.setItem(
          "nb_last_contact",
          JSON.stringify(Object.fromEntries(new FormData(form)))
        );
      } catch (e) {}

      // Use EmailJS if available
      if (window.emailjs && window.emailjs.sendForm) {
        window.emailjs
          .sendForm("service_y2i6mpv", "template_djhx7ct", this)
          .then(
            () => {
              const successMsg = form.querySelector(".form-success");
              successMsg.hidden = false;
              form.reset();
              submitBtn.disabled = false;
              submitBtn.textContent = "Get proposal";
              setTimeout(() => {
                successMsg.hidden = true;
              }, 3000);
            },
            (error) => {
              submitBtn.disabled = false;
              submitBtn.textContent = "Get proposal";
              alert("Oops! Something went wrong: " + JSON.stringify(error));
            }
          );
      } else {
        // If EmailJS not available, fake a success with timeout and console warning
        console.warn("EmailJS missing — saved draft locally.");
        setTimeout(() => {
          const successMsg = form.querySelector(".form-success");
          successMsg.hidden = false;
          form.reset();
          submitBtn.disabled = false;
          submitBtn.textContent = "Get proposal";
          setTimeout(() => {
            successMsg.hidden = true;
          }, 3000);
        }, 800);
      }
    });
  }

  // ---------- Save draft button ----------
  if (saveDraftBtn) {
    saveDraftBtn.addEventListener("click", () => {
      const form = document.getElementById("contactForm");
      try {
        const values = Object.fromEntries(new FormData(form));
        localStorage.setItem("nb_contact_draft", JSON.stringify(values));
        saveDraftBtn.textContent = "Saved ✓";
        setTimeout(() => (saveDraftBtn.textContent = "Save draft"), 2000);
      } catch (e) {
        console.error(e);
      }
    });
  }

  // ---------- Image placeholders (click to upload local image) ----------
  document.querySelectorAll(".image-placeholder").forEach((placeholder) => {
    placeholder.addEventListener("click", () => {
      const inp = document.createElement("input");
      inp.type = "file";
      inp.accept = "image/*";
      inp.onchange = (ev) => {
        const f = ev.target.files[0];
        if (!f) return;
        const url = URL.createObjectURL(f);
        const parent = placeholder.parentElement;
        parent.innerHTML = `<img src="${url}" alt="User image" />`;
      };
      inp.click();
    });
  });

  // ---------- AUTH: simple localStorage based ----------
  function getUser() {
    try {
      return JSON.parse(localStorage.getItem("nb_user") || "null");
    } catch (e) {
      return null;
    }
  }
  function setUser(u) {
    localStorage.setItem("nb_user", JSON.stringify(u));
    updateAuthUI();
  }
  function clearUser() {
    localStorage.removeItem("nb_user");
    updateAuthUI();
  }

  function updateAuthUI() {
    const user = getUser();
    const authWrap = document.getElementById("authActions");
    if (!authWrap) return;
    if (user) {
      authWrap.innerHTML = `<div class="signed-in">Hi, ${escapeHtml(
        user.name || user.email
      )} <button id="btnSignOut" class="btn btn-ghost">Sign out</button></div>`;
      const signOut = document.getElementById("btnSignOut");
      signOut.addEventListener("click", () => clearUser());
    } else {
      authWrap.innerHTML = `<button class="btn btn-ghost" id="btnSignIn">Sign in</button><button class="btn" id="btnSignUp">Sign up</button>`;
      document
        .getElementById("btnSignIn")
        .addEventListener("click", () => openAuthModal("signin"));
      document
        .getElementById("btnSignUp")
        .addEventListener("click", () => openAuthModal("signup"));
    }
  }

  function escapeHtml(s) {
    return String(s).replace(
      /[&<>"']/g,
      (m) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        }[m])
    );
  }

  function openAuthModal(mode = "signin") {
    if (!authModal) return;
    authModal.setAttribute("aria-hidden", "false");
    authModal.classList.add("open");
    document.getElementById("modalTitle").textContent =
      mode === "signup" ? "Create an account" : "Sign in to NammBadhao";
    authSubmit.textContent = mode === "signup" ? "Sign up" : "Sign in";
  }
  function closeAuthModal() {
    if (!authModal) return;
    authModal.setAttribute("aria-hidden", "true");
    authModal.classList.remove("open");
  }

  if (modalClose) modalClose.addEventListener("click", closeAuthModal);
  if (btnSignIn)
    btnSignIn.addEventListener("click", () => openAuthModal("signin"));
  if (btnSignUp)
    btnSignUp.addEventListener("click", () => openAuthModal("signup"));
  if (authToggleMode)
    authToggleMode.addEventListener("click", () => {
      const mode = authSubmit.textContent.toLowerCase().includes("sign up")
        ? "signin"
        : "signup";
      openAuthModal(mode);
    });

  if (authForm) {
    authForm.addEventListener("submit", (e) => {
      e.preventDefault();
      // basic client-side "auth" : validate and store user in localStorage
      const name = authName.value || "";
      const email = authEmail.value || "";
      const password = authPassword.value || "";
      const role = authRoleToggle.checked ? "creator" : "brand";
      if (!email || !password) {
        alert("Please enter email and password.");
        return;
      }
      setUser({ name, email, role, created: Date.now() });
      closeAuthModal();
      const c = document.createElement("div");
      c.className = "toast";
      c.textContent = "Welcome — profile saved locally.";
      document.body.appendChild(c);
      setTimeout(() => c.classList.add("show"), 10);
      setTimeout(() => c.classList.remove("show"), 2500);
      setTimeout(() => c.remove(), 3000);
    });
  }

  // initialize auth UI on load
  updateAuthUI();

  // close modal on Escape
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeAuthModal();
    }
  });
})();
