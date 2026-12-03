// ==== CONFIGURAÇÃO ====
// Número do WhatsApp no formato internacional, só dígitos: 55 + DDD + número.
// TROCAR antes de publicar.
const WHATSAPP_NUMBER = "5500000000000";

(() => {
  // Links de WhatsApp com mensagem pré-preenchida por botão
  document.querySelectorAll("[data-whatsapp]").forEach((el) => {
    const msg = encodeURIComponent(el.dataset.whatsapp || "");
    el.href = `https://wa.me/${WHATSAPP_NUMBER}${msg ? `?text=${msg}` : ""}`;
    el.target = "_blank";
    el.rel = "noopener";
  });

  // Menu mobile
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("nav");
  const setOpen = (open) => {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
    nav.classList.toggle("is-open", open);
  };
  toggle.addEventListener("click", () => setOpen(!nav.classList.contains("is-open")));
  nav.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setOpen(false)));
  document.addEventListener("keydown", (e) => e.key === "Escape" && setOpen(false));

  // Header com sombra ao rolar
  const header = document.querySelector(".header");
  const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 8);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  // Animação de entrada
  const targets = document.querySelectorAll(".card, .step, .section__head, .checks li, .faq details");
  if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    targets.forEach((el) => el.classList.add("reveal"));
    const io = new IntersectionObserver(
      (entries) => entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add("is-visible"); io.unobserve(en.target); }
      }),
      { threshold: 0.12 }
    );
    targets.forEach((el) => io.observe(el));
  }

  document.getElementById("ano").textContent = new Date().getFullYear();
})();
