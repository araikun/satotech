/* SatoTech — idiomas (PT padrão, EN, JA, ES).
   O dicionário usa o próprio texto em português como chave: o HTML continua
   sendo a fonte do conteúdo e qualquer texto novo sem tradução aparece na
   auditoria (I18N.missing()). Traduções em i18n-dict.js (window.I18N_DICT). */
(() => {
  "use strict";
  const LANGS = ["pt", "en", "ja", "es"];
  const HTML_LANG = { pt: "pt-BR", en: "en", ja: "ja", es: "es" };
  const IDX = { en: 0, ja: 1, es: 2 };
  const D = window.I18N_DICT || {};
  const norm = (s) => s.replace(/\s+/g, " ").trim();
  const ATTRS = ["aria-label", "alt", "data-wa", "data-impl", "data-mensal", "content", "placeholder", "title"];
  const SKIP = "script,style,svg,noscript,[translate=no],.loader__word";
  const RICH = new Set(["B", "STRONG", "EM"]);

  let lang = "pt";
  const texts = [], attrs = [], rich = [], splits = [], hooks = [];

  const t = (pt, l = lang) => {
    if (l === "pt" || pt == null) return pt;
    const k = norm(pt), e = D[k];
    return e && e[IDX[l]] != null ? e[IDX[l]] : pt;
  };

  // um elemento é "rico" quando mistura texto e <b>/<em> com texto: traduz o bloco inteiro
  const isRich = (el) => el.hasAttribute("data-i18n") || ([...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())
    && [...el.children].some((c) => RICH.has(c.tagName) && c.textContent.trim()));

  const collect = (root) => {
    const walk = (el) => {
      if (el.matches && el.matches(SKIP)) return;
      if (el.nodeType === 1) {
        if (el.hasAttribute("lang") && el !== document.documentElement && !el.lang.startsWith("pt")) return;
        ATTRS.forEach((a) => { if (el.hasAttribute(a) && el.getAttribute(a).trim()) attrs.push([el, a, el.getAttribute(a)]); });
        if (el.hasAttribute("data-split")) { splits.push([el, norm(el.textContent)]); return; }
        if (el.tagName === "TITLE") { texts.push([el.firstChild, el.textContent]); return; }
        if (isRich(el)) { rich.push([el, el.innerHTML]); return; }
      }
      for (const n of [...el.childNodes]) {
        if (n.nodeType === 3) { if (n.textContent.trim()) texts.push([n, n.textContent]); }
        else if (n.nodeType === 1) walk(n);
      }
    };
    walk(root);
  };

  const keep = (orig, tr) => { // preserva os espaços de borda do original
    const a = orig.match(/^\s*/)[0], b = orig.match(/\s*$/)[0];
    return a + tr + b;
  };

  const apply = (l, fromUser) => {
    if (!LANGS.includes(l)) l = "pt";
    const prev = lang; lang = l;
    texts.forEach(([n, pt]) => { if (n) n.textContent = l === "pt" ? pt : keep(pt, t(pt)); });
    attrs.forEach(([el, a, pt]) => el.setAttribute(a, t(pt)));
    rich.forEach(([el, pt]) => { el.innerHTML = l === "pt" ? pt : t(pt); });
    splits.forEach(([el, pt]) => { el.textContent = t(pt); });
    const root = document.documentElement;
    root.lang = HTML_LANG[l];
    root.dataset.lang = l;
    document.querySelectorAll("[data-lang]").forEach((b) => {
      const on = b.dataset.lang === l;
      b.setAttribute("aria-pressed", String(on));
      if (b.getAttribute("role") === "menuitemradio") b.setAttribute("aria-checked", String(on));
    });
    document.querySelectorAll(".lsel__cur").forEach((c) => { c.textContent = l.toUpperCase(); });
    document.querySelectorAll(".lsel__btn").forEach((b) => b.setAttribute("aria-label", t("Idioma") + ": " + ({ pt: "Português", en: "English", ja: "日本語", es: "Español" })[l]));
    if (fromUser) { try { localStorage.setItem("st-lang", l); } catch (e) { /* modo privado */ } }
    if (prev !== l || fromUser) hooks.forEach((f) => f(l, prev));
  };

  // ---- Inicialização: coleta o PT original antes de qualquer outro script mexer no DOM
  collect(document.head.querySelector("title"));
  document.head.querySelectorAll('meta[name="description"]').forEach((m) => attrs.push([m, "content", m.getAttribute("content")]));
  collect(document.body);
  let start = "pt";
  try {
    const q = new URLSearchParams(location.search).get("lang");
    start = LANGS.includes(q) ? q : (localStorage.getItem("st-lang") || "pt");
    if (LANGS.includes(q)) localStorage.setItem("st-lang", q);
  } catch (e) { /* sem storage: fica no padrão */ }
  apply(LANGS.includes(start) ? start : "pt");
  document.documentElement.classList.remove("i18n-wait");

  // ---- Seletor (pílula, header, topbar e rodapé usam [data-lang])
  const closeAll = (except) => document.querySelectorAll(".lsel.is-open").forEach((s) => { if (s !== except) { s.classList.remove("is-open"); s.querySelector(".lsel__btn").setAttribute("aria-expanded", "false"); } });
  document.querySelectorAll(".lsel").forEach((sel) => {
    const btn = sel.querySelector(".lsel__btn");
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const open = !sel.classList.contains("is-open");
      closeAll(sel);
      sel.classList.toggle("is-open", open);
      btn.setAttribute("aria-expanded", String(open));
      if (open) document.dispatchEvent(new CustomEvent("lsel:open"));
    });
  });
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-lang]");
    if (b) { e.preventDefault(); apply(b.dataset.lang, true); closeAll(); return; }
    if (!e.target.closest(".lsel")) closeAll();
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeAll(); });
  addEventListener("scroll", () => { if (document.querySelector(".lsel.is-open")) closeAll(); }, { passive: true });

  window.I18N = {
    get lang() { return lang; }, t, apply, close: () => closeAll(), has: (pt) => norm(pt) in D || (window.I18N_SAME || []).includes(norm(pt)),
    onChange: (f) => hooks.push(f),
    // auditoria: textos/atributos visíveis sem tradução no idioma atual
    missing: () => {
      const out = new Set();
      const same = new Set(window.I18N_SAME || []);
      const chk = (pt) => { const k = norm(pt); if (k && !(k in D) && !same.has(k) && /[A-Za-zÀ-ú]{2}/.test(k)) out.add(k); };
      texts.forEach(([, pt]) => chk(pt)); attrs.forEach(([, , pt]) => chk(pt)); rich.forEach(([, pt]) => chk(pt)); splits.forEach(([, pt]) => chk(pt));
      return [...out];
    },
  };
})();
