/* =========================================================
   MBMSport Agency – animations & interactions (sans librairie)
   ========================================================= */

// Coordonnées de l'agence (format international, sans espaces ni +)
const CONTACT = {
  whatsapp: "243826805775",               
  email: "magnificatbalubamuzuy@gmail.com"
};

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(pointer: fine)").matches;
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const clamp = (v, a, b) => Math.min(Math.max(v, a), b);

document.addEventListener("DOMContentLoaded", () => {
  // Version légère active (voir legacy.js) : ne rien animer
  if (document.documentElement.classList.contains("basic")) return;
  /* ---------- Coordonnées ---------- */
  $$('[data-config="whatsapp"]').forEach(a => a.href = `https://wa.me/${CONTACT.whatsapp}`);
  $$('[data-config="email"]').forEach(a => { a.href = `mailto:${CONTACT.email}`; a.textContent = CONTACT.email; });
  $$(".js-year").forEach(el => el.textContent = new Date().getFullYear());

  /* ---------- Préchargeur ---------- */
  const loader = $(".loader");
  const startIntro = () => {
    document.body.classList.remove("is-loading");
    const hero = $(".hero");
    if (hero) { void hero.offsetWidth; hero.classList.add("in"); }
  };
  if (loader && !reduceMotion && !sessionStorage.getItem("mbm-loaded")) {
    const count = $(".loader-count", loader), bar = $(".loader-bar", loader);
    const ballon = $(".loader-ballon", loader);
    let n = 0;
    const tick = setInterval(() => {
      n = Math.min(100, n + Math.ceil(Math.random() * 9));
      // Chronomètre de match : 0' → 90'
      count.textContent = Math.round(n * 0.9) + "'";
      bar.style.width = n + "%";
      if (ballon) ballon.style.setProperty("--p", n / 100);
      if (n >= 100) {
        clearInterval(tick);
        sessionStorage.setItem("mbm-loaded", "1");
        setTimeout(() => { loader.classList.add("done"); startIntro(); }, 250);
        setTimeout(() => loader.remove(), 1400);
      }
    }, 45);
  } else {
    if (loader) loader.remove();
    startIntro();
  }

  /* ---------- Titre héros : découpage en lettres ---------- */
  $$(".hero h1 .line").forEach((line, li) => {
    const inner = line.firstElementChild || line;
    const text = inner.textContent;
    inner.textContent = "";
    [...text].forEach((ch, i) => {
      const s = document.createElement("span");
      s.className = "char";
      s.textContent = ch === " " ? "\u00a0" : ch;
      s.style.transitionDelay = `${0.05 + li * 0.12 + i * 0.035}s`;
      inner.appendChild(s);
    });
  });

  /* ---------- Manifeste : mots ---------- */
  const manifesto = $(".manifesto");
  let manifestoWords = [];
  if (manifesto) {
    const hl = (manifesto.dataset.highlight || "").split(",").map(w => w.trim().toLowerCase());
    const words = manifesto.textContent.trim().split(/\s+/);
    manifesto.innerHTML = words.map(w => {
      const clean = w.toLowerCase().replace(/[.,;:!?]/g, "");
      return `<span class="w${hl.includes(clean) ? " hl" : ""}">${w}</span>`;
    }).join(" ");
    manifestoWords = $$(".w", manifesto);
  }

  /* ---------- Cascade : décalage des éléments d'une même grille ---------- */
  if (!reduceMotion) {
    $$(".pricing, .problems, .target-list, .years, .posts, .stats, .pillars, .why-list").forEach(group => {
      $$(":scope > .reveal", group).forEach((el, i) => {
        el.style.transitionDelay = `${i * 0.1}s`;
        el.addEventListener("transitionend", () => { el.style.transitionDelay = ""; }, { once: true });
      });
    });
  }

  /* ---------- Apparitions au défilement ---------- */
  const observed = $$(".reveal, .img-reveal, .split-line, .split, .charter-list li, .timeline li, .revenue, .footer-giant, [data-count]");
  if ("IntersectionObserver" in window && !reduceMotion) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        e.target.classList.add("in-view");
        if (e.target.dataset.count !== undefined) countUp(e.target);
        io.unobserve(e.target);
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -8% 0px" });
    observed.forEach(el => io.observe(el));
  } else {
    observed.forEach(el => el.classList.add("in-view"));
  }

  function countUp(el) {
    const target = parseFloat(el.dataset.count);
    const dur = 1800, start = performance.now();
    const step = now => {
      const p = clamp((now - start) / dur, 0, 1);
      const eased = 1 - Math.pow(1 - p, 4);
      el.firstChild.nodeValue = Math.round(target * eased);
      if (p < 1) requestAnimationFrame(step);
    };
    el.firstChild.nodeValue = "0";
    requestAnimationFrame(step);
  }

  /* ---------- En-tête, progression, parallaxe, parcours horizontal ---------- */
  const header = $(".site-header");
  const progress = $(".progress");
  const progressBall = $(".progress-ball");
  // Parcours horizontal « épinglé » seulement sur écrans larges ET assez hauts
  const wideScreen = window.matchMedia("(min-width: 901px) and (min-height: 601px)");
  const parallaxEls = $$("[data-speed]");
  const journey = $(".journey");
  const track = $(".journey-track");
  const jBar = $(".journey-bar span");
  const jCount = $(".journey-count span");
  const tlLine = $(".timeline-line span");
  const timeline = $(".timeline");
  let lastY = window.scrollY, ticking = false;

  const onScroll = () => {
    const y = window.scrollY;
    const vh = window.innerHeight;
    const docH = document.documentElement.scrollHeight - vh;

    if (header) {
      header.classList.toggle("scrolled", y > 40);
      const menuOpen = header.classList.contains("menu-open");
      header.classList.toggle("hidden", !menuOpen && y > lastY && y > 400);
    }
    lastY = y;
    const ratio = docH > 0 ? clamp(y / docH, 0, 1) : 0;
    if (progress) progress.style.transform = `scaleX(${ratio})`;
    if (progressBall) {
      // Le ballon roule au bout de la barre de progression
      const x = ratio * (document.documentElement.clientWidth - 16);
      progressBall.style.transform = `translate3d(${x}px, 0, 0) rotate(${x * 2.2}deg)`;
      progressBall.classList.toggle("on", y > 40);
    }

    if (!reduceMotion) {
      parallaxEls.forEach(el => {
        const r = el.parentElement.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) return;
        const offset = (r.top + r.height / 2 - vh / 2) * parseFloat(el.dataset.speed);
        el.style.transform = `translate3d(0, ${offset}px, 0) scale(1.15)`;
      });

      if (journey && track && wideScreen.matches) {
        const r = journey.getBoundingClientRect();
        const total = journey.offsetHeight - vh;
        const p = clamp(-r.top / total, 0, 1);
        const max = track.scrollWidth - window.innerWidth + 64;
        track.style.transform = `translate3d(${-p * max}px, 0, 0)`;
        if (jBar) jBar.style.transform = `scaleX(${p})`;
        if (jCount) jCount.textContent = String(Math.min(5, Math.floor(p * 5) + 1)).padStart(2, "0");
      } else if (track) {
        track.style.transform = "none";
      }

      if (manifestoWords.length) {
        const r = manifesto.getBoundingClientRect();
        const p = clamp((vh * 0.85 - r.top) / (r.height + vh * 0.35), 0, 1);
        const lit = Math.floor(p * manifestoWords.length);
        manifestoWords.forEach((w, i) => w.classList.toggle("on", i < lit));
      }

      if (tlLine && timeline) {
        const r = timeline.getBoundingClientRect();
        tlLine.style.transform = `scaleY(${clamp((vh * 0.6 - r.top) / r.height, 0, 1)})`;
      }
    }
    ticking = false;
  };
  window.addEventListener("scroll", () => { if (!ticking) { requestAnimationFrame(onScroll); ticking = true; } }, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();
  if (reduceMotion) manifestoWords.forEach(w => w.classList.add("on"));

  /* ---------- Menu mobile ---------- */
  const toggle = $(".nav-toggle"), nav = $("#menu");
  if (toggle && nav) {
    const setMenu = open => {
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
      nav.classList.toggle("open", open);
      header.classList.toggle("menu-open", open);
      header.classList.remove("hidden");
      document.body.style.overflow = open ? "hidden" : "";
    };
    toggle.addEventListener("click", () => setMenu(toggle.getAttribute("aria-expanded") !== "true"));
    $$("a", nav).forEach(a => a.addEventListener("click", () => setMenu(false)));
    document.addEventListener("keydown", e => { if (e.key === "Escape") setMenu(false); });
  }

  /* ---------- Curseur personnalisé ---------- */
  if (finePointer && !reduceMotion) {
    const dot = $(".cursor"), ring = $(".cursor-ring");
    if (dot && ring) {
      let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
      window.addEventListener("mousemove", e => { mx = e.clientX; my = e.clientY; dot.style.transform = `translate(${mx}px, ${my}px)`; });
      const loop = () => { rx += (mx - rx) * 0.16; ry += (my - ry) * 0.16; ring.style.transform = `translate(${rx}px, ${ry}px)`; requestAnimationFrame(loop); };
      loop();
      $$("a, button, summary, .price-card, .post-card, input, select, textarea").forEach(el => {
        el.addEventListener("mouseenter", () => ring.classList.add("hover"));
        el.addEventListener("mouseleave", () => ring.classList.remove("hover"));
      });
    }

    /* Boutons magnétiques */
    $$(".btn, .badge-rotate .ball").forEach(btn => {
      btn.addEventListener("mousemove", e => {
        const r = btn.getBoundingClientRect();
        btn.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.25}px, ${(e.clientY - r.top - r.height / 2) * 0.35}px)`;
      });
      btn.addEventListener("mouseleave", () => btn.style.transform = "");
    });

    /* Cartes tarifaires en 3D */
    $$(".price-card").forEach(card => {
      card.addEventListener("mousemove", e => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `rotateY(${x * 12}deg) rotateX(${-y * 12}deg) translateY(-6px)`;
      });
      card.addEventListener("mouseleave", () => card.style.transform = "");
    });

    /* Lueur qui suit la souris (problèmes) */
    $$(".problem").forEach(p => p.addEventListener("mousemove", e => {
      const r = p.getBoundingClientRect();
      p.style.setProperty("--mx", `${e.clientX - r.left}px`);
      p.style.setProperty("--my", `${e.clientY - r.top}px`);
    }));

    /* Image flottante sur « Pourquoi nous » */
    const floatBox = $(".why-float");
    if (floatBox) {
      const img = $("img", floatBox);
      $$(".why-item").forEach(item => {
        item.addEventListener("mouseenter", () => { img.src = item.dataset.img; floatBox.classList.add("show"); });
        item.addEventListener("mouseleave", () => floatBox.classList.remove("show"));
        item.addEventListener("mousemove", e => { floatBox.style.left = e.clientX + "px"; floatBox.style.top = e.clientY + "px"; });
      });
    }
  }

  /* ---------- FAQ : ouverture fluide ---------- */
  $$(".faq details").forEach(d => {
    const summary = $("summary", d), answer = $(".faq-answer", d);
    if (!answer || reduceMotion) return;
    summary.addEventListener("click", e => {
      e.preventDefault();
      if (d.open) {
        const anim = answer.animate([{ height: answer.offsetHeight + "px", opacity: 1 }, { height: "0px", opacity: 0 }], { duration: 400, easing: "cubic-bezier(.22,1,.36,1)" });
        anim.onfinish = () => d.open = false;
      } else {
        d.open = true;
        answer.animate([{ height: "0px", opacity: 0 }, { height: answer.offsetHeight + "px", opacity: 1 }], { duration: 500, easing: "cubic-bezier(.22,1,.36,1)" });
      }
    });
  });

  /* ---------- Sommaire d'article actif ---------- */
  const tocLinks = $$(".toc a");
  if (tocLinks.length && "IntersectionObserver" in window) {
    const map = new Map(tocLinks.map(a => [a.getAttribute("href").slice(1), a]));
    const tio = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) { tocLinks.forEach(a => a.classList.remove("active")); map.get(e.target.id)?.classList.add("active"); }
      });
    }, { rootMargin: "-30% 0px -60% 0px" });
    map.forEach((_, id) => { const s = document.getElementById(id); if (s) tio.observe(s); });
  }

  /* ---------- Retour en haut ---------- */
  $$(".to-top").forEach(b => b.addEventListener("click", () => window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" })));

  /* ---------- Formulaire de contact ---------- */
  const form = $("#contact-form");
  if (form) {
    const status = $(".form-status", form);
    const select = $("select", form);
    select?.addEventListener("change", () => select.classList.toggle("filled", !!select.value));
    form.addEventListener("submit", e => {
      e.preventDefault();
      const channel = (e.submitter && e.submitter.dataset.channel) || "whatsapp";
      const data = new FormData(form);
      const nom = (data.get("nom") || "").trim();
      const profil = data.get("profil") || "";
      const tel = (data.get("tel") || "").trim();
      const message = (data.get("message") || "").trim();
      if (!nom || !profil || !message) {
        status.textContent = "Merci de remplir votre nom, votre profil et votre message.";
        form.animate([{ transform: "translateX(0)" }, { transform: "translateX(-8px)" }, { transform: "translateX(8px)" }, { transform: "translateX(0)" }], { duration: 350 });
        return;
      }
      status.textContent = "";
      const text = `Bonjour MBMSport Agency,\n\nNom : ${nom}\nProfil : ${profil}${tel ? `\nTéléphone : ${tel}` : ""}\n\n${message}`;
      if (channel === "email") {
        window.location.href = `mailto:${CONTACT.email}?subject=${encodeURIComponent("Contact site – " + profil)}&body=${encodeURIComponent(text)}`;
      } else {
        window.open(`https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
      }
    });
  }
});
