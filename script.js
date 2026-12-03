/* SatoTech — interações e animações.
   Princípios: só transform/opacity nas animações; canvas pausa fora da tela;
   respeita prefers-reduced-motion. */
(() => {
  "use strict";
  const WA = "819064640042"; // WhatsApp oficial (satotech.jp)
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const T = (x) => (window.I18N ? window.I18N.t(x) : x);
  const isJa = () => document.documentElement.dataset.lang === "ja";

  /* ---------- Versão publicada ----------
     Celular com a aba antiga em cache (ou restaurada sem recarregar) mostrava a
     versão anterior do site. O script conhece a própria versão (?v= no src) e
     compara com version.json, sempre buscado sem cache; se houver versão nova,
     recarrega uma vez. */
  const BUILD = (document.currentScript && new URL(document.currentScript.src, location.href).searchParams.get("v")) || "";
  const checkVersion = () => {
    if (!BUILD || navigator.onLine === false) return;
    fetch("version.json?t=" + Date.now(), { cache: "no-store" }).then((r) => (r.ok ? r.json() : null)).then((j) => {
      if (!j || !j.v || String(j.v) === BUILD) return;
      const k = "st-reload-" + j.v;
      if (sessionStorage.getItem(k)) return; // uma tentativa por versão, nunca em loop
      sessionStorage.setItem(k, "1");
      location.reload();
    }).catch(() => {});
  };
  addEventListener("pageshow", (e) => { if (e.persisted) checkVersion(); });
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") checkVersion(); });
  checkVersion();
  // iOS só aplica :active (resposta imediata ao toque) se a página escutar touchstart
  document.addEventListener("touchstart", () => {}, { passive: true });

  /* ---------- WhatsApp com mensagem por botão (texto no idioma atual) ---------- */
  const waLinks = () => $$("[data-wa]").forEach((a) => {
    a.href = `https://wa.me/${WA}?text=${encodeURIComponent(a.dataset.wa)}`;
    a.target = "_blank";
    a.rel = "noopener";
  });
  waLinks();
  const y = $("#year"); if (y) y.textContent = new Date().getFullYear();

  /* ---------- Split de palavras (título palavra por palavra) ----------
     Japonês não usa espaços: o dicionário marca os blocos de frase com espaço, e aqui eles viram
     blocos sem espaço entre si (a linha só quebra entre blocos, nunca no meio de uma palavra). */
  const segs = (txt) => [txt.split(/\s+/), isJa() ? "" : " "]; // japonês: os espaços do dicionário marcam onde a frase pode quebrar
  const splitAll = () => $$("[data-split]").forEach((el) => {
    const st = el.dataset.stagger || 70;
    el.style.setProperty("--st", st + "ms");
    const txt = el.textContent.trim(), [words, sep] = segs(txt);
    el.setAttribute("aria-label", isJa() ? txt.replace(/\s+/g, "") : txt);
    el.innerHTML = words.map((w, i) => `<span class="w" aria-hidden="true"><span style="--i:${i}">${w}</span></span>`).join(sep);
  });
  splitAll();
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
    menuBtn.setAttribute("aria-label", T(open ? "Fechar menu" : "Abrir menu"));
    if (open && window.I18N) window.I18N.close();
  };
  document.addEventListener("lsel:open", () => setDrawer(false));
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
  const dupMarquee = () => $$(".marquee__row").forEach((r, ri) => {
    [...r.children].forEach((c) => { if (c.getAttribute("aria-hidden") === "true") c.remove(); });
    const orig = [...r.children];
    orig.forEach((c, i) => c.style.setProperty("--i", ri * orig.length + i));
    orig.forEach((c) => { const k = c.cloneNode(true); k.setAttribute("aria-hidden", "true"); r.appendChild(k); });
  });
  dupMarquee();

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
  let planMode = "impl";
  const planTexts = () => $$("[data-impl]").forEach((el) => { el.textContent = el.dataset[planMode]; });
  $$("button", sw).forEach((b) => b.addEventListener("click", () => {
    $$("button", sw).forEach((x) => { x.classList.toggle("is-active", x === b); x.setAttribute("aria-pressed", String(x === b)); });
    moveInd(sw, b);
    const m = b.dataset.mode;
    planMode = m === "impl" ? "impl" : "mensal";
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
     Uma célula por coluna e exatamente UM item dentro dela, sempre: o ticket da vez
     ou o estado de descanso (Novo: "Aguardando solicitação"; as outras: o cliente
     anterior), que já vem no HTML. A troca é atômica: a célula inteira apaga, o
     conteúdo é substituído (innerHTML, o antigo sai do DOM) e a célula acende.
     Nada de crossfade, transform ou dois tickets no mesmo espaço em nenhum quadro. */
  const demoSec = $(".demo"), form = $("#demoForm"), opts = $$(".opt"), cap = $("#demoCap");
  const tops = $$(".board .cell--top"), icons = $$(".iconrow .ic");
  const OUT = 150; // duração do apagar da célula (só opacity no contêiner)
  let demoTimers = [], demoRan = false, demoVisible = false, cycleTimer = 0, idleTimer = 0;
  const esc = (x) => x.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const STATUS = ["Novo", "Em andamento", "Concluído"];
  // legenda de cada botão: nome da etapa + o que ela faz
  const CAPS = {
    visit: ["Visitante", "encontra sua empresa no site"],
    wa: ["WhatsApp", "a mensagem entra direto no painel"],
    cal: ["Agendamento", "o cliente marca e cai no painel"],
    form: ["Formulário", "o pedido do site vira solicitação"],
    hub: ["Conecta+", "organiza tudo e distribui para a equipe"],
    team: ["Histórico", "tudo do cliente sempre à mão"],
    bell: ["Aviso", "o cliente é avisado automaticamente"],
    done: ["Registro", "concluído e salvo, nada se perde"],
    "": ["Toque num ícone", "para ver cada etapa no painel"],
  };
  let curIcon = "";
  const setStep = (i) => opts.forEach((o, j) => o.classList.toggle("is-active", j === i));
  const setCap = (k) => {
    if (!cap) return;
    const [n, d] = CAPS[k] || CAPS[""];
    cap.innerHTML = `<b>${T(n)}</b><span>${T(d)}</span>`;
    cap.classList.remove("is-new"); void cap.offsetWidth; cap.classList.add("is-new"); // reinicia a entrada
  };
  const setIcon = (k) => {
    curIcon = k;
    icons.forEach((b) => { const on = b.dataset.k === k; b.classList.toggle("is-active", on); b.setAttribute("aria-pressed", String(on)); });
    setCap(k);
  };
  const waiting = () => `<div class="ticket skel"><b>${T("Aguardando solicitação")}</b><span class="dots"><i></i><i></i><i></i></span></div>`;
  const ticketHTML = (col, title, msg, cls) => `<div class="ticket ${cls} s${col}"><b>${esc(title)}</b><span>${esc(msg)}</span><small>${T(STATUS[col])}</small></div>`;
  const REST = [waiting, () => ticketHTML(1, T("Cliente anterior"), T("Retorno de orçamento"), "ghost"), () => ticketHTML(2, T("Cliente anterior"), T("Agendamento confirmado"), "ghost")];
  const swapT = [0, 0, 0];
  // troca atômica do conteúdo de uma coluna; a última chamada sempre vence
  const swap = (col, html, now) => {
    const c = tops[col];
    clearTimeout(swapT[col]);
    if (now || reduce) { c.innerHTML = html; c.classList.remove("is-swap"); return; }
    c.classList.add("is-swap");
    swapT[col] = setTimeout(() => {
      c.innerHTML = html; // o item antigo sai do DOM antes de o novo existir
      void c.offsetWidth;
      c.classList.remove("is-swap");
    }, OUT);
  };
  const rest = (col, now) => swap(col, REST[col](), now);
  const putTicket = (col, title, msg) => swap(col, ticketHTML(col, title, msg, "is-new"));
  const later = (t, fn) => demoTimers.push(setTimeout(fn, reduce ? 0 : t));
  const stopAll = () => { clearTimeout(cycleTimer); demoTimers.forEach(clearTimeout); demoTimers = []; };
  const isRest = (col) => !tops[col].querySelector(".ticket.is-new");
  const resetBoard = () => { [0, 1, 2].forEach((c) => rest(c, true)); };
  const msgIn = $("#demoMsg"), MSG0 = msgIn.value;
  let msgEdited = false;
  msgIn.addEventListener("input", () => { msgEdited = true; });
  const msgNow = () => (msgIn.value || T("Nova solicitação pelo site")).trim().slice(0, 80);

  // ciclo automático: visitante → solicitação → painel → em andamento → concluído
  const runDemo = () => {
    stopAll();
    demoSec.classList.add("is-running");
    const msg = msgNow(), TT = T("Nova solicitação · site");
    [0, 1, 2].forEach((c) => { if (!isRest(c)) rest(c); });
    later(0, () => { setStep(0); setIcon("visit"); });
    later(800, () => { setStep(1); setIcon("form"); });
    later(1600, () => { setStep(2); setIcon("hub"); putTicket(0, TT, msg); });
    later(3300, () => { setIcon("team"); rest(0); putTicket(1, TT, msg); });
    later(5100, () => { setStep(3); setIcon("bell"); rest(1); putTicket(2, TT, msg); });
  };
  const DEMO_LEN = 5500, HOLD = 3200;
  const cycle = (delay) => {
    stopAll();
    cycleTimer = setTimeout(function go() {
      runDemo();
      cycleTimer = setTimeout(() => {
        if (!demoVisible || reduce) return;
        rest(2);
        cycleTimer = setTimeout(go, OUT + 120);
      }, DEMO_LEN + HOLD);
    }, delay);
  };
  // toque num ícone: mostra essa etapa no painel (com transição) e pausa o ciclo
  const SCENES = {
    visit: [0, 0, "Visita no site", "Cliente abriu sua página de serviços"],
    wa: [1, 0, "Mensagem no WhatsApp", "Quero um orçamento para sexta"],
    cal: [1, 1, "Agendamento", "Visita técnica sexta, 10h"],
    form: [1, 0, "Formulário do site", "Pedido de orçamento com fotos"],
    hub: [2, 1, "Conecta+ organizou", "Classificada e atribuída à equipe"],
    team: [2, 1, "Histórico do cliente", "3 atendimentos anteriores"],
    bell: [3, 2, "Aviso enviado", "Cliente avisado da conclusão"],
    done: [3, 2, "Atendimento concluído", "Registro salvo no painel"],
  };
  const showScene = (k) => {
    const sc = SCENES[k]; if (!sc) return;
    const [step, col, title, msg] = sc;
    stopAll(); clearTimeout(idleTimer); demoRan = true;
    demoSec.classList.add("is-running");
    setIcon(k); setStep(step); // resposta primária, na hora, junto dos botões
    [0, 1, 2].forEach((c) => { if (c === col) putTicket(c, T(title), T(msg)); else if (!isRest(c)) rest(c); });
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

  /* ---------- Fluxos de etapas ----------
     Sem toque: um pulso verde percorre o trilho e cada etapa acende ao ser atingida,
     em ciclo. Toque numa etapa: ela acende na hora (só uma ativa), o pulso vai até
     ela e o ciclo pausa 5 s e continua a partir dali. Roda só com o fluxo visível.
     Metrônomo compartilhado: fluxos com o mesmo ritmo (as pílulas de "Presença
     digital" e a automação, lado a lado) acendem a mesma etapa juntos. Todo fluxo
     começa na etapa 1 ao aparecer e volta à 1 quando sai da tela. */
  const beats = {}; // ritmo → { t0, on: Set }
  const flows = $$("[data-flow]").map((root) => {
    const items = $$(".flow__item", root), rail = root.dataset.flow === "rail";
    const dot = $(".flow__dot", root), base = $(".flow__base", root), svg = $(".flow__rail", root);
    const PERIOD = rail ? 1900 : 2300, TRAVEL = 650;
    let k = Math.max(0, items.findIndex((x) => x.classList.contains("is-lit"))), timer = 0, hold = 0, litT = 0, vis = false, held = false, pts = [];
    const B = beats[PERIOD] || (beats[PERIOD] = { t0: 0, on: new Set() }), self = {};
    const ctr = (el) => { const ic = $(".flow__ico", el) || el; return [el.offsetLeft + ic.offsetLeft + ic.offsetWidth / 2, el.offsetTop + ic.offsetTop + ic.offsetHeight / 2]; };
    const tr = (q) => `translate(${q[0]}px, ${q[1]}px)`;
    const measure = () => {
      if (!rail || !root.offsetWidth) return;
      pts = items.map(ctr);
      svg.setAttribute("viewBox", `0 0 ${root.offsetWidth} ${root.offsetHeight}`);
      base.setAttribute("d", pts.map((q, i) => (i ? `V${q[1]}H${q[0]}` : `M${q[0]} ${q[1]}`)).join(""));
      dot.getAnimations && dot.getAnimations().forEach((a) => a.cancel());
      dot.style.transform = tr(pts[k]);
    };
    const lit = (i) => items.forEach((el, j) => { const on = j === i; el.classList.toggle("is-lit", on); el.setAttribute("aria-pressed", String(on)); });
    const go = (to, user) => {
      if (to === k && !user) return; // mesma etapa: nada a fazer
      const from = k; k = to; clearTimeout(litT);
      if (!rail || !pts.length) return lit(to);
      if (user) lit(to); // toque: acende na hora
      dot.getAnimations && dot.getAnimations().forEach((a) => a.cancel());
      const a = pts[from], b = pts[to];
      dot.style.transform = tr(b);
      if (reduce || !dot.animate || from === to) { if (!user) lit(to); return; }
      if (to < from) { // volta ao início: o pulso reaparece na primeira etapa
        dot.animate([{ opacity: 0, transform: tr(b) + " scale(.4)" }, { opacity: 1, transform: tr(b) }], { duration: 380, easing: "ease-out" });
        if (!user) litT = setTimeout(() => lit(to), 200);
        return;
      }
      const c = [a[0], b[1]], l1 = Math.abs(c[1] - a[1]), L = l1 + Math.abs(b[0] - c[0]) || 1;
      dot.animate([{ transform: tr(a) }, { transform: tr(c), offset: l1 / L }, { transform: tr(b) }], { duration: TRAVEL, easing: "cubic-bezier(.45,0,.25,1)" });
      if (!user) litT = setTimeout(() => lit(to), TRAVEL * 0.9); // acende quando o pulso chega
    };
    // batida n do metrônomo do grupo = etapa n % total
    // a batida-alvo é fixada ao agendar (com folga de 40 ms): um timer que dispara
    // alguns ms antes da batida não gera uma segunda chamada para a mesma etapa
    const tick = () => {
      clearTimeout(timer); if (!vis || reduce || held) return;
      const now = performance.now(), nb = Math.floor((now - B.t0 + 40) / PERIOD) + 1;
      timer = setTimeout(() => { go(nb % items.length); tick(); }, Math.max(0, B.t0 + nb * PERIOD - now));
    };
    const reset = () => { clearTimeout(timer); clearTimeout(litT); k = 0; lit(0); if (rail && pts.length) { dot.getAnimations && dot.getAnimations().forEach((a) => a.cancel()); dot.style.transform = tr(pts[0]); } };
    items.forEach((el, i) => {
      el.addEventListener("click", () => {
        clearTimeout(timer); clearTimeout(hold); held = true; go(i, true);
        hold = setTimeout(() => { // retoma a partir da etapa tocada; o vizinho visível segue a mesma fase
          held = false; B.t0 = performance.now() - k * PERIOD;
          B.on.forEach((f) => f.tick());
        }, 5000);
      });
      if (el.tagName === "LI") el.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); el.click(); } });
    });
    new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting === vis) return;
      vis = e.isIntersecting;
      if (vis) {
        measure();
        if (!B.on.size) { B.t0 = performance.now(); reset(); } // primeiro do grupo: começa na etapa 1
        else { k = Math.floor((performance.now() - B.t0) / PERIOD) % items.length; lit(k); measure(); } // entra na fase do vizinho
        B.on.add(self); tick();
      } else { B.on.delete(self); clearTimeout(hold); held = false; reset(); }
    }), { threshold: 0.35 }).observe(root);
    self.tick = tick;
    self.measure = measure;
    return self;
  });

  /* ---------- Sequências em CSS começam do início ao aparecer ----------
     Loops com etapas escalonadas (chips, casos de uso, circuito, orb) ficavam
     pausados fora da tela e voltavam no meio do ciclo. Ao entrar na tela (com
     150 px de antecedência, ainda invisível), todas as animações CSS do bloco
     voltam a 0 ao mesmo tempo: a sequência recomeça na ordem e em fase. */
  if (document.getAnimations && !reduce) {
    const restart = (el) => el.getAnimations({ subtree: true }).forEach((a) => { if (a.animationName && a.effect && a.effect.getTiming().iterations === Infinity) a.currentTime = 0; });
    const seen = new WeakMap();
    const seqIO = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting && seen.get(e.target) === false) restart(e.target);
      seen.set(e.target, e.isIntersecting);
    }), { rootMargin: "150px 0px" });
    $$(".hero, .bcard, .what__card, .marquee, .use, .tenant__card, .demo__stage, .circuit, .cta").forEach((el) => seqIO.observe(el));
  }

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
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { initInd(); flows.forEach((f) => f.measure()); });

  /* Troca de idioma: refaz o que foi gerado a partir do texto (títulos palavra a
     palavra, marquee, links do WhatsApp, demo) sem recarregar a página */
  if (!msgEdited) msgIn.value = T(MSG0);
  if (window.I18N) window.I18N.onChange(() => {
    splitAll(); dupMarquee(); waLinks(); planTexts();
    menuBtn.setAttribute("aria-label", T(drawer.classList.contains("is-open") ? "Fechar menu" : "Abrir menu"));
    if (!msgEdited) msgIn.value = T(MSG0);
    stopAll(); clearTimeout(idleTimer); resetBoard(); setIcon(curIcon);
    if (demoVisible) cycle(700);
    requestAnimationFrame(() => { initInd(); flows.forEach((f) => f.measure()); });
  });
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
    initInd(); flows.forEach((f) => f.measure());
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
