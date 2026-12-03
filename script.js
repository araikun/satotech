/* SatoTech — interações e animações.
   Princípios: só transform/opacity nas animações; canvas pausa fora da tela;
   respeita prefers-reduced-motion. */
(() => {
  "use strict";
  const WA = "819064640042"; // WhatsApp oficial (satotech.jp)
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---------- WhatsApp com mensagem por botão ---------- */
  $$("[data-wa]").forEach((a) => {
    a.href = `https://wa.me/${WA}?text=${encodeURIComponent(a.dataset.wa)}`;
    a.target = "_blank";
    a.rel = "noopener";
  });
  const y = $("#year"); if (y) y.textContent = new Date().getFullYear();

  /* ---------- Split de palavras (título palavra por palavra) ---------- */
  $$("[data-split]").forEach((el) => {
    const st = el.dataset.stagger || 70;
    el.style.setProperty("--st", st + "ms");
    const words = el.textContent.trim().split(/\s+/);
    el.setAttribute("aria-label", el.textContent.trim());
    el.innerHTML = words.map((w, i) => `<span class="w" aria-hidden="true"><span style="--i:${i}">${w}</span></span>`).join(" ");
  });
  // Parágrafo linha a linha (aproximação: quebra por vírgula/frase mantendo o fluxo)
  $$("[data-lines]").forEach((el) => {
    const parts = el.textContent.trim().split(/(?<=,)\s+/);
    el.innerHTML = parts.map((p, i) => `<span class="ln" style="--i:${i}">${p}</span>`).join("");
  });
  $$("[data-reveal]").forEach((el) => { if (el.dataset.delay) el.style.setProperty("--delay", el.dataset.delay + "ms"); });

  /* ---------- Reveal ao rolar ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      // elementos mais altos que a tela (celular deitado) revelam quando ocupam 1/4 da tela
      if (e.intersectionRatio < 0.18 && e.intersectionRect.height < innerHeight * 0.25) return;
      e.target.classList.add("in");
      io.unobserve(e.target);
    });
  }, { threshold: [0, 0.02, 0.05, 0.1, 0.18], rootMargin: "0px 0px -6% 0px" });
  const startReveals = () => $$("[data-reveal],[data-split],[data-lines]").forEach((el) => {
    if (el.closest(".hero")) return; // o hero tem sequência própria
    io.observe(el);
  });

  /* ---------- Loader → página sobe → sequência do hero ----------
     Tempos medidos no vídeo: loader 0–2,2 s; página sobe 2,2–2,65 s;
     itens do hero com atrasos relativos à subida (definidos no CSS/HTML). */
  const loader = $("#loader");
  const root = document.documentElement;
  const heroSeq = () => {
    root.classList.add("ready");
    const hero = $(".hero");
    $$("[data-reveal],[data-split]", hero).forEach((el) => el.classList.add("in"));
    setTimeout(() => $("#circuit").classList.add("in"), reduce ? 0 : 1700);
  };
  const dropLoader = () => { if (loader && loader.parentNode) loader.parentNode.removeChild(loader); };
  const skipLoader = reduce || root.classList.contains("no-loader");
  if (skipLoader) {
    dropLoader();
    root.classList.add("risen");
    requestAnimationFrame(() => { heroSeq(); startReveals(); });
  } else {
    setTimeout(() => {
      sessionStorage.setItem("st-loaded", "1");
      heroSeq();
      startReveals();
      setTimeout(dropLoader, 1300);
      setTimeout(() => root.classList.add("risen"), 1500);
    }, 2150);
  }

  /* ---------- Pílula flutuante depois do hero ---------- */
  const pill = $("#pill"), hero = $(".hero"), masthead = $("#masthead"), drawer = $("#drawer"), menuBtn = $(".pill__menu");
  let ticking = false;
  const onScroll = () => {
    ticking = false;
    const past = window.scrollY > hero.offsetHeight - masthead.offsetHeight;
    pill.classList.toggle("is-on", past);
    masthead.classList.toggle("is-gone", past);
    masthead.classList.toggle("is-scrolled", window.scrollY > 8);
    if (!past) setDrawer(false);
    updateGlobeRise();
  };
  window.addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  const setDrawer = (open) => {
    drawer.classList.toggle("is-open", open);
    pill.classList.toggle("is-menu", open);
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
  };
  menuBtn.addEventListener("click", () => setDrawer(!drawer.classList.contains("is-open")));
  $$("a", drawer).forEach((a, i) => { a.style.setProperty("--i", i); a.addEventListener("click", () => setDrawer(false)); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setDrawer(false); });
  document.addEventListener("pointerdown", (e) => { if (drawer.classList.contains("is-open") && !drawer.contains(e.target) && !pill.contains(e.target)) setDrawer(false); });

  /* ---------- Indicador deslizante (abas e seletor) ---------- */
  const moveInd = (group, btn) => {
    const ind = group.querySelector(".tabs__ind, .switch__ind");
    ind.style.width = btn.offsetWidth + "px";
    ind.style.transform = `translateX(${btn.offsetLeft}px)`;
  };

  /* ---------- Abas O que é? / Como funciona? ---------- */
  const tabs = $(".tabs");
  const tabBtns = $$("[role=tab]", tabs);
  const selectTab = (btn) => {
    tabBtns.forEach((b) => {
      const on = b === btn;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-selected", String(on));
      const panel = document.getElementById(b.getAttribute("aria-controls"));
      panel.hidden = !on;
      panel.classList.toggle("is-active", on);
    });
    moveInd(tabs, btn);
  };
  tabBtns.forEach((b) => b.addEventListener("click", () => selectTab(b)));
  tabs.addEventListener("keydown", (e) => {
    if (!["ArrowLeft", "ArrowRight"].includes(e.key)) return;
    const i = tabBtns.indexOf(document.activeElement);
    const n = tabBtns[(i + (e.key === "ArrowRight" ? 1 : -1) + tabBtns.length) % tabBtns.length];
    n.focus(); selectTab(n);
  });

  /* ---------- Marquee: duplica conteúdo para loop contínuo ---------- */
  $$(".marquee__row").forEach((r) => { r.innerHTML += r.innerHTML; $$(".tag", r).slice(r.children.length / 2).forEach((t) => t.setAttribute("aria-hidden", "true")); });

  /* ---------- Bento: ladrilho de status que percorre a grade ---------- */
  const tiles = $$(".tiles i");
  if (tiles.length && !reduce) {
    const order = [5, 6, 2, 1, 9, 10, 7, 4];
    let k = 0;
    const icon = tiles[5].innerHTML;
    setInterval(() => {
      tiles.forEach((t) => { t.classList.remove("is-hot"); });
      const t = tiles[order[k++ % order.length]];
      if (!t.innerHTML) t.innerHTML = icon;
      t.classList.add("is-hot");
    }, 1600);
    tiles[5].classList.add("is-hot");
  } else if (tiles[5]) tiles[5].classList.add("is-hot");

  /* ---------- Planos: Implantação / Mensal ---------- */
  const sw = $(".switch");
  $$("button", sw).forEach((b) => b.addEventListener("click", () => {
    $$("button", sw).forEach((x) => { x.classList.toggle("is-active", x === b); x.setAttribute("aria-pressed", String(x === b)); });
    moveInd(sw, b);
    const m = b.dataset.mode;
    $$("[data-impl]").forEach((el) => {
      el.style.opacity = 0;
      setTimeout(() => { el.textContent = el.dataset[m === "impl" ? "impl" : "mensal"]; el.style.opacity = 1; }, 200);
    });
  }));

  /* ---------- FAQ: acordeão (um aberto por vez) ---------- */
  $$(".acc__item").forEach((item) => {
    const q = $(".acc__q", item);
    q.addEventListener("click", () => {
      const open = !item.classList.contains("is-open");
      $$(".acc__item").forEach((o) => { o.classList.remove("is-open"); $(".acc__q", o).setAttribute("aria-expanded", "false"); });
      if (open) { item.classList.add("is-open"); q.setAttribute("aria-expanded", "true"); }
    });
  });

  /* ---------- Demo Conecta+ ----------
     Coreografia com células fixas: cada coluna tem uma célula de cima (o ticket
     da vez) e, em Em andamento/Concluído, a célula do "cliente anterior". Um ticket
     só entra depois que o anterior saiu (sem texto empilhado) e a altura nunca muda. */
  const demoSec = $(".demo"), form = $("#demoForm"), opts = $$(".opt"), cap = $("#demoCap");
  const tops = $$(".board .cell--top"), icons = $$(".iconrow .ic");
  const OUT = 320;
  let demoTimers = [], demoRan = false, demoVisible = false, cycleTimer = 0, idleTimer = 0;
  const esc = (x) => x.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const STATUS = ["Novo", "Em andamento", "Concluído"];
  const setStep = (i) => opts.forEach((o, j) => o.classList.toggle("is-active", j === i));
  const setIcon = (k) => icons.forEach((b) => { const on = b.dataset.k === k; b.classList.toggle("is-active", on); b.setAttribute("aria-pressed", String(on)); });
  const setCap = (t) => { if (!cap || cap.textContent === t) return; cap.classList.add("is-swap"); setTimeout(() => { cap.textContent = t; cap.classList.remove("is-swap"); }, 180); };
  const waiting = () => '<div class="ticket skel"><b>Aguardando solicitação</b><span class="dots"><i></i><i></i><i></i></span></div>';
  // estado vazio intencional: Novo mostra "aguardando" animado; as outras, um encaixe tracejado
  const clearCell = (col, now) => {
    const c = tops[col], t = c.querySelector(".ticket:not(.skel)");
    const fill = () => { c.innerHTML = col === 0 ? waiting() : ""; c.classList.toggle("is-empty", col !== 0); };
    if (!t || now) return fill();
    t.classList.add("is-out");
    demoTimers.push(setTimeout(fill, OUT));
  };
  const putTicket = (col, title, msg) => {
    const c = tops[col];
    c.classList.remove("is-empty");
    c.innerHTML = `<div class="ticket is-new s${col}"><b>${esc(title)}</b><span>${esc(msg)}</span><small>${STATUS[col]}</small></div>`;
  };
  const later = (t, fn) => demoTimers.push(setTimeout(fn, reduce ? 0 : t));
  const stopAll = () => { clearTimeout(cycleTimer); demoTimers.forEach(clearTimeout); demoTimers = []; };
  const resetBoard = () => { [0, 1, 2].forEach((c) => clearCell(c, true)); };
  const msgNow = () => ($("#demoMsg").value || "Nova solicitação pelo site").trim().slice(0, 80);

  // ciclo automático: visitante → solicitação → painel → em andamento → concluído
  const runDemo = () => {
    stopAll();
    demoSec.classList.add("is-running");
    const msg = msgNow(), T = "Nova solicitação · site";
    resetBoard();
    later(0, () => { setStep(0); setIcon("visit"); setCap("Visitante encontra sua empresa no site"); });
    later(800, () => { setStep(1); setIcon("form"); setCap("Ele pede, agenda ou pergunta pelo site"); });
    later(1600, () => { setStep(2); setIcon("hub"); setCap("O Conecta+ recebe e organiza no painel"); putTicket(0, T, msg); });
    later(3300, () => clearCell(0));
    later(3300 + OUT + 40, () => { setIcon("team"); setCap("Sua equipe assume o atendimento"); putTicket(1, T, msg); });
    later(5100, () => clearCell(1));
    later(5100 + OUT + 40, () => { setStep(3); setIcon("bell"); setCap("Concluído — e o cliente é avisado"); putTicket(2, T, msg); });
  };
  const DEMO_LEN = 5500, HOLD = 3200;
  const cycle = (delay) => {
    stopAll();
    cycleTimer = setTimeout(function go() {
      runDemo();
      cycleTimer = setTimeout(() => {
        if (!demoVisible || reduce) return;
        clearCell(2);
        cycleTimer = setTimeout(go, OUT + 120);
      }, DEMO_LEN + HOLD);
    }, delay);
  };
  // toque num ícone: mostra essa etapa no painel (com transição) e pausa o ciclo
  const SCENES = {
    visit: [0, 0, "Visita no site", "Cliente abriu sua página de serviços", "Visitante encontra sua empresa no site"],
    wa: [1, 0, "Mensagem no WhatsApp", "Quero um orçamento para sexta", "Mensagem do WhatsApp entra no painel"],
    cal: [1, 1, "Agendamento", "Visita técnica sexta, 10h", "Agendamento confirmado e acompanhado"],
    form: [1, 0, "Formulário do site", "Pedido de orçamento com fotos", "Formulário do site vira solicitação"],
    hub: [2, 1, "Conecta+ organizou", "Classificada e atribuída à equipe", "O Conecta+ organiza tudo num painel"],
    team: [2, 1, "Histórico do cliente", "3 atendimentos anteriores", "Histórico do cliente sempre à mão"],
    bell: [3, 2, "Aviso enviado", "Cliente avisado da conclusão", "Aviso automático ao cliente"],
    done: [3, 2, "Atendimento concluído", "Registro salvo no painel", "Tudo registrado, nada se perde"],
  };
  const showScene = (k) => {
    const sc = SCENES[k]; if (!sc) return;
    const [step, col, title, msg, caption] = sc;
    stopAll(); clearTimeout(idleTimer); demoRan = true;
    demoSec.classList.add("is-running");
    setIcon(k); setStep(step); setCap(caption);
    const busy = tops.some((c) => c.querySelector(".ticket:not(.skel)"));
    [0, 1, 2].forEach((c) => clearCell(c));
    later(busy ? OUT + 40 : 0, () => putTicket(col, title, msg));
    idleTimer = setTimeout(() => { if (demoVisible) cycle(400); }, 9000); // volta ao ciclo depois de 9 s sem toque
  };
  icons.forEach((b) => b.addEventListener("click", () => showScene(b.dataset.k)));
  form.addEventListener("submit", (e) => { e.preventDefault(); demoRan = true; clearTimeout(idleTimer); cycle(0); });
  opts.forEach((o, i) => o.addEventListener("click", () => showScene(["visit", "form", "hub", "done"][i])));
  resetBoard();
  new IntersectionObserver((es) => es.forEach((e) => {
    const on = e.isIntersecting && (e.intersectionRatio >= 0.45 || e.intersectionRect.height >= innerHeight * 0.55);
    if (on === demoVisible) return;
    demoVisible = on;
    if (on) { cycle(demoRan ? 500 : 2600); demoRan = true; } else { stopAll(); clearTimeout(idleTimer); }
  }), { threshold: [0, 0.1, 0.2, 0.3, 0.45, 0.6, 0.8] }).observe($("#demo"));

  /* ---------- Código "digitado" no card Direto com quem desenvolve ---------- */
  $$("[data-type]").forEach((pre) => {
    const lines = $$(".cl", pre);
    let t = 0, on = false, lt = [];
    const run = () => {
      clearTimeout(t); lt.forEach(clearTimeout); lt = [];
      pre.classList.remove("is-typed");
      lines.forEach((l) => l.classList.remove("is-on", "is-cur"));
      lines.forEach((l, i) => lt.push(setTimeout(() => { if (!on) return; lines.forEach((x) => x.classList.remove("is-cur")); l.classList.add("is-on", "is-cur"); }, 300 + i * 650)));
      t = setTimeout(() => { pre.classList.add("is-typed"); t = setTimeout(() => on && run(), 4200); }, 300 + lines.length * 650);
    };
    if (reduce) { lines.forEach((l) => l.classList.add("is-on")); return; }
    new IntersectionObserver((es) => es.forEach((e) => { on = e.isIntersecting; if (on) run(); else clearTimeout(t); }), { threshold: 0.3 }).observe(pre);
  });

  /* ---------- Desempenho: animações em loop pausam fora da tela ---------- */
  const offIO = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle("is-off", !e.isIntersecting)), { rootMargin: "150px 0px" });
  $$("main > section, .footer").forEach((el) => offIO.observe(el));

  /* ---------- Globo pontilhado (canvas) ---------- */
  const JP = [[43.06, 141.35], [38.27, 140.87], [35.68, 139.69], [35.18, 136.9], [34.69, 135.5], [34.39, 132.45], [33.59, 130.4], [26.21, 127.68]];
  class Globe {
    constructor(canvas, opt) {
      this.c = canvas; this.ctx = canvas.getContext("2d"); this.o = opt;
      this.rot = (48 * Math.PI) / 180 - 0.6; // Japão entra de frente logo no início
      this.tilt = opt.tilt; this.visible = false; this.last = 0;
      const d = window.LAND_DOTS || [];
      this.pts = new Float32Array((d.length / 2) * 3);
      for (let i = 0, j = 0; i < d.length; i += 2, j += 3) {
        const lon = (d[i] * Math.PI) / 180, lat = (d[i + 1] * Math.PI) / 180;
        this.pts[j] = Math.cos(lat) * Math.cos(lon); this.pts[j + 1] = Math.sin(lat); this.pts[j + 2] = Math.cos(lat) * Math.sin(lon);
      }
      this.jp = JP.map(([la, lo]) => { const a = (la * Math.PI) / 180, b = (lo * Math.PI) / 180; return [Math.cos(a) * Math.cos(b), Math.sin(a), Math.cos(a) * Math.sin(b)]; });
      this.stars = Array.from({ length: opt.stars }, () => [Math.random(), Math.random(), Math.random() * 1.2 + .3, Math.random() * 6.28]);
      this.resize(); addEventListener("resize", () => this.resize());
      new IntersectionObserver((es) => es.forEach((e) => {
        this.visible = e.isIntersecting;
        if (this.visible && !this.raf) { this.last = 0; this.raf = requestAnimationFrame((n) => this.loop(n)); } // um só loop, sem acelerar
      }), { rootMargin: "100px" }).observe(canvas);
    }
    resize() {
      // tamanho de layout (sem o scale da subida): bitmap nítido em qualquer orientação
      const r = { width: this.c.offsetWidth, height: this.c.offsetHeight }, dpr = Math.min(devicePixelRatio || 1, 2);
      if (!r.width || (r.width === this.w && r.height === this.h && this.base)) return;
      this.w = r.width; this.h = r.height; this.dpr = dpr;
      this.c.width = Math.round(r.width * dpr); this.c.height = Math.round(r.height * dpr);
      this.R = Math.min(this.w, this.h) * this.o.radius;
      this.cx = this.w / 2; this.cy = this.h / 2;
      const cs = getComputedStyle(document.documentElement);
      this.accent = cs.getPropertyValue("--accent-rgb").trim() || "0,166,81";
      const h = (cs.getPropertyValue("--accent-2").trim() || "#2BC873").replace("#", "");
      this.accent2 = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)).join(",");
      this.paintBase();
      if (!this.visible) this.draw(0);
    }
    paintBase() { // esfera + borda + halo pré-renderizados (barato por frame)
      const b = document.createElement("canvas"); b.width = this.c.width; b.height = this.c.height;
      const g = b.getContext("2d"); g.scale(this.dpr, this.dpr);
      const { cx, cy, R } = this, A = this.accent;
      // Halo largo e anel espesso, como no vídeo (borda luminosa ~8% do raio + brilho externo ~25%)
      const halo = g.createRadialGradient(cx, cy, R * .97, cx, cy, R * 1.25);
      halo.addColorStop(0, `rgba(${this.accent2},.45)`); halo.addColorStop(.35, `rgba(${A},.22)`); halo.addColorStop(1, `rgba(${A},0)`);
      if (this.o.halo) { g.fillStyle = halo; g.beginPath(); g.arc(cx, cy, R * 1.25, 0, 7); g.fill(); }
      const s = g.createRadialGradient(cx, cy - R * .25, R * .1, cx, cy, R);
      s.addColorStop(0, "#0f1d17"); s.addColorStop(this.o.halo ? .55 : .7, "#0b1410"); s.addColorStop(this.o.halo ? .8 : .94, this.o.halo ? "#0a2a1b" : "#06281a");
      if (this.o.halo) s.addColorStop(.9, `rgba(${A},.42)`);
      s.addColorStop(this.o.halo ? .96 : .99, `rgba(${A},${this.o.halo ? .95 : .22})`); s.addColorStop(1, this.o.halo ? `rgba(${this.accent2},.72)` : `rgba(${A},.3)`);
      g.fillStyle = s; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill();
      this.base = b;
    }
    loop(t) {
      this.raf = 0;
      if (!this.visible) return;
      const dt = Math.min(50, t - (this.last || t)); this.last = t;
      if (!reduce) this.rot += dt * this.o.speed;
      this.draw(t);
      this.raf = requestAnimationFrame((n) => this.loop(n));
    }
    draw(t) {
      const { ctx, cx, cy, R, dpr } = this;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, this.w, this.h);
      for (const s of this.stars) { ctx.globalAlpha = .25 + .35 * Math.abs(Math.sin(t / 900 + s[3])); ctx.fillStyle = "#fff"; ctx.fillRect(s[0] * this.w, s[1] * this.h, s[2], s[2]); }
      ctx.globalAlpha = 1;
      ctx.drawImage(this.base, 0, 0, this.w, this.h);
      const cr = Math.cos(this.rot), sr = Math.sin(this.rot), ct = Math.cos(this.tilt), stt = Math.sin(this.tilt);
      const P = this.pts, size = R * this.o.dot;
      const buckets = [[], [], [], []];
      for (let j = 0; j < P.length; j += 3) {
        const x = P[j], yv = P[j + 1], z = P[j + 2];
        const x1 = x * cr - z * sr, z1 = x * sr + z * cr;
        const y2 = yv * ct - z1 * stt, z2 = yv * stt + z1 * ct;
        if (z2 <= 0.02) continue;
        buckets[Math.min(3, (z2 * 4) | 0)].push(cx + x1 * R, cy - y2 * R, z2);
      }
      for (let b = 0; b < 4; b++) {
        const arr = buckets[b]; if (!arr.length) continue;
        ctx.globalAlpha = (.25 + b * .22) * this.o.alpha; ctx.fillStyle = "#e8edf2"; ctx.beginPath();
        for (let i = 0; i < arr.length; i += 3) { const r = size * (.55 + .45 * arr[i + 2]); ctx.moveTo(arr[i] + r, arr[i + 1]); ctx.arc(arr[i], arr[i + 1], r, 0, 6.283); }
        ctx.fill();
      }
      // Cidades do Japão: pontos de destaque pulsando
      const A = this.accent;
      this.jp.forEach(([x, yv, z], i) => {
        const x1 = x * cr - z * sr, z1 = x * sr + z * cr, y2 = yv * ct - z1 * stt, z2 = yv * stt + z1 * ct;
        if (z2 <= 0.05) return;
        const px = cx + x1 * R, py = cy - y2 * R, p = (Math.sin(t / 420 + i) + 1) / 2;
        ctx.globalAlpha = z2 * (.25 + .35 * p); ctx.fillStyle = `rgb(${A})`; ctx.beginPath(); ctx.arc(px, py, size * (2.4 + 2.6 * p), 0, 6.283); ctx.fill();
        ctx.globalAlpha = z2; ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(px, py, size * 1.15, 0, 6.283); ctx.fill();
      });
      ctx.globalAlpha = 1;
      if (this.o.halo) { // luz vem de cima: metade inferior do globo se apaga no fundo, como no vídeo
        const f = ctx.createLinearGradient(0, cy - R * .05, 0, cy + R * .9);
        f.addColorStop(0, "rgba(0,0,0,0)"); f.addColorStop(1, "rgba(0,0,0,.96)");
        ctx.globalCompositeOperation = "destination-out"; ctx.fillStyle = f; ctx.fillRect(0, cy - R * .05, this.w, this.h);
        ctx.globalCompositeOperation = "source-over";
      }
    }
  }
  const globes = [];
  const initGlobes = () => {
    $$("canvas[data-globe]").forEach((c) => {
      const main = c.dataset.globe === "main";
      globes.push(new Globe(c, main
        ? { radius: .4, tilt: .42, speed: .00032, dot: .0125, halo: true, stars: 90, alpha: 1 }
        : { radius: .46, tilt: .5, speed: .00018, dot: .011, halo: false, stars: 0, alpha: .5 }));
    });
  };
  if (window.LAND_DOTS) initGlobes(); else addEventListener("load", initGlobes);

  /* Globo sobe e cresce conforme a seção entra (scroll-linked) */
  const stage = $("#globeStage");
  function updateGlobeRise() {
    if (!stage) return;
    const r = stage.getBoundingClientRect(), vh = innerHeight;
    const p = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height * .3)));
    const e = 1 - Math.pow(1 - p, 3);
    stage.style.setProperty("--rise", `${(1 - e) * 17}%`);
    stage.style.setProperty("--gs", (.78 + .22 * e).toFixed(3));
  }

  /* Inicialização dos indicadores e estado */
  const initInd = () => { moveInd(tabs, $(".is-active", tabs)); moveInd(sw, $(".is-active", sw)); };
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(initInd);
  /* Rotação: guarda a seção que está no topo da tela e a fração já rolada dela;
     quando a largura muda (girar o celular), volta exatamente para o mesmo ponto */
  const secs = $$("main > section, .footer");
  let anchor = null, lastW = innerWidth;
  const saveAnchor = () => {
    const y = scrollY + 1;
    const s = secs.find((el) => el.offsetTop + el.offsetHeight > y);
    if (s) anchor = [s, (y - s.offsetTop) / s.offsetHeight];
  };
  addEventListener("scroll", () => { if (innerWidth === lastW) saveAnchor(); }, { passive: true });
  saveAnchor();
  const onRotate = () => {
    initInd();
    if (innerWidth !== lastW) {
      lastW = innerWidth;
      globes.forEach((g) => g.resize());
      if (anchor && scrollY > 0) { const [s, f] = anchor; scrollTo({ top: Math.round(s.offsetTop + f * s.offsetHeight) - 1, behavior: "instant" }); }
    }
    onScroll();
  };
  addEventListener("resize", onRotate);
  addEventListener("orientationchange", () => setTimeout(onRotate, 250));

  /* Toque: o card no centro da tela ganha o mesmo destaque do hover do desktop */
  if (matchMedia("(hover: none)").matches) {
    const fio = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle("is-focus", e.isIntersecting)), { rootMargin: "-38% 0px -38% 0px" });
    $$(".bcard, .step, .tenant__card, .plan, .ocard, .use").forEach((el) => fio.observe(el));
  }
  onScroll();
})();
