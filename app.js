(() => {
  "use strict";

  // --- Sound Engine (Soft organic wooden tones + Licuri brand chime) ---
  let audioCtx = null;
  let soundOn = true;

  function playSfx(type = "click") {
    if (!soundOn) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === "suspended") audioCtx.resume();
      const t = audioCtx.currentTime;

      if (type === "chime") {
        [440, 554.37, 659.25].forEach((freq, i) => {
          const o = audioCtx.createOscillator();
          const g = audioCtx.createGain();
          o.type = "sine";
          o.frequency.setValueAtTime(freq, t + i * 0.085);
          g.gain.setValueAtTime(0.001, t + i * 0.085);
          g.gain.exponentialRampToValueAtTime(0.11, t + i * 0.085 + 0.02);
          g.gain.exponentialRampToValueAtTime(0.0008, t + i * 0.085 + 0.36);
          o.connect(g);
          g.connect(audioCtx.destination);
          o.start(t + i * 0.085);
          o.stop(t + i * 0.085 + 0.38);
        });
        return;
      }

      if (type === "win") {
        [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
          const o = audioCtx.createOscillator();
          const g = audioCtx.createGain();
          o.type = "triangle";
          o.frequency.setValueAtTime(freq, t + i * 0.065);
          g.gain.setValueAtTime(0.09, t + i * 0.065);
          g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.065 + 0.24);
          o.connect(g);
          g.connect(audioCtx.destination);
          o.start(t + i * 0.065);
          o.stop(t + i * 0.065 + 0.26);
        });
        return;
      }

      const o = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      if (type === "cart") {
        o.type = "triangle";
        o.frequency.setValueAtTime(240, t);
        o.frequency.exponentialRampToValueAtTime(520, t + 0.06);
        g.gain.setValueAtTime(0.13, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
      } else if (type === "good") {
        o.type = "sine";
        o.frequency.setValueAtTime(580, t);
        o.frequency.exponentialRampToValueAtTime(840, t + 0.07);
        g.gain.setValueAtTime(0.11, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
      } else if (type === "bad") {
        o.type = "sawtooth";
        o.frequency.setValueAtTime(210, t);
        o.frequency.exponentialRampToValueAtTime(135, t + 0.11);
        g.gain.setValueAtTime(0.07, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.13);
      } else if (type === "domino") {
        o.type = "triangle";
        o.frequency.setValueAtTime(660, t);
        o.frequency.exponentialRampToValueAtTime(210, t + 0.045);
        g.gain.setValueAtTime(0.18, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.06);
      } else {
        o.type = "sine";
        o.frequency.setValueAtTime(420, t);
        o.frequency.exponentialRampToValueAtTime(300, t + 0.04);
        g.gain.setValueAtTime(0.09, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
      }
      o.connect(g);
      g.connect(audioCtx.destination);
      o.start(t);
      o.stop(t + 0.16);
    } catch (_) {
      // Audio unavailable
    }
  }

  // --- Official Logo A inline SVG ---
  function logoASvg(onDark = false) {
    const leaf1 = onDark ? "#6ED1A3" : "#2E6E52";
    const leaf2 = onDark ? "#91E3BC" : "#3E8A68";
    const stem = onDark ? "#FBF4E4" : "#2E231D";
    const ring = onDark ? "#235840" : "#FBF4E4";
    return `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
      <path d="M60 52 C53 31, 32 19, 14 25 C25 38, 41 47, 56 54 Z" fill="${leaf1}"/>
      <path d="M60 52 C67 31, 88 19, 106 25 C95 38, 79 47, 64 54 Z" fill="${leaf2}"/>
      <path d="M60 50 C57 34, 58 21, 60 13 C62 21, 63 34, 60 50 Z" fill="${leaf1}"/>
      <rect x="56.5" y="48" width="7" height="10" rx="3.5" fill="${stem}"/>
      <circle cx="42" cy="71" r="16.5" fill="#D98C2B"/>
      <circle cx="78" cy="71" r="16.5" fill="#EBB138"/>
      <circle cx="60" cy="92" r="17.5" fill="#BE6F1D" stroke="${ring}" stroke-width="3"/>
      <path d="M34 64 A11 11 0 0 1 45 59" stroke="#FFF0BF" stroke-width="3" stroke-linecap="round" fill="none" opacity="0.7"/>
      <path d="M70 64 A11 11 0 0 1 81 59" stroke="#FFF0BF" stroke-width="3" stroke-linecap="round" fill="none" opacity="0.75"/>
      <path d="M51 85 A11 11 0 0 1 63 80" stroke="#FFF0BF" stroke-width="3" stroke-linecap="round" fill="none" opacity="0.65"/>
    </svg>`;
  }

  // --- Tactile Domino Tile SVG (real pips!) ---
  const PIP_COORDS = {
    0: [],
    1: [[50, 50]],
    2: [[28, 28], [72, 72]],
    3: [[28, 28], [50, 50], [72, 72]],
    4: [[28, 28], [72, 28], [28, 72], [72, 72]],
    5: [[28, 28], [72, 28], [50, 50], [28, 72], [72, 72]],
    6: [[28, 24], [72, 24], [28, 50], [72, 50], [28, 76], [72, 76]]
  };

  function dominoTileSvg(a, b, highlightRight = false, compact = false) {
    const w = compact ? 64 : 82;
    const h = compact ? 34 : 44;
    const pipR = compact ? 3.2 : 3.7;

    function halfPips(val, offsetX, color) {
      const coords = PIP_COORDS[val] || [];
      return coords
        .map(([px, py]) => {
          const cx = offsetX + (px / 100) * (w / 2 - 4) + 2;
          const cy = (py / 100) * (h - 6) + 3;
          return `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${pipR}" fill="${color}"/>`;
        })
        .join("");
    }

    return `<svg viewBox="0 0 ${w} ${h + 4}" width="${w}" height="${h + 4}" xmlns="http://www.w3.org/2000/svg" style="display:block;">
      <rect x="0" y="4" width="${w}" height="${h}" rx="10" fill="#143626" opacity="0.65"/>
      <rect x="0" y="0" width="${w}" height="${h}" rx="10" fill="#FBF4E4" stroke="${highlightRight ? "#EBB138" : "#EFE3C6"}" stroke-width="${highlightRight ? "2.5" : "1"}"/>
      <line x1="${w / 2}" y1="6" x2="${w / 2}" y2="${h - 6}" stroke="#DECFAE" stroke-width="2" stroke-linecap="round"/>
      <circle cx="${w / 2}" cy="${h / 2}" r="2.2" fill="#EBB138"/>
      ${halfPips(a, 0, "#2E231D")}
      ${halfPips(b, w / 2, highlightRight ? "#D98C2B" : "#B96B1E")}
    </svg>`;
  }

  // --- Cartridge Sticker Mini Art ---
  const CART_ART = {
    embarque: `<svg viewBox="0 0 90 50" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
      <rect x="8" y="10" width="74" height="28" rx="10" fill="#D98C2B"/>
      <path d="M18 14 H64" stroke="#FFF0BF" stroke-width="2.5" stroke-linecap="round" opacity="0.7"/>
      <rect x="16" y="18" width="16" height="11" rx="3.5" fill="#FBF4E4"/>
      <rect x="36" y="18" width="16" height="11" rx="3.5" fill="#FBF4E4"/>
      <rect x="56" y="18" width="18" height="11" rx="3.5" fill="#FBF4E4"/>
      <circle cx="24" cy="39" r="6" fill="#2E231D" stroke="#FBF4E4" stroke-width="2"/>
      <circle cx="66" cy="39" r="6" fill="#2E231D" stroke="#FBF4E4" stroke-width="2"/>
    </svg>`,
    domino: `<svg viewBox="0 0 90 50" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
      <rect x="13" y="9" width="64" height="32" rx="9" fill="#2E6E52"/>
      <rect x="17" y="12" width="56" height="26" rx="7" fill="#FBF4E4"/>
      <line x1="45" y1="15" x2="45" y2="35" stroke="#DFCFAF" stroke-width="2" stroke-linecap="round"/>
      <circle cx="31" cy="25" r="3.2" fill="#2E231D"/>
      <circle cx="55" cy="19" r="2.8" fill="#D98C2B"/>
      <circle cx="63" cy="31" r="2.8" fill="#D98C2B"/>
    </svg>`,
    elect: `<svg viewBox="0 0 90 50" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
      <path d="M12 18 C12 11, 24 9, 42 12 L46 25 L16 27 Z" fill="#2E6E52"/>
      <path d="M46 11 L78 14 L74 28 L46 25 Z" fill="#EBB138"/>
      <path d="M16 30 L48 28 L44 41 L18 41 Z" fill="#D98C2B"/>
      <path d="M51 29 L75 30 L71 42 L48 41 Z" fill="#3E8A68"/>
      <circle cx="46" cy="26" r="5" fill="#BE6F1D" stroke="#FBF4E4" stroke-width="2"/>
    </svg>`,
    licuri: logoASvg(true)
  };

  // --- Localized Copy (Zero Slogan) ---
  const I18N = {
    pt: {
      navPrivacy: "Privacidade",
      navSupport: "Suporte",
      soundOn: "Som",
      soundOff: "Mudo",
      footerOrigin: "Licuri Games · Salvador, Bahia",
      footerPrivacy: "Política de Privacidade",
      footerSupport: "Suporte",
      shelfTitle: "Cartuchos na prateleira",
      shelfKeys: "← → no teclado",
      inConsole: "No console",
      storesSoon: "App Store · Google Play",
      replay: "Jogar de novo",
      newRound: "Nova rodada",
      restart: "Reiniciar",
      carts: {
        embarque: {
          num: "01",
          shortLabel: "EMBARQUE",
          title: "Embarque",
          meta: "Quebra-cabeça · iOS e Android · Em produção",
          desc: "Desengarrafe o pátio e embarque cada passageiro no ônibus da sua cor. Fases determinísticas, limpas e sem sorte falsa.",
          cta: "Falar sobre o Embarque",
          ctaHref: "mailto:contato@licurigames.com?subject=Embarque%20-%20Licuri%20Games",
          hint: "Aperte [A] Âmbar ou [B] Verde — ou clique direto nos ônibus",
          btnA: "Âmbar",
          btnB: "Verde",
          hudTitle: "EMBARQUE · DEMO",
          hudDone: "CONCLUÍDO ★",
          hudQueue: "FILA",
          lineAmber: "[A] Âmbar",
          lineGreen: "[B] Verde",
          nextLabel: "Próximo →",
          allBoarded: "Todos embarcados! ★"
        },
        domino: {
          num: "02",
          shortLabel: "DOMINÓ",
          title: "Dominó Baiano",
          meta: "Mesa 2×2 Online · iOS e Android · Em produção",
          desc: "O dominó de dupla da Bahia com partidas rápidas, servidor autoritativo contra trapaça e o estalo da pedra batendo na mesa.",
          cta: "Falar sobre o Dominó",
          ctaHref: "mailto:contato@licurigames.com?subject=Domin%C3%B3%20Baiano%20-%20Licuri%20Games",
          hint: "Clique na pedra que casa com a ponta aberta — ou aperte [A]",
          btnA: "Bater",
          btnB: "Nova",
          hudTitle: "DOMINÓ BAIANO · 2×2",
          hudEnd: "PONTA",
          msgStart: "Bata uma pedra com ponta",
          msgGood: "Boa! Agora encaixe ponta",
          msgWrong: "Não casa com",
          msgWon: "Bateu! Mesa fechada ★"
        },
        elect: {
          num: "03",
          shortLabel: "ELECT",
          title: "elect",
          meta: "Estratégia · Atlas · Protótipo",
          desc: "Simulador estratégico de campanha eleitoral com direção de arte de atlas impresso. Aloque recurso, monte alianças e vire regiões inteiras no mapa.",
          cta: "Falar sobre o elect",
          ctaHref: "mailto:contato@licurigames.com?subject=elect%20-%20Licuri%20Games",
          hint: "Clique nas regiões do mapa para passar de 50% em 3 comícios",
          btnA: "Comício",
          btnB: "Reset",
          hudTitle: "ELECT · ATLAS",
          hudWon: "ELEITO ★",
          hudTurns: "COMÍCIOS",
          votesLabel: "Votos",
          goalLabel: "meta: 51%",
          wonSuffix: "conquistado",
          flipPrefix: "Virar"
        },
        licuri: {
          num: "00",
          shortLabel: "ESTÚDIO",
          title: "Licuri Games",
          meta: "Salvador, Bahia · Produtora Independente",
          desc: "Licuri é o coquinho dourado do sertão da Bahia. Desenvolvemos jogos mobile independentes focados em regras claras, sensação tátil e engenharia limpa.",
          cta: "Entrar em contato",
          ctaHref: "mailto:contato@licurigames.com",
          hint: "Aperte [A] para ouvir o acorde da Licuri",
          btnA: "Som",
          btnB: "Próx.",
          studioSub: "Salvador, Bahia · Desde 2026",
          studioHint: "Aperte [A] para tocar o acorde"
        }
      }
    },
    en: {
      navPrivacy: "Privacy",
      navSupport: "Support",
      soundOn: "Sound",
      soundOff: "Muted",
      footerOrigin: "Licuri Games · Salvador, Brazil",
      footerPrivacy: "Privacy Policy",
      footerSupport: "Support",
      shelfTitle: "Cartridges on the shelf",
      shelfKeys: "← → on keyboard",
      inConsole: "Inserted",
      storesSoon: "App Store · Google Play",
      replay: "Play again",
      newRound: "New hand",
      restart: "Restart",
      carts: {
        embarque: {
          num: "01",
          shortLabel: "EMBARQUE",
          title: "Embarque",
          meta: "Deterministic Puzzle · iOS & Android · In development",
          desc: "Untangle the depot and match every passenger to the right colored bus. Crisp, deterministic puzzles built without fake RNG.",
          cta: "Ask about Embarque",
          ctaHref: "mailto:contato@licurigames.com?subject=Embarque%20-%20Licuri%20Games",
          hint: "Press [A] Amber or [B] Green — or click the buses directly",
          btnA: "Amber",
          btnB: "Green",
          hudTitle: "EMBARQUE · DEMO",
          hudDone: "CLEARED ★",
          hudQueue: "QUEUE",
          lineAmber: "[A] Amber",
          lineGreen: "[B] Green",
          nextLabel: "Next →",
          allBoarded: "Everyone boarded! ★"
        },
        domino: {
          num: "02",
          shortLabel: "DOMINO",
          title: "Dominó Baiano",
          meta: "2×2 Online Tabletop · iOS & Android · In development",
          desc: "Bahia's classic 2-on-2 dominoes brought online with an authoritative server, snappy rounds, and real tabletop weight.",
          cta: "Ask about Dominó Baiano",
          ctaHref: "mailto:contato@licurigames.com?subject=Domino%20Baiano%20-%20Licuri%20Games",
          hint: "Click a tile that matches the open end — or press [A]",
          btnA: "Play",
          btnB: "New",
          hudTitle: "DOMINÓ BAIANO · 2×2",
          hudEnd: "OPEN",
          msgStart: "Match a tile with",
          msgGood: "Nice! Now match",
          msgWrong: "Doesn't match",
          msgWon: "Domino! Table cleared ★"
        },
        elect: {
          num: "03",
          shortLabel: "ELECT",
          title: "elect",
          meta: "Campaign Strategy · Atlas · Prototype",
          desc: "A political campaign strategy simulator with printed Atlas art direction. Allocate resources, build alliances, and flip entire regions.",
          cta: "Ask about elect",
          ctaHref: "mailto:contato@licurigames.com?subject=elect%20-%20Licuri%20Games",
          hint: "Click regions on the map to cross 50% within 3 rallies",
          btnA: "Rally",
          btnB: "Reset",
          hudTitle: "ELECT · ATLAS",
          hudWon: "ELECTED ★",
          hudTurns: "RALLIES",
          votesLabel: "Votes",
          goalLabel: "goal: 51%",
          wonSuffix: "secured",
          flipPrefix: "Flip"
        },
        licuri: {
          num: "00",
          shortLabel: "STUDIO",
          title: "Licuri Games",
          meta: "Salvador, Brazil · Independent Studio",
          desc: "Named after Bahia's native golden palm nut. We build independent mobile games focused on crisp mechanics, tactile feel, and clean engineering.",
          cta: "Get in touch",
          ctaHref: "mailto:contato@licurigames.com",
          hint: "Press [A] to hear the Licuri chime",
          btnA: "Chime",
          btnB: "Next",
          studioSub: "Salvador, Brazil · Est. 2026",
          studioHint: "Press [A] to play the studio chime"
        }
      }
    }
  };

  const CART_STYLE = {
    embarque: { plastic: "#D98C2B", dark: "#A86216", labelBg: "#FBF4E4", labelFg: "#2E231D" },
    domino:   { plastic: "#357D5D", dark: "#1E4D38", labelBg: "#FBF4E4", labelFg: "#2E231D" },
    elect:    { plastic: "#BE6F1D", dark: "#864A0E", labelBg: "#FBF4E4", labelFg: "#2E231D" },
    licuri:   { plastic: "#EBB138", dark: "#B47A14", labelBg: "#2E231D", labelFg: "#FBF4E4" }
  };

  const CART_ORDER = ["embarque", "domino", "elect", "licuri"];

  function freshEmbarque() {
    const queue = ["amber", "green", "amber", "green", "amber"];
    for (let i = queue.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [queue[i], queue[j]] = [queue[j], queue[i]];
    }
    return { queue, boardedAmber: 0, boardedGreen: 0, shake: false, won: false };
  }

  function freshDomino() {
    return {
      chain: [[6, 4]],
      hand: [[4, 2], [5, 1], [2, 6], [6, 3]],
      status: "start",
      wrongIdx: -1,
      won: false
    };
  }

  function freshElect() {
    return {
      turns: 3,
      regions: [
        { id: 0, name: "Litoral",   votes: 18, won: true },
        { id: 1, name: "Sertão",    votes: 22, won: false },
        { id: 2, name: "Recôncavo", votes: 20, won: false },
        { id: 3, name: "Chapada",   votes: 16, won: false }
      ]
    };
  }

  function detectInitialLang() {
    const params = new URLSearchParams(window.location.search);
    const q = params.get("lang");
    if (q === "en" || q === "pt") return q;
    const saved = localStorage.getItem("licuri_lang");
    if (saved === "en" || saved === "pt") return saved;
    return navigator.language && navigator.language.toLowerCase().startsWith("en") ? "en" : "pt";
  }

  const state = {
    lang: detectInitialLang(),
    cart: "embarque",
    seating: false,
    chimePulse: false,
    embarque: freshEmbarque(),
    domino: freshDomino(),
    elect: freshElect()
  };

  // --- Mini-game actions ---
  function playEmbarque(color) {
    const g = state.embarque;
    if (g.won) {
      state.embarque = freshEmbarque();
      playSfx("cart");
      render();
      return;
    }
    if (g.queue[0] === color) {
      g.queue.shift();
      if (color === "amber") g.boardedAmber++;
      else g.boardedGreen++;
      if (g.queue.length === 0) {
        g.won = true;
        playSfx("win");
      } else {
        playSfx("good");
      }
    } else {
      g.shake = true;
      playSfx("bad");
      setTimeout(() => {
        g.shake = false;
        render();
      }, 240);
    }
    render();
  }

  function playDomino(idx) {
    const g = state.domino;
    if (g.won) {
      state.domino = freshDomino();
      playSfx("cart");
      render();
      return;
    }
    const openEnd = g.chain[g.chain.length - 1][1];
    const tile = g.hand[idx];
    if (!tile) return;

    if (tile[0] === openEnd || tile[1] === openEnd) {
      const oriented = tile[0] === openEnd ? [tile[0], tile[1]] : [tile[1], tile[0]];
      g.chain.push(oriented);
      g.hand.splice(idx, 1);
      g.wrongIdx = -1;
      const newEnd = oriented[1];
      const hasMatch = g.hand.some(t => t[0] === newEnd || t[1] === newEnd);
      if (!hasMatch || g.chain.length >= 4) {
        g.won = true;
        g.status = "won";
        playSfx("win");
      } else {
        g.status = "good";
        playSfx("domino");
      }
    } else {
      g.wrongIdx = idx;
      g.status = "wrong";
      playSfx("bad");
    }
    render();
  }

  function playElect(id) {
    const g = state.elect;
    const total = g.regions.filter(r => r.won).reduce((acc, r) => acc + r.votes, 0);
    if (g.turns === 0 || total > 50) {
      state.elect = freshElect();
      playSfx("cart");
      render();
      return;
    }
    const reg = g.regions.find(r => r.id === id);
    if (!reg || reg.won) return;
    reg.won = true;
    g.turns--;
    const nextTotal = g.regions.filter(r => r.won).reduce((acc, r) => acc + r.votes, 0);
    playSfx(nextTotal > 50 ? "win" : "good");
    render();
  }

  function triggerButtonA() {
    flashControl("hw-a");
    if (state.cart === "embarque") {
      playEmbarque("amber");
    } else if (state.cart === "domino") {
      const openEnd = state.domino.chain[state.domino.chain.length - 1][1];
      const idx = state.domino.hand.findIndex(t => t[0] === openEnd || t[1] === openEnd);
      playDomino(idx >= 0 ? idx : 0);
    } else if (state.cart === "elect") {
      const nextReg = state.elect.regions.find(r => !r.won);
      playElect(nextReg ? nextReg.id : 0);
    } else {
      state.chimePulse = true;
      playSfx("chime");
      render();
      setTimeout(() => {
        state.chimePulse = false;
        render();
      }, 420);
    }
  }

  function triggerButtonB() {
    flashControl("hw-b");
    if (state.cart === "embarque") {
      playEmbarque("green");
    } else if (state.cart === "domino") {
      state.domino = freshDomino();
      playSfx("cart");
      render();
    } else if (state.cart === "elect") {
      state.elect = freshElect();
      playSfx("cart");
      render();
    } else {
      stepCart(1);
    }
  }

  function flashControl(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.add("pressed");
    setTimeout(() => el.classList.remove("pressed"), 140);
  }

  function switchCart(id) {
    if (state.cart === id) return;
    state.cart = id;
    state.seating = true;
    playSfx("cart");
    render();
    setTimeout(() => {
      state.seating = false;
    }, 300);
  }

  function stepCart(delta) {
    flashControl(delta > 0 ? "hw-next" : "hw-prev");
    const i = CART_ORDER.indexOf(state.cart);
    switchCart(CART_ORDER[(i + delta + CART_ORDER.length) % CART_ORDER.length]);
  }

  // --- Screen Renderer ---
  function renderScreen(t) {
    const c = t.carts[state.cart];

    if (state.cart === "embarque") {
      const g = state.embarque;
      return `
        <div class="screen-content mini-wrap" style="background:#FBF4E4; color:#2E231D;">
          <div class="mini-hud">
            <span style="color:#B96B1E;">${c.hudTitle}</span>
            <span style="color:#2E6E52;">${g.won ? c.hudDone : `${c.hudQueue}: ${g.queue.length}`}</span>
          </div>

          <div class="bus-row ${g.shake ? "shake" : ""}">
            <button type="button" data-bus="amber" class="bus-card" style="background:#F3E6CA;">
              <svg viewBox="0 0 130 68" width="100%" style="max-width:128px; display:block;">
                <rect x="6" y="10" width="118" height="44" rx="16" fill="#B96B1E"/>
                <rect x="6" y="6" width="118" height="42" rx="16" fill="#D98C2B"/>
                <path d="M24 12 H96" stroke="#FFF0BF" stroke-width="3.5" stroke-linecap="round" opacity="0.72"/>
                <rect x="18" y="18" width="24" height="17" rx="5" fill="#FBF4E4"/>
                <rect x="48" y="18" width="24" height="17" rx="5" fill="#FBF4E4"/>
                <rect x="78" y="18" width="32" height="17" rx="6" fill="#FBF4E4"/>
                ${g.boardedAmber >= 1 ? `<circle cx="30" cy="27" r="5.5" fill="#EBB138"/>` : ""}
                ${g.boardedAmber >= 2 ? `<circle cx="60" cy="27" r="5.5" fill="#EBB138"/>` : ""}
                ${g.boardedAmber >= 3 ? `<circle cx="92" cy="27" r="5.5" fill="#EBB138"/>` : ""}
                <circle cx="32" cy="50" r="9" fill="#2E231D" stroke="#FBF4E4" stroke-width="2.5"/>
                <circle cx="96" cy="50" r="9" fill="#2E231D" stroke="#FBF4E4" stroke-width="2.5"/>
              </svg>
              <span class="bus-caption" style="color:#9E5917;">${c.lineAmber}</span>
            </button>

            <button type="button" data-bus="green" class="bus-card" style="background:#E6F0E8;">
              <svg viewBox="0 0 130 68" width="100%" style="max-width:128px; display:block;">
                <rect x="6" y="10" width="118" height="44" rx="16" fill="#1E4D38"/>
                <rect x="6" y="6" width="118" height="42" rx="16" fill="#2E6E52"/>
                <path d="M24 12 H96" stroke="#A8E8C8" stroke-width="3.5" stroke-linecap="round" opacity="0.6"/>
                <rect x="18" y="18" width="24" height="17" rx="5" fill="#FBF4E4"/>
                <rect x="48" y="18" width="24" height="17" rx="5" fill="#FBF4E4"/>
                <rect x="78" y="18" width="32" height="17" rx="6" fill="#FBF4E4"/>
                ${g.boardedGreen >= 1 ? `<circle cx="30" cy="27" r="5.5" fill="#3E8A68"/>` : ""}
                ${g.boardedGreen >= 2 ? `<circle cx="60" cy="27" r="5.5" fill="#3E8A68"/>` : ""}
                ${g.boardedGreen >= 3 ? `<circle cx="92" cy="27" r="5.5" fill="#3E8A68"/>` : ""}
                <circle cx="32" cy="50" r="9" fill="#2E231D" stroke="#FBF4E4" stroke-width="2.5"/>
                <circle cx="96" cy="50" r="9" fill="#2E231D" stroke="#FBF4E4" stroke-width="2.5"/>
              </svg>
              <span class="bus-caption" style="color:#2E6E52;">${c.lineGreen}</span>
            </button>
          </div>

          <div class="queue-bar">
            ${g.won ? `
              <span style="font-family:var(--font-display); font-weight:700; font-size:12px; color:#2E6E52;">${c.allBoarded}</span>
              <button type="button" id="mini-replay" class="mini-replay" style="color:#2E231D;">${t.replay}</button>
            ` : `
              <span style="font-family:var(--font-display); font-weight:600; font-size:11px; color:#5C4E45;">${c.nextLabel}</span>
              <div class="queue-dots">
                ${g.queue.map((col, idx) => `
                  <span class="queue-dot ${idx === 0 ? "front" : ""}" style="background:${col === "amber" ? "#D98C2B" : "#2E6E52"};"></span>
                `).join("")}
              </div>
            `}
          </div>
        </div>
      `;
    }

    if (state.cart === "domino") {
      const g = state.domino;
      const openEnd = g.chain[g.chain.length - 1][1];
      let msg = `${c.msgStart} ${openEnd}`;
      if (g.status === "good") msg = `${c.msgGood} ${openEnd}`;
      else if (g.status === "wrong") msg = `${c.msgWrong} ${openEnd}`;
      else if (g.status === "won") msg = c.msgWon;

      return `
        <div class="screen-content mini-wrap" style="background:#235840; color:#FBF4E4;">
          <div class="mini-hud">
            <span style="color:#FFF0BF;">${c.hudTitle}</span>
            <span style="opacity:0.9;">${c.hudEnd}: ${openEnd}</span>
          </div>

          <div class="domino-table">
            ${g.chain.slice(-3).map((tile, i, arr) => dominoTileSvg(tile[0], tile[1], i === arr.length - 1, false)).join("")}
          </div>

          <div style="display:flex; flex-direction:column; gap:7px;">
            <div style="display:flex; align-items:center; justify-content:space-between; font-family:var(--font-display); font-weight:600; font-size:11px; color:#CBE8D8;">
              <span>${msg}</span>
              ${g.won ? `<button type="button" id="mini-replay" class="mini-replay" style="color:#EBB138;">${t.newRound}</button>` : ""}
            </div>
            <div class="domino-hand">
              ${g.hand.map((tile, idx) => `
                <button type="button" data-dom="${idx}" class="domino-hand-btn ${g.wrongIdx === idx ? "wrong" : ""}" aria-label="Pedra ${tile[0]} e ${tile[1]}">
                  ${dominoTileSvg(tile[0], tile[1], false, true)}
                </button>
              `).join("")}
            </div>
          </div>
        </div>
      `;
    }

    if (state.cart === "elect") {
      const g = state.elect;
      const pct = g.regions.filter(r => r.won).reduce((acc, r) => acc + r.votes, 0);
      const won = pct > 50;
      return `
        <div class="screen-content mini-wrap" style="background:#FBF4E4; color:#2E231D;">
          <div class="mini-hud">
            <span style="color:#BE6F1D;">${c.hudTitle}</span>
            <span style="color:#2E6E52;">${won ? c.hudWon : `${c.hudTurns}: ${g.turns}`}</span>
          </div>

          <div class="elect-grid">
            ${g.regions.map(r => `
              <button type="button" data-reg="${r.id}" class="elect-region ${r.won ? "won" : ""}" style="background:${r.won ? "#2E6E52" : "#EFE3C6"}; color:${r.won ? "#FBF4E4" : "#2E231D"};">
                <div style="font-family:var(--font-display); font-weight:700; font-size:12px; line-height:1.2;">${r.name}</div>
                <div style="font-family:var(--font-display); font-weight:500; font-size:10px; opacity:0.84; margin-top:2px;">
                  ${r.won ? `+${r.votes}% ${c.wonSuffix}` : `${c.flipPrefix} +${r.votes}%`}
                </div>
              </button>
            `).join("")}
          </div>

          <div style="display:flex; flex-direction:column; gap:5px;">
            <div class="elect-bar-track">
              <div class="elect-bar-fill" style="width:${Math.min(100, pct)}%; background:${won ? "#2E6E52" : "#D98C2B"};"></div>
            </div>
            <div style="display:flex; align-items:center; justify-content:space-between; font-family:var(--font-display); font-weight:700; font-size:11px;">
              <span>${c.votesLabel}: ${pct}% <span style="font-weight:500; color:#7C6D63;">(${c.goalLabel})</span></span>
              ${(won || g.turns === 0) ? `<button type="button" id="mini-replay" class="mini-replay" style="color:#2E6E52;">${t.restart}</button>` : ""}
            </div>
          </div>
        </div>
      `;
    }

    return `
      <div class="screen-content studio-screen" style="background:#FBF4E4; color:#2E231D;">
        <div class="studio-mark ${state.chimePulse ? "pulse" : ""}">${logoASvg(false)}</div>
        <div style="font-family:var(--font-display); font-weight:700; font-size:20px; line-height:1.1;">LICURI GAMES</div>
        <div style="font-family:var(--font-display); font-weight:600; font-size:12px; color:#2E6E52;">${c.studioSub}</div>
        <div style="font-size:11px; color:#7C6D63; margin-top:4px;">${c.studioHint}</div>
      </div>
    `;
  }

  // --- Main Render ---
  function render() {
    const t = I18N[state.lang];
    const cur = t.carts[state.cart];
    const curStyle = CART_STYLE[state.cart];

    document.documentElement.lang = state.lang === "en" ? "en" : "pt-BR";

    // Update static i18n nodes
    document.querySelectorAll("[data-i18n]").forEach(el => {
      const key = el.dataset.i18n;
      if (t[key]) el.textContent = t[key];
    });

    // Update sound button
    const soundBtn = document.getElementById("sound-toggle");
    const soundLabel = document.getElementById("sound-label");
    if (soundBtn && soundLabel) {
      soundBtn.classList.toggle("muted", !soundOn);
      soundBtn.setAttribute("aria-pressed", String(soundOn));
      soundLabel.textContent = soundOn ? t.soundOn : t.soundOff;
    }

    // Update language toggle
    document.querySelectorAll(".lang-toggle button").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.lang === state.lang);
    });

    // Update internal links with current lang if EN
    document.querySelectorAll('a[href^="./privacidade.html"], a[href^="./suporte.html"]').forEach(a => {
      const base = a.getAttribute("href").split("?")[0];
      a.setAttribute("href", state.lang === "en" ? `${base}?lang=en` : base);
    });

    const mainEl = document.getElementById("app-main");
    mainEl.innerHTML = `
      <section class="console-column" aria-label="Licuri Pocket">
        <div class="console-rig">
          <div class="seated-cart-wrap">
            <div class="seated-cart ${state.seating ? "seating" : ""}" style="background:${curStyle.plastic};">
              <span class="seated-cart-code">${cur.num}</span>
              <span class="seated-cart-label">${cur.shortLabel}</span>
              <span class="seated-cart-grip" aria-hidden="true"></span>
            </div>
          </div>

          <div class="console-chassis">
            <div class="console-topbar">
              <div class="console-led-group">
                <span class="console-led" aria-hidden="true"></span>
                <span class="console-model">Licuri Pocket</span>
              </div>
              <span class="console-counter">${cur.num} / 03</span>
            </div>

            <div class="console-bezel">
              <div class="console-screen">
                ${renderScreen(t)}
              </div>
            </div>

            <div class="console-controls">
              <div class="dpad-well">
                <button type="button" id="hw-prev" class="dpad-key" aria-label="Cartucho anterior">‹</button>
                <button type="button" id="hw-next" class="dpad-key" aria-label="Próximo cartucho">›</button>
              </div>

              <div class="speaker-grille" aria-hidden="true">
                <span></span><span></span><span></span>
                <span></span><span></span><span></span>
              </div>

              <div class="action-pair">
                <div class="action-slot">
                  <button type="button" id="hw-b" class="nut-btn nut-btn-amber" aria-label="Botão B: ${cur.btnB}">B</button>
                  <span class="action-caption">${cur.btnB}</span>
                </div>
                <div class="action-slot raised">
                  <button type="button" id="hw-a" class="nut-btn nut-btn-gold" aria-label="Botão A: ${cur.btnA}">A</button>
                  <span class="action-caption">${cur.btnA}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        <p class="controls-hint">${cur.hint}</p>
      </section>

      <section class="editorial-column">
        <div>
          <div class="game-meta">${cur.meta}</div>
          <h1 class="game-title">${cur.title}</h1>
          <p class="game-desc">${cur.desc}</p>
          <div class="game-actions">
            <a class="primary-cta" href="${cur.ctaHref}">
              <span>${cur.cta}</span>
              <span aria-hidden="true">→</span>
            </a>
            <span class="store-note">${state.cart === "licuri" ? "contato@licurigames.com" : t.storesSoon}</span>
          </div>
        </div>

        <div class="shelf-section">
          <div class="shelf-header">
            <span>${t.shelfTitle}</span>
            <span>${t.shelfKeys}</span>
          </div>
          <div class="shelf-grid">
            ${CART_ORDER.map(id => {
              const c = t.carts[id];
              const s = CART_STYLE[id];
              const inserted = state.cart === id;
              return `
                <button
                  type="button"
                  data-cart="${id}"
                  class="cart-item ${inserted ? "inserted" : ""}"
                  style="background:${s.plastic}; box-shadow: inset 0 2px 0 rgba(255,240,191,0.36), 0 6px 0 ${s.dark}, 0 10px 16px rgba(46,35,29,0.14);"
                  aria-pressed="${inserted}"
                >
                  <div class="cart-top">
                    <span class="cart-num">${c.num}</span>
                    <div class="cart-ridges" aria-hidden="true"><span></span><span></span></div>
                  </div>
                  <div class="cart-sticker" style="background:${s.labelBg};">
                    <div class="cart-art">${CART_ART[id]}</div>
                    <span class="cart-label" style="color:${s.labelFg};">${c.shortLabel}</span>
                  </div>
                  ${inserted ? `<div class="cart-status">${t.inConsole}</div>` : ""}
                </button>
              `;
            }).join("")}
          </div>
        </div>
      </section>
    `;

    wireMainEvents();
  }

  function wireMainEvents() {
    document.querySelectorAll("[data-cart]").forEach(btn => {
      btn.addEventListener("click", () => switchCart(btn.dataset.cart));
    });

    const prev = document.getElementById("hw-prev");
    const next = document.getElementById("hw-next");
    const btnA = document.getElementById("hw-a");
    const btnB = document.getElementById("hw-b");

    if (prev) prev.addEventListener("click", () => stepCart(-1));
    if (next) next.addEventListener("click", () => stepCart(1));
    if (btnA) btnA.addEventListener("click", triggerButtonA);
    if (btnB) btnB.addEventListener("click", triggerButtonB);

    document.querySelectorAll("[data-bus]").forEach(btn => {
      btn.addEventListener("click", () => playEmbarque(btn.dataset.bus));
    });
    document.querySelectorAll("[data-dom]").forEach(btn => {
      btn.addEventListener("click", () => playDomino(Number(btn.dataset.dom)));
    });
    document.querySelectorAll("[data-reg]").forEach(btn => {
      btn.addEventListener("click", () => playElect(Number(btn.dataset.reg)));
    });

    const replay = document.getElementById("mini-replay");
    if (replay) {
      replay.addEventListener("click", () => {
        if (state.cart === "embarque") state.embarque = freshEmbarque();
        else if (state.cart === "domino") state.domino = freshDomino();
        else if (state.cart === "elect") state.elect = freshElect();
        playSfx("cart");
        render();
      });
    }
  }

  // Global header controls
  const soundToggle = document.getElementById("sound-toggle");
  if (soundToggle) {
    soundToggle.addEventListener("click", () => {
      soundOn = !soundOn;
      if (soundOn) playSfx("chime");
      render();
    });
  }

  document.querySelectorAll(".lang-toggle button").forEach(btn => {
    btn.addEventListener("click", () => {
      const nextLang = btn.dataset.lang;
      if (state.lang === nextLang) return;
      state.lang = nextLang;
      localStorage.setItem("licuri_lang", nextLang);
      playSfx("click");
      render();
    });
  });

  window.addEventListener("keydown", (e) => {
    if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;
    if (e.key === "ArrowRight") stepCart(1);
    else if (e.key === "ArrowLeft") stepCart(-1);
    else if (e.key === "a" || e.key === "A") triggerButtonA();
    else if (e.key === "b" || e.key === "B") triggerButtonB();
  });

  render();
})();
