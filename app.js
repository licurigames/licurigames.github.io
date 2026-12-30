(() => {
  "use strict";

  // --- Sound Engine (Soft organic wooden tones + transition whoosh/chime) ---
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

      if (type === "transition") {
        [330, 493.88].forEach((freq, i) => {
          const o = audioCtx.createOscillator();
          const g = audioCtx.createGain();
          o.type = "sine";
          o.frequency.setValueAtTime(freq, t + i * 0.055);
          o.frequency.exponentialRampToValueAtTime(freq * 1.18, t + i * 0.055 + 0.14);
          g.gain.setValueAtTime(0.001, t + i * 0.055);
          g.gain.exponentialRampToValueAtTime(0.085, t + i * 0.055 + 0.02);
          g.gain.exponentialRampToValueAtTime(0.0008, t + i * 0.055 + 0.18);
          o.connect(g);
          g.connect(audioCtx.destination);
          o.start(t + i * 0.055);
          o.stop(t + i * 0.055 + 0.2);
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

  // --- Transition Curtain Emblems ---
  const EMBLEMS = {
    home: logoASvg(true),
    sobre: logoASvg(true),
    gatejam: `<svg viewBox="0 0 120 120" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
      <rect x="14" y="16" width="92" height="38" rx="14" fill="#1B242F" stroke="#FFFDF5" stroke-width="3.5"/>
      <circle cx="34" cy="34" r="8.5" fill="#E5483F"/>
      <circle cx="34" cy="24" r="5.5" fill="#F78781"/>
      <circle cx="86" cy="34" r="8.5" fill="#2E7CE0"/>
      <circle cx="86" cy="24" r="5.5" fill="#7AB5F7"/>
      <circle cx="60" cy="40" r="10" fill="#F5C431"/>
      <circle cx="60" cy="28" r="6.5" fill="#FFE58A"/>
      <rect x="12" y="52" width="32" height="7" rx="3.5" fill="#FFFDF5"/>
      <rect x="76" y="52" width="32" height="7" rx="3.5" fill="#FFFDF5"/>
      <circle cx="44" cy="55.5" r="7" fill="#1D3F6E" stroke="#FFFDF5" stroke-width="2.5"/>
      <circle cx="44" cy="55.5" r="3.2" fill="#34B25A"/>
      <circle cx="76" cy="55.5" r="7" fill="#1D3F6E" stroke="#FFFDF5" stroke-width="2.5"/>
      <circle cx="76" cy="55.5" r="3.2" fill="#34B25A"/>
      <rect x="36" y="72" width="48" height="30" rx="10" fill="#F7C229" stroke="#FFFDF5" stroke-width="3"/>
      <path d="M60 77 L70 88 L64 88 L64 96 L56 96 L56 88 L50 88 Z" fill="#FFFDF5"/>
    </svg>`,
    outweigh: `<svg viewBox="0 0 120 120" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
      <path d="M43 24 V46 M77 24 V62" stroke="#FFFDF5" stroke-width="4"/>
      <rect x="28" y="14" width="64" height="14" rx="7" fill="#F0982E" stroke="#FFFDF5" stroke-width="3"/>
      <rect x="25" y="44" width="34" height="38" rx="7" fill="#FFFDF5"/>
      <rect x="31" y="51" width="22" height="17" rx="3" fill="#F0982E"/>
      <rect x="61" y="62" width="34" height="38" rx="7" fill="#FFFDF5"/>
      <rect x="67" y="69" width="22" height="17" rx="3" fill="#1D9A78"/>
    </svg>`,
    domino: `<svg viewBox="0 0 120 120" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
      <rect x="14" y="34" width="92" height="52" rx="14" fill="#FBF4E4"/>
      <line x1="60" y1="42" x2="60" y2="78" stroke="#DECFAE" stroke-width="4" stroke-linecap="round"/>
      <circle cx="60" cy="60" r="4" fill="#EBB138"/>
      <circle cx="37" cy="60" r="6" fill="#2E231D"/>
      <circle cx="76" cy="49" r="5" fill="#D98C2B"/>
      <circle cx="91" cy="71" r="5" fill="#D98C2B"/>
    </svg>`,
    elect: `<svg viewBox="0 0 120 120" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
      <path d="M18 46 C18 32, 34 28, 56 32 L60 58 L24 62 Z" fill="#FBF4E4"/>
      <path d="M62 30 L102 36 L96 62 L62 58 Z" fill="#EBB138"/>
      <path d="M24 66 L62 62 L58 88 L28 88 Z" fill="#FFF0BF"/>
      <path d="M66 64 L98 66 L92 90 L62 88 Z" fill="#2E6E52"/>
      <circle cx="61" cy="60" r="9" fill="#2E231D" stroke="#FBF4E4" stroke-width="3"/>
    </svg>`,
    privacidade: `<svg viewBox="0 0 120 120" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
      <path d="M60 16 C44 26, 28 28, 22 30 V58 C22 82, 42 98, 60 106 C78 98, 98 82, 98 58 V30 C92 28, 76 26, 60 16 Z" fill="#FBF4E4"/>
      <path d="M44 60 L55 71 L77 48" stroke="#2E6E52" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    </svg>`,
    suporte: `<svg viewBox="0 0 120 120" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
      <rect x="16" y="28" width="88" height="62" rx="18" fill="#FBF4E4"/>
      <path d="M26 42 L60 66 L94 42" stroke="#D98C2B" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
      <circle cx="94" cy="30" r="10" fill="#EBB138" stroke="#2E6E52" stroke-width="3"/>
    </svg>`
  };

  // --- Cartridge Sticker Mini Art ---
  const CART_ART = {
    gatejam: `<svg viewBox="0 0 90 50" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
      <rect width="90" height="50" rx="10" fill="#1D3F6E"/>
      <rect x="12" y="5" width="66" height="22" rx="8" fill="#1B242F"/>
      <circle cx="27" cy="14" r="5" fill="#E5483F"/>
      <circle cx="45" cy="17" r="6" fill="#F5C431"/>
      <circle cx="63" cy="14" r="5" fill="#2E7CE0"/>
      <rect x="8" y="26" width="24" height="4" rx="2" fill="#FFFDF5"/>
      <rect x="58" y="26" width="24" height="4" rx="2" fill="#FFFDF5"/>
      <circle cx="33" cy="28" r="4.5" fill="#1D3F6E" stroke="#FFFDF5" stroke-width="1.8"/>
      <circle cx="33" cy="28" r="2.1" fill="#34B25A"/>
      <circle cx="57" cy="28" r="4.5" fill="#1D3F6E" stroke="#FFFDF5" stroke-width="1.8"/>
      <circle cx="57" cy="28" r="2.1" fill="#34B25A"/>
      <rect x="26" y="34" width="38" height="12" rx="5" fill="#F7C229"/>
      <path d="M45 36 L50 41 L47 41 L47 44 L43 44 L43 41 L40 41 Z" fill="#183661"/>
    </svg>`,
    outweigh: `<svg viewBox="0 0 90 50" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
      <rect width="90" height="50" rx="10" fill="#BFE3F2"/>
      <path d="M34 8 V18 M56 8 V26" stroke="#1A3548" stroke-width="2"/>
      <rect x="25" y="4" width="40" height="7" rx="3.5" fill="#1A3548"/>
      <rect x="24" y="17" width="20" height="18" rx="4" fill="#F0982E"/>
      <rect x="28" y="21" width="12" height="7" rx="2" fill="#FFFDF5"/>
      <rect x="46" y="26" width="20" height="18" rx="4" fill="#1D9A78"/>
      <rect x="50" y="30" width="12" height="7" rx="2" fill="#FFFDF5"/>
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

  // --- Player-first Copy (PT & EN, zero dev jargon, zero slogan) ---
  const I18N = {
    pt: {
      navGames: "Jogos",
      navAbout: "Sobre",
      navPrivacy: "Privacidade",
      navSupport: "Suporte",
      soundOn: "Som",
      soundOff: "Mudo",
      footerOrigin: "Licuri Games · Salvador, Bahia",
      footerAbout: "Sobre",
      footerPrivacy: "Política de Privacidade",
      footerSupport: "Suporte",
      footerNews: "Novidades",
      shelfTitle: "Cartuchos na prateleira",
      shelfKeys: "← → no teclado",
      inConsole: "No console",
      storesSoon: "Em produção",
      btnConfirm: "Escolher",
      btnNext: "Próximo",
      backConsole: "← Voltar para o console",
      otherGames: "Outros jogos da Licuri",
      tryRightHere: "Teste a ideia aqui mesmo",
      followGame: "Quero saber quando sair",
      specGenre: "Gênero",
      specPlayers: "Jogadores",
      specStatus: "Situação",
      curtainHome: "Licuri Pocket",
      curtainAbout: "Sobre a Licuri",
      curtainPrivacy: "Privacidade",
      curtainSupport: "Suporte",
      carts: {
        gatejam: {
          num: "01",
          shortLabel: "GATE JAM",
          title: "Gate Jam",
          meta: "Quebra-cabeça · Web",
          platforms: "Direto no navegador, sem instalar",
          playUrl: "https://gatejam.licurigames.com",
          playCta: "Jogar agora",
          desc: "O pátio está travado e a fila só cresce. Manobre os veículos na ordem certa e embarque cada passageiro pela cor.",
          cta: "Guia do Gate Jam",
          page: "./gatejam.html",
          route: "gatejam",
          hint: "Libere o pátio: três fases, vagas contadas",
          detailLead: "Um quebra-cabeça de lógica sobre organizar um pátio lotado de veículos sem deixar a fila de passageiros travar.",
          detailBody: "Cada fase coloca veículos bloqueando uns aos outros enquanto a fila embaixo espera para embarcar. O segredo está na ordem em que você libera cada veículo: um movimento apressado entope o pátio; a sequência certa limpa tudo com facilidade.",
          specs: { genre: "Quebra-cabeça", players: "1 jogador", status: "Disponível na web" },
          points: [
            { title: "Lógica do começo ao fim", text: "Toda fase tem solução de verdade. Se o pátio travou, dá para repensar a ordem e virar o jogo." },
            { title: "No seu ritmo", text: "Sem cronômetro apressando sua cabeça. Funciona para jogar uma fase rápida ou emendar várias seguidas." },
            { title: "Sobe o nível aos poucos", text: "Começa direto ao ponto e vai trazendo pátios mais apertados e situações novas conforme você avança." }
          ]
        },
        outweigh: {
          num: "02",
          shortLabel: "OUTWEIGH",
          title: "Outweigh",
          meta: "Quebra-cabeça · Web",
          platforms: "Direto no navegador, sem instalar",
          playUrl: "https://outweigh.licurigames.com",
          playCta: "Jogar agora",
          desc: "Contrapeso, em bom português. Duas cabines, um cabo e gente para subir e descer: a mais pesada desce e puxa a outra.",
          cta: "Ver página do Outweigh",
          route: "outweigh",
          hint: "Três fases do capítulo de Salvador",
          detailLead: "Um quebra-cabeça de lógica em elevadores e funiculares famosos, onde o peso dos passageiros é o motor.",
          detailBody: "As duas cabines estão presas ao mesmo cabo. Escolha quem embarca em cada uma e solte o freio: se a de cima pesar mais, ela desce e puxa a de baixo. O difícil é não gastar cedo demais o peso de que você vai precisar na última viagem.",
          specs: { genre: "Quebra-cabeça", players: "1 jogador", status: "Disponível na web" },
          points: [
            { title: "Seis lugares reais", text: "Elevador Lacerda, Santa Justa, Montmartre, os ascensores de Valparaíso, Hakone e a roda de Falkirk." },
            { title: "Cada cidade muda a regra", text: "Cabine com limite de peso, parada no meio do morro, rampa íngreme e uma roda que só gira em equilíbrio." },
            { title: "120 fases, todas com solução", text: "Um programa resolve cada fase antes de ela entrar no jogo e calcula o menor número de viagens possível." }
          ]
        },
        domino: {
          num: "03",
          shortLabel: "DOMINÓ",
          title: "Dominó Baiano",
          meta: "Jogo de mesa 2×2",
          platforms: "Em produção",
          desc: "O dominó de dupla jogado na Bahia, agora no celular. Partidas 2 contra 2 rápidas, regra fiel e a sensação de bater a pedra na mesa.",
          cta: "Ver página do Dominó",
          route: "domino",
          hint: "Uma mão inteira, você e o parceiro contra a dupla rival",
          detailLead: "O clássico dominó de dupla da Bahia, pensado para partidas rápidas, mesa limpa e parceria de verdade.",
          detailBody: "Quem joga dominó na Bahia sabe que o jogo vai muito além da sorte na mão: é ler o parceiro, contar as pedras que já saíram e saber a hora certa de fechar a mesa. Fizemos o jogo para entregar esse ritmo direto no celular.",
          specs: { genre: "Jogo de mesa", players: "4 jogadores (2×2)", status: "Em produção" },
          points: [
            { title: "Duplas 2 contra 2", text: "Jogue em parceria como numa mesa de verdade, acompanhando cada jogada do parceiro e dos adversários." },
            { title: "Mesa fácil de ler", text: "Pedras grandes, boa legibilidade no celular e resposta imediata quando a peça bate na mesa." },
            { title: "Entrou, jogou", text: "Sem menus intermináveis nem distrações no meio da partida. É abrir o app e jogar." }
          ]
        },
        elect: {
          num: "04",
          shortLabel: "ELECT",
          title: "elect",
          meta: "Estratégia",
          platforms: "Em desenvolvimento",
          desc: "Comande uma campanha eleitoral do zero. Escolha onde investir tempo, verba e alianças para virar o mapa até o dia da votação.",
          cta: "Ver página do elect",
          route: "elect",
          hint: "Cinco semanas para chegar a 51 votos",
          detailLead: "Um jogo de estratégia de campanha eleitoral onde cada escolha muda o humor do eleitorado no mapa.",
          detailBody: "O tempo até o dia da eleição é curto e o orçamento nunca dá para tudo. Você precisa decidir em quais regiões investir, que temas defender e quando apostar em uma virada de última hora para formar maioria.",
          specs: { genre: "Estratégia", players: "1 jogador", status: "Em desenvolvimento" },
          points: [
            { title: "Decisões com peso", text: "Não dá para agradar todo mundo ao mesmo tempo. Cada escolha fortalece um lado e cobra seu preço em outro." },
            { title: "Mapa em movimento", text: "Acompanhe as pesquisas mudarem turno a turno e dispute cada região até o fechamento das urnas." },
            { title: "Interface limpa", text: "Partidas enxutas e claras para pensar com calma, sem planilhas confusas ocupando a tela." }
          ]
        },
        licuri: {
          num: "00",
          shortLabel: "SOBRE",
          title: "Licuri Games",
          meta: "Salvador, Bahia · Produtora Independente",
          platforms: "Salvador, Bahia",
          desc: "Somos um estúdio independente baiano focado em jogos claros, táteis e sem truques para prender ou cansar o jogador.",
          cta: "Conhecer a Licuri",
          route: "sobre",
          hint: "Aperte [A] para ouvir o acorde da Licuri",
          btnA: "Som",
          btnB: "Próx.",
          studioSub: "Salvador, Bahia · Desde 2026",
          studioHint: "Aperte [A] para tocar o acorde"
        }
      },
      about: {
        eyebrow: "Sobre a produtora",
        title: "Quem faz a Licuri Games",
        lead: "A Licuri Games é uma produtora independente de jogos nascida em Salvador, Bahia. Fazemos jogos que respeitam a inteligência e o tempo de quem está jogando.",
        originLatin: "Syagrus coronata · Sertão da Bahia",
        originCaption: "O licuri é uma palmeira nativa da Bahia. Seu coquinho dourado é pequeno, resistente e muito presente na culinária e no artesanato daqui.",
        storyTitle: "Por que Licuri?",
        storyP1: "Queríamos um nome ligado à nossa origem na Bahia sem cair em estereótipo, e que também fosse leve e fácil de falar em qualquer lugar do mundo.",
        storyP2: "O coquinho do licuri traduz bem o tipo de jogo que a gente quer criar: compacto no tamanho, firme na construção e cheio de cuidado por dentro.",
        philTitle: "Como pensamos os jogos",
        philP1: "Grande parte dos jogos hoje tenta vencer o jogador pelo cansaço: barra de energia falsa, janela pulando a cada 30 segundos, mecânica de cassino escondida em jogo casual.",
        philP2: "Nosso caminho é o oposto. Preferimos fazer poucos jogos, bem-acabados, com regras fáceis de entender no primeiro minuto e profundidade real para quem quiser ficar.",
        pillars: [
          { title: "Sem caça-níquel", text: "Nada de roleta predatória, temporizador artificial ou truque para empurrar compra por impulso." },
          { title: "Regras de verdade", text: "Jogos feitos para recompensar atenção, lógica e parceria, sem depender de sorte inventada ou cliques em anúncios." },
          { title: "Cuidado em cada toque", text: "Som, ritmo, leitura na tela e sensação física importam tanto quanto a regra do jogo." }
        ],
        ctaGames: "Explorar os jogos no console",
        ctaContact: "Falar com a gente"
      }
    },
    en: {
      navGames: "Games",
      navAbout: "About",
      navPrivacy: "Privacy",
      navSupport: "Support",
      soundOn: "Sound",
      soundOff: "Muted",
      footerOrigin: "Licuri Games · Salvador, Brazil",
      footerAbout: "About",
      footerPrivacy: "Privacy Policy",
      footerSupport: "Support",
      footerNews: "What is new",
      shelfTitle: "Cartridges on the shelf",
      shelfKeys: "← → on keyboard",
      inConsole: "Inserted",
      storesSoon: "In production",
      btnConfirm: "Select",
      btnNext: "Next",
      backConsole: "← Back to the console",
      otherGames: "More from Licuri",
      tryRightHere: "Try the core idea right here",
      followGame: "Notify me at launch",
      specGenre: "Genre",
      specPlayers: "Players",
      specStatus: "Status",
      curtainHome: "Licuri Pocket",
      curtainAbout: "About Licuri",
      curtainPrivacy: "Privacy Policy",
      curtainSupport: "Support",
      carts: {
        gatejam: {
          num: "01",
          shortLabel: "GATE JAM",
          title: "Gate Jam",
          meta: "Puzzle · Web",
          platforms: "Right in your browser, no install",
          playUrl: "https://gatejam.licurigames.com",
          playCta: "Play now",
          desc: "The lot is jammed and the line keeps growing. Move vehicles out in the right order and board every passenger by color.",
          cta: "Gate Jam guide",
          page: "./gatejam.html?lang=en",
          route: "gatejam",
          hint: "Clear the lot: three levels, limited bays",
          detailLead: "A clean logic puzzle about clearing a packed parking lot without jamming the passenger queue.",
          detailBody: "Each level starts with vehicles blocking one another while colored passengers line up at the gate. Picking the right order is everything: one rushed move locks the yard, while the right sequence clears the board effortlessly.",
          specs: { genre: "Puzzle", players: "1 player", status: "Playable on web" },
          points: [
            { title: "Pure logic", text: "Every level has a real solution. If the yard locks up, rethink the order and turn it around." },
            { title: "Play at your pace", text: "No ticking clock stressing you out. Great for one quick puzzle in line or ten in a row." },
            { title: "Steady escalation", text: "Simple to pick up in seconds, gradually introducing tighter yards and clever twists." }
          ]
        },
        outweigh: {
          num: "02",
          shortLabel: "OUTWEIGH",
          title: "Outweigh",
          meta: "Puzzle · Web",
          platforms: "Right in your browser, no install",
          playUrl: "https://outweigh.licurigames.com",
          playCta: "Play now",
          desc: "Two cabins, one cable, and people going both ways: the heavier cabin goes down and pulls the other one up.",
          cta: "Open Outweigh page",
          route: "outweigh",
          hint: "Three levels from the Salvador chapter",
          detailLead: "A logic puzzle set in famous elevators and funiculars, where the passengers' weight is the engine.",
          detailBody: "Both cabins hang from the same cable. Choose who boards each one and release the brake: if the top cabin is heavier, it goes down and pulls the other one up. The hard part is not spending too early the weight you will need for the last trip.",
          specs: { genre: "Puzzle", players: "1 player", status: "Playable on web" },
          points: [
            { title: "Six real places", text: "Elevador Lacerda, Santa Justa, Montmartre, the Valparaíso ascensores, Hakone, and the Falkirk Wheel." },
            { title: "Each city changes the rule", text: "Cabins with a weight limit, a stop halfway up the hill, a steep ramp, and a wheel that only turns in balance." },
            { title: "120 levels, all solvable", text: "A program solves every level before it enters the game and works out the fewest trips possible." }
          ]
        },
        domino: {
          num: "03",
          shortLabel: "DOMINO",
          title: "Dominó Baiano",
          meta: "2×2 Tabletop",
          platforms: "In production",
          desc: "Bahia's beloved 2-on-2 dominoes, built for mobile. Fast partner matches, faithful rules, and the crisp snap of tiles hitting the table.",
          cta: "Open Dominó page",
          route: "domino",
          hint: "A full hand, you and your partner against two rivals",
          detailLead: "Classic Bahian partner dominoes designed for quick rounds, crisp readability, and real teamwork.",
          detailBody: "Anyone who has played dominoes in Bahia knows luck is only half the story: reading your partner, tracking played tiles, and knowing when to lock the board make every round electric.",
          specs: { genre: "Tabletop", players: "4 players (2×2)", status: "In production" },
          points: [
            { title: "True 2-on-2 play", text: "Team up with a partner, track what is on the table, and close out rounds together." },
            { title: "Clear, tactile board", text: "Large tiles, effortless phone readability, and satisfying sound every time a piece hits the table." },
            { title: "Jump right in", text: "No bloated menus or clutter between rounds. Open the app and play." }
          ]
        },
        elect: {
          num: "04",
          shortLabel: "ELECT",
          title: "elect",
          meta: "Strategy",
          platforms: "In development",
          desc: "Run an election campaign from scratch. Decide where to spend time, budget, and alliances to flip the map before election day.",
          cta: "Open elect page",
          route: "elect",
          hint: "Five weeks to reach 51 votes",
          detailLead: "A political campaign strategy game where every choice reshapes the map.",
          detailBody: "Election day comes fast and your resources never stretch far enough. Choose which regions to campaign in, which stances to hold, and when to make a late push to build a winning majority.",
          specs: { genre: "Strategy", players: "1 player", status: "In development" },
          points: [
            { title: "Meaningful trade-offs", text: "You cannot please every voter at once. Every decision gains ground somewhere and costs you elsewhere." },
            { title: "A living map", text: "Watch polls shift turn by turn as you contest each region up to voting day." },
            { title: "Clean interface", text: "Deep strategic choices presented clearly on any screen, without messy spreadsheets." }
          ]
        },
        licuri: {
          num: "00",
          shortLabel: "ABOUT",
          title: "Licuri Games",
          meta: "Salvador, Brazil · Independent Studio",
          platforms: "Salvador, Brazil",
          desc: "An independent studio from Bahia building clear, tactile games without tricks designed to exhaust or nag the player.",
          cta: "About Licuri Games",
          route: "sobre",
          hint: "Press [A] to hear the Licuri chime",
          btnA: "Chime",
          btnB: "Next",
          studioSub: "Salvador, Brazil · Est. 2026",
          studioHint: "Press [A] to play the studio chime"
        }
      },
      about: {
        eyebrow: "About the studio",
        title: "Who is behind Licuri Games",
        lead: "Licuri Games is an independent game studio based in Salvador, Bahia, Brazil. We build games that respect the player's time and intelligence.",
        originLatin: "Syagrus coronata · Bahia, Brazil",
        originCaption: "Licuri is a palm tree native to Bahia's hinterlands. Its small golden nut is tough, flavorful, and woven into local food and craft.",
        storyTitle: "Why Licuri?",
        storyP1: "We wanted a name rooted in Bahia without relying on clichés, while staying light and easy to pronounce anywhere in the world.",
        storyP2: "The licuri nut captures the kind of games we aim to make: compact, solidly built, and full of care inside.",
        philTitle: "How we make games",
        philP1: "Too many games today try to wear players down with fake energy timers, constant pop-ups, and casino mechanics dressed up as casual fun.",
        philP2: "We prefer the opposite path: making fewer games, polishing every detail, with rules you grasp in a minute and depth worth returning to.",
        pillars: [
          { title: "No dark patterns", text: "No predatory wheels, artificial stamina walls, or nag screens pushing impulse purchases." },
          { title: "Real mechanics", text: "Games built to reward logic, timing, and teamwork rather than ad-clicking." },
          { title: "Craft in every touch", text: "Sound, pacing, visual clarity, and physical feel matter just as much as the rules." }
        ],
        ctaGames: "Explore the games",
        ctaContact: "Get in touch"
      }
    }
  };

  const CART_STYLE = {
    gatejam:  { plastic: "#244E87", dark: "#132B4D", labelBg: "#FBF4E4", labelFg: "#183661" },
    outweigh: { plastic: "#2B7F96", dark: "#17505F", labelBg: "#FBF4E4", labelFg: "#1A3548" },
    domino:   { plastic: "#357D5D", dark: "#1E4D38", labelBg: "#FBF4E4", labelFg: "#2E231D" },
    elect:    { plastic: "#BE6F1D", dark: "#864A0E", labelBg: "#FBF4E4", labelFg: "#2E231D" },
    licuri:   { plastic: "#EBB138", dark: "#B47A14", labelBg: "#2E231D", labelFg: "#FBF4E4" }
  };

  const ROUTE_THEME = {
    home:        { bg: "#2E6E52", emblem: "home" },
    sobre:       { bg: "#2E6E52", emblem: "sobre" },
    gatejam:     { bg: "#1D3F6E", emblem: "gatejam" },
    outweigh:    { bg: "#1F6579", emblem: "outweigh" },
    domino:      { bg: "#2E6E52", emblem: "domino" },
    elect:       { bg: "#BE6F1D", emblem: "elect" },
    privacidade: { bg: "#2E231D", emblem: "privacidade" },
    suporte:     { bg: "#2E6E52", emblem: "suporte" }
  };

  const CART_ORDER = ["gatejam", "outweigh", "domino", "elect", "licuri"];
  const GAME_ROUTES = ["gatejam", "outweigh", "domino", "elect"];

  function detectInitialLang() {
    const params = new URLSearchParams(window.location.search);
    const q = params.get("lang");
    if (q === "en" || q === "pt") return q;
    const saved = localStorage.getItem("licuri_lang");
    if (saved === "en" || saved === "pt") return saved;
    return navigator.language && navigator.language.toLowerCase().startsWith("en") ? "en" : "pt";
  }

  function parseRouteFromHash() {
    const raw = (window.location.hash || "").replace(/^#\/?/, "").trim().toLowerCase();
    if (raw === "sobre" || raw === "about") return "sobre";
    if (raw === "privacidade" || raw === "privacy") return "privacidade";
    if (raw === "suporte" || raw === "support") return "suporte";
    if (raw === "gate-jam") return "gatejam";
    if (raw === "contrapeso") return "outweigh";
    if (GAME_ROUTES.includes(raw)) return raw;
    return "home";
  }

  const state = {
    lang: detectInitialLang(),
    route: parseRouteFromHash(),
    cart: "gatejam",
    seating: false,
    chimePulse: false,
    transitioning: false
  };

  if (GAME_ROUTES.includes(state.route)) {
    state.cart = state.route;
  }

  // --- Creative Iris Page Transition ---
  function getCurtain() {
    let el = document.getElementById("iris-curtain");
    if (!el) {
      el = document.createElement("div");
      el.id = "iris-curtain";
      el.className = "iris-curtain";
      el.setAttribute("aria-hidden", "true");
      el.innerHTML = `
        <div class="iris-emblem">
          <div class="iris-emblem-icon" id="iris-icon"></div>
          <div class="iris-emblem-label" id="iris-label"></div>
        </div>
      `;
      document.body.appendChild(el);
    }
    return el;
  }

  function navigateTo(targetRoute, ev = null, pushHash = true) {
    if (state.transitioning || targetRoute === state.route) return;
    state.transitioning = true;

    const curtain = getCurtain();
    const theme = ROUTE_THEME[targetRoute] || ROUTE_THEME.home;
    const t = I18N[state.lang];

    let label = t.curtainHome;
    if (targetRoute === "sobre") label = t.curtainAbout;
    else if (targetRoute === "privacidade") label = t.curtainPrivacy;
    else if (targetRoute === "suporte") label = t.curtainSupport;
    else if (t.carts[targetRoute]) label = t.carts[targetRoute].title;

    const tx = ev && typeof ev.clientX === "number" && ev.clientX > 0
      ? `${Math.round(ev.clientX)}px`
      : "50%";
    const ty = ev && typeof ev.clientY === "number" && ev.clientY > 0
      ? `${Math.round(ev.clientY)}px`
      : "50%";

    curtain.style.setProperty("--tx", tx);
    curtain.style.setProperty("--ty", ty);
    curtain.style.setProperty("--curtain-bg", theme.bg);
    document.getElementById("iris-icon").innerHTML = EMBLEMS[theme.emblem] || EMBLEMS.home;
    document.getElementById("iris-label").textContent = label;

    curtain.classList.remove("opening");
    void curtain.offsetWidth;
    curtain.classList.add("closing");
    playSfx("transition");

    const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const closeMs = reduced ? 140 : 370;
    const holdMs = reduced ? 40 : 120;
    const openMs = reduced ? 160 : 420;

    setTimeout(() => {
      state.route = targetRoute;
      if (GAME_ROUTES.includes(targetRoute)) {
        state.cart = targetRoute;
      }
      if (pushHash) {
        const nextHash = targetRoute === "home" ? "#/" : `#/${targetRoute}`;
        if (window.location.hash !== nextHash) {
          history.pushState(null, "", nextHash);
        }
      }
      window.scrollTo({ top: 0, behavior: "instant" });
      render(true);

      setTimeout(() => {
        curtain.classList.remove("closing");
        curtain.classList.add("opening");
        setTimeout(() => {
          curtain.classList.remove("opening");
          state.transitioning = false;
        }, openMs);
      }, holdMs);
    }, closeMs);
  }

  // --- Console Buttons ---
  function triggerButtonA() {
    flashControl("hw-a");
    if (LicuriMini.has(state.cart)) {
      LicuriMini.press("a");
      return;
    }
    state.chimePulse = true;
    playSfx("chime");
    render(false);
    setTimeout(() => {
      state.chimePulse = false;
      if (state.route === "home" && state.cart === "licuri") render(false);
    }, 420);
  }

  function triggerButtonB() {
    flashControl("hw-b");
    if (LicuriMini.has(state.cart)) LicuriMini.press("b");
    else stepCart(1);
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
    render(false);
    setTimeout(() => {
      state.seating = false;
    }, 300);
  }

  function stepCart(delta) {
    flashControl(delta > 0 ? "hw-next" : "hw-prev");
    const i = CART_ORDER.indexOf(state.cart);
    switchCart(CART_ORDER[(i + delta + CART_ORDER.length) % CART_ORDER.length]);
  }

  // --- Screen: a playable demo (see minigames.js) or the studio card ---
  function renderScreen(t, id) {
    if (LicuriMini.has(id)) return `<div class="mini-stage" data-mini="${id}" aria-live="off"></div>`;

    const c = t.carts[id];
    return `
      <div class="screen-content studio-screen" style="background:#FBF4E4; color:#2E231D;">
        <div class="studio-mark ${state.chimePulse ? "pulse" : ""}">${logoASvg(false)}</div>
        <div style="font-family:var(--font-display); font-weight:700; font-size:20px; line-height:1.1;">LICURI GAMES</div>
        <div style="font-family:var(--font-display); font-weight:600; font-size:12px; color:#2E6E52;">${c.studioSub}</div>
        <div style="font-size:11px; color:#7C6D63; margin-top:4px;">${c.studioHint}</div>
      </div>
    `;
  }

  // --- View 1: Home Console ---
  function renderHomeView(t, animate) {
    const cur = t.carts[state.cart];
    const curStyle = CART_STYLE[state.cart];
    const btnA = cur.btnA || t.btnConfirm;
    const btnB = cur.btnB || t.btnNext;
    return `
      <div class="hero-grid ${animate ? "view-enter" : ""}">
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
                <span class="console-counter">${cur.num} / 04</span>
              </div>

              <div class="console-bezel">
                <div class="console-screen">
                  ${renderScreen(t, state.cart)}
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
                    <button type="button" id="hw-b" class="nut-btn nut-btn-amber" aria-label="Botão B: ${btnB}">B</button>
                    <span class="action-caption">${btnB}</span>
                  </div>
                  <div class="action-slot raised">
                    <button type="button" id="hw-a" class="nut-btn nut-btn-gold" aria-label="Botão A: ${btnA}">A</button>
                    <span class="action-caption">${btnA}</span>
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
              ${cur.playUrl ? `
                <a class="primary-cta" href="${cur.playUrl}" target="_blank" rel="noopener">
                  <span>${cur.playCta}</span>
                  <span aria-hidden="true">→</span>
                </a>
                ${cur.page ? `<a class="secondary-cta" href="${cur.page}">${cur.cta}</a>` : `
                <button type="button" class="secondary-cta" data-nav="${cur.route}">
                  <span>${cur.cta}</span>
                </button>`}
              ` : `
                <button type="button" class="primary-cta" data-nav="${cur.route}">
                  <span>${cur.cta}</span>
                  <span aria-hidden="true">→</span>
                </button>
              `}
              <span class="store-note">${cur.platforms || t.storesSoon}</span>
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
      </div>
    `;
  }

  // --- View 2: Dedicated Game Page ---
  function renderGameView(t, gameId, animate) {
    const g = t.carts[gameId];
    const s = CART_STYLE[gameId];
    const others = GAME_ROUTES.filter(id => id !== gameId);

    return `
      <article class="detail-page ${animate ? "view-enter" : ""}">
        <button type="button" class="back-pill" data-nav="home">${t.backConsole}</button>

        <section class="game-detail-hero">
          <div>
            <div class="game-meta">${g.num} · ${g.meta}</div>
            <h1 class="game-title">${g.title}</h1>
            <p class="game-desc" style="font-size:18px; color:var(--licuri-cocoa); margin-bottom:14px;">${g.detailLead}</p>
            <p class="game-desc">${g.detailBody}</p>

            <div class="game-actions">
              ${g.playUrl ? `
                <a class="primary-cta" href="${g.playUrl}" target="_blank" rel="noopener">
                  <span>${g.playCta}</span>
                  <span aria-hidden="true">→</span>
                </a>
              ` : `
                <a class="primary-cta" href="mailto:licurigames@gmail.com?subject=${encodeURIComponent(g.title + " - Licuri Games")}">
                  <span>${t.followGame}</span>
                  <span aria-hidden="true">→</span>
                </a>
              `}
              <span class="store-note">${g.platforms || t.storesSoon}</span>
            </div>

            <div class="game-specs">
              <div>
                <div class="spec-label">${t.specGenre}</div>
                <div class="spec-val">${g.specs.genre}</div>
              </div>
              <div>
                <div class="spec-label">${t.specPlayers}</div>
                <div class="spec-val">${g.specs.players}</div>
              </div>
              <div>
                <div class="spec-label">${t.specStatus}</div>
                <div class="spec-val">${g.specs.status}</div>
              </div>
            </div>
          </div>

          <div>
            <div class="game-stage-frame" style="background:${s.plastic}; --frame-shadow:${s.dark};">
              <div class="game-stage-inner">
                ${renderScreen(t, gameId)}
              </div>
              <div class="game-stage-bar">
                <span>${t.tryRightHere}</span>
                <span>${g.num} / 04</span>
              </div>
            </div>
          </div>
        </section>

        <section class="points-grid">
          ${g.points.map((pt, i) => `
            <div>
              <div class="point-num">0${i + 1}</div>
              <h2 class="point-title">${pt.title}</h2>
              <p class="point-text">${pt.text}</p>
            </div>
          `).join("")}
        </section>

        <section class="other-games-strip">
          <span class="spec-label" style="font-size:12px;">${t.otherGames}</span>
          <div class="other-games-list">
            ${others.map(id => `
              <button type="button" class="secondary-cta" data-nav="${id}">
                <span>${t.carts[id].title}</span>
                <span aria-hidden="true">→</span>
              </button>
            `).join("")}
            <button type="button" class="secondary-cta" data-nav="sobre">
              <span>${t.navAbout}</span>
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </section>
      </article>
    `;
  }

  // --- View 3: About Page ---
  function renderAboutView(t, animate) {
    const a = t.about;
    return `
      <article class="detail-page ${animate ? "view-enter" : ""}">
        <button type="button" class="back-pill" data-nav="home">${t.backConsole}</button>

        <section class="about-hero">
          <div>
            <div class="game-meta">${a.eyebrow}</div>
            <h1 class="game-title">${a.title}</h1>
            <p class="about-lead">${a.lead}</p>
            <div class="game-actions">
              <button type="button" class="primary-cta" data-nav="home">
                <span>${a.ctaGames}</span>
                <span aria-hidden="true">→</span>
              </button>
              <a class="secondary-cta" href="mailto:licurigames@gmail.com">${a.ctaContact}</a>
            </div>
          </div>

          <aside class="origin-visual">
            <div class="origin-mark">${logoASvg(true)}</div>
            <div class="origin-latin">${a.originLatin}</div>
            <p class="origin-caption">${a.originCaption}</p>
          </aside>
        </section>

        <section class="about-story-grid">
          <div class="about-block">
            <h2>${a.storyTitle}</h2>
            <p>${a.storyP1}</p>
            <p>${a.storyP2}</p>
          </div>
          <div class="about-block">
            <h2>${a.philTitle}</h2>
            <p>${a.philP1}</p>
            <p>${a.philP2}</p>
          </div>
        </section>

        <section class="points-grid">
          ${a.pillars.map((pt, i) => `
            <div>
              <div class="point-num">0${i + 1}</div>
              <h2 class="point-title">${pt.title}</h2>
              <p class="point-text">${pt.text}</p>
            </div>
          `).join("")}
        </section>
      </article>
    `;
  }

  // --- View 4: Privacy Policy (in-SPA with identical Iris transition) ---
  function renderPrivacyView(t, animate) {
    if (state.lang === "en") {
      return `
        <article class="doc-main ${animate ? "view-enter" : ""}">
          <button type="button" class="back-pill" data-nav="home">${t.backConsole}</button>
          <div class="doc-eyebrow" style="margin-top:16px;">Legal Document · App Store &amp; Google Play</div>
          <h1 class="doc-title">Privacy Policy</h1>
          <p class="doc-updated">Last updated: December 22, 2026</p>

          <div class="doc-callout">
            <strong>Plain-English summary:</strong> We respect your privacy. <strong>Licuri Games</strong> does not sell your personal data, does not perform invasive cross-app tracking, and only processes the technical minimum required to keep our games running cleanly.
          </div>

          <section class="doc-section">
            <h2>1. Scope</h2>
            <p>This Privacy Policy applies to <strong>licurigames.com</strong> (including subdomains such as <strong>gatejam.licurigames.com</strong> and <strong>outweigh.licurigames.com</strong>) and games published by <strong>Licuri Games</strong> on the web, desktop, the Apple App Store, Google Play, and other platforms, including <em>Gate Jam</em> (<code>com.licurigames.gatejam</code>), <em>Outweigh</em> (<code>com.licurigames.contrapeso</code>), <em>Dominó Baiano</em> (<code>com.licurigames.domino</code>), <em>elect</em> (<code>com.licurigames.elect</code>), and future titles.</p>
          </section>

          <section class="doc-section">
            <h2>2. Information We May Process</h2>
            <ul>
              <li><strong>Local game progress:</strong> completed levels, audio settings, and preferences are stored locally on your device.</li>
              <li><strong>Online multiplayer games (e.g., Dominó Baiano):</strong> to match players and keep matches fair, we may process your chosen display name, platform session identifiers (such as Apple Game Center or Google Play Games), and gameplay events.</li>
              <li><strong>Crash diagnostics:</strong> anonymized crash logs and device/OS version metrics provided by platform stores, used strictly to fix bugs and improve stability.</li>
              <li><strong>Support emails:</strong> if you email us directly, we use your address solely to reply to your inquiry.</li>
            </ul>
          </section>

          <section class="doc-section">
            <h2>3. What We Do NOT Do</h2>
            <ul>
              <li>We do not sell or rent personal data to data brokers or third parties.</li>
              <li>We do not access precise GPS location, contacts, photos, or microphone.</li>
              <li>We do not require sensitive personal details to play offline titles.</li>
            </ul>
          </section>

          <section class="doc-section">
            <h2>4. Advertising &amp; Platform Services</h2>
            <p>Our free-to-play titles may display ads served by <strong>Google AdSense</strong> (including H5 Games Ads on the web) and <strong>Google AdMob</strong> (on mobile apps). Google and its advertising partners may use cookies or device advertising identifiers to serve personalized or non-personalized ads, measure performance, and prevent fraud, subject to applicable user consent (LGPD, GDPR, and iOS ATT). Learn more at <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener" style="text-decoration:underline; color:var(--licuri-green); font-weight:600;">policies.google.com/technologies/partner-sites</a> and manage ad preferences at <a href="https://adssettings.google.com" target="_blank" rel="noopener" style="text-decoration:underline; color:var(--licuri-green); font-weight:600;">adssettings.google.com</a>.</p>
            <p>When a game integrates Apple services (App Store / Game Center), Google services (Google Play Games / Billing), or multiplayer server hosting, payment and platform authentication processing are governed by those providers' respective privacy policies.</p>
          </section>

          <section class="doc-section">
            <h2>5. Children's Privacy</h2>
            <p>We do not knowingly collect personally identifiable information from children under 13 (or the applicable age of digital consent under COPPA, GDPR, or Brazil's LGPD). If you believe any information was inadvertently submitted, contact us and we will promptly delete it.</p>
          </section>

          <section class="doc-section">
            <h2>6. Your Rights &amp; Data Deletion</h2>
            <p>Under LGPD, GDPR, and applicable privacy laws, you may request access, correction, or complete deletion of any data linked to your gameplay account or support correspondence at <a href="mailto:licurigames@gmail.com" style="text-decoration:underline; color:var(--licuri-green); font-weight:600;">licurigames@gmail.com</a>.</p>
          </section>
        </article>
      `;
    }

    return `
      <article class="doc-main ${animate ? "view-enter" : ""}">
        <button type="button" class="back-pill" data-nav="home">${t.backConsole}</button>
        <div class="doc-eyebrow" style="margin-top:16px;">Documento Legal · LGPD &amp; Plataformas</div>
        <h1 class="doc-title">Política de Privacidade</h1>
        <p class="doc-updated">Última atualização: 22 de dezembro de 2026</p>

        <div class="doc-callout">
          <strong>Resumo direto:</strong> Nós respeitamos a sua privacidade. A <strong>Licuri Games</strong> não vende seus dados pessoais, não faz rastreamento invasivo entre aplicativos e coleta apenas o mínimo técnico necessário para que nossos jogos funcionem bem.
        </div>

        <section class="doc-section">
          <h2>1. Escopo</h2>
          <p>Esta Política de Privacidade se aplica ao site <strong>licurigames.com</strong> (incluindo subdomínios como <strong>gatejam.licurigames.com</strong> e <strong>outweigh.licurigames.com</strong>) e aos jogos publicados pela <strong>Licuri Games</strong> na web, Apple App Store, Google Play e demais plataformas digitais, incluindo <em>Gate Jam</em> (<code>com.licurigames.gatejam</code>), <em>Outweigh</em> (<code>com.licurigames.contrapeso</code>), <em>Dominó Baiano</em> (<code>com.licurigames.domino</code>), <em>elect</em> (<code>com.licurigames.elect</code>) e futuros títulos do estúdio.</p>
        </section>

        <section class="doc-section">
          <h2>2. Dados que podem ser processados</h2>
          <ul>
            <li><strong>Progresso local do jogo:</strong> fases concluídas, configurações de som e preferências ficam armazenados localmente no seu dispositivo.</li>
            <li><strong>Jogos online (ex.: Dominó Baiano):</strong> para criar partidas multiplayer e mantê-las justas, podemos processar apelido escolhido pelo jogador, identificadores técnicos de sessão/conta de plataforma (como Game Center ou Google Play Games) e eventos de partida.</li>
            <li><strong>Diagnóstico técnico e estabilidade:</strong> relatórios anônimos de falhas (crash logs) e modelo/sistema operacional do dispositivo fornecidos pelas lojas, usados exclusivamente para corrigir bugs.</li>
            <li><strong>Contato voluntário:</strong> quando você nos envia um e-mail para suporte, usamos seu endereço apenas para responder à sua solicitação.</li>
          </ul>
        </section>

        <section class="doc-section">
          <h2>3. O que NÃO fazemos</h2>
          <ul>
            <li>Não vendemos nem alugamos dados pessoais a terceiros ou corretores de dados.</li>
            <li>Não coletamos localização precisa (GPS), contatos, fotos ou microfone.</li>
            <li>Não exigimos cadastro com dados sensíveis para jogar títulos offline.</li>
          </ul>
        </section>

        <section class="doc-section">
          <h2>4. Anúncios, serviços de terceiros e lojas</h2>
          <p>Nossos jogos gratuitos podem exibir anúncios fornecidos pelo <strong>Google AdSense</strong> (incluindo H5 Games Ads na web) e pelo <strong>Google AdMob</strong> (nos aplicativos móveis). O Google e seus parceiros podem usar cookies ou identificadores de publicidade do dispositivo para exibir anúncios personalizados ou não personalizados, medir desempenho e prevenir fraudes, respeitando o consentimento aplicável (LGPD, GDPR e ATT). Saiba mais em <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener" style="text-decoration:underline; color:var(--licuri-green); font-weight:600;">policies.google.com/technologies/partner-sites</a> e gerencie preferências em <a href="https://adssettings.google.com" target="_blank" rel="noopener" style="text-decoration:underline; color:var(--licuri-green); font-weight:600;">adssettings.google.com</a>.</p>
          <p>Caso algum título utilize serviços de plataforma da Apple (App Store / Game Center), Google (Google Play Services / Google Play Billing) ou infraestrutura de servidor para partidas online, o tratamento técnico de pagamentos ou autenticação segue também as políticas de privacidade dos respectivos provedores.</p>
        </section>

        <section class="doc-section">
          <h2>5. Privacidade de crianças</h2>
          <p>Nossos jogos não coletam intencionalmente dados pessoais identificáveis de menores de 13 anos (ou idade mínima aplicável na sua jurisdição, conforme LGPD e COPPA). Caso acredite que alguma informação foi enviada por engano, entre em contato para remoção imediata.</p>
        </section>

        <section class="doc-section">
          <h2>6. Seus direitos e exclusão de dados</h2>
          <p>Em conformidade com a Lei Geral de Proteção de Dados (LGPD, Lei nº 13.709/2018) e o GDPR, você pode solicitar acesso, correção ou exclusão de qualquer dado associado à sua conta ou mensagens enviadas à Licuri Games escrevendo para <a href="mailto:licurigames@gmail.com" style="text-decoration:underline; color:var(--licuri-green); font-weight:600;">licurigames@gmail.com</a>.</p>
        </section>
      </article>
    `;
  }

  // --- View 5: Support (in-SPA with identical Iris transition) ---
  function renderSupportView(t, animate) {
    if (state.lang === "en") {
      return `
        <article class="doc-main ${animate ? "view-enter" : ""}">
          <button type="button" class="back-pill" data-nav="home">${t.backConsole}</button>
          <div class="doc-eyebrow" style="margin-top:16px;">Help &amp; Contact</div>
          <h1 class="doc-title">Support</h1>
          <p class="doc-updated">Direct support from the people who build the games.</p>

          <div class="doc-callout">
            <strong>Support email:</strong> <a href="mailto:licurigames@gmail.com" style="text-decoration:underline; color:var(--licuri-green); font-weight:700;">licurigames@gmail.com</a><br />
            To help us solve it faster, please include the <strong>game title</strong> (Gate Jam, Outweigh, Dominó Baiano, or elect), your <strong>device model</strong>, and what happened.
          </div>

          <section class="doc-section">
            <h2>Found a bug?</h2>
            <p>Send us an email with a quick description (and a screenshot if handy). We read every message directly and ship fixes promptly.</p>
          </section>

          <section class="doc-section">
            <h2>Purchases &amp; refunds</h2>
            <p>All payments are handled directly by the Apple App Store or Google Play. For billing questions or refunds, please use your store account's purchase history, or email us if you need help finding the right option.</p>
          </section>

          <section class="doc-section">
            <h2>Account &amp; data deletion</h2>
            <p>See our <button type="button" data-nav="privacidade" style="text-decoration:underline; color:var(--licuri-green); font-weight:600;">Privacy Policy</button> or email <a href="mailto:licurigames@gmail.com" style="text-decoration:underline; color:var(--licuri-green); font-weight:600;">licurigames@gmail.com</a> with the subject "Data deletion".</p>
          </section>
        </article>
      `;
    }

    return `
      <article class="doc-main ${animate ? "view-enter" : ""}">
        <button type="button" class="back-pill" data-nav="home">${t.backConsole}</button>
        <div class="doc-eyebrow" style="margin-top:16px;">Ajuda &amp; Contato</div>
        <h1 class="doc-title">Suporte</h1>
        <p class="doc-updated">Atendimento direto com quem faz os jogos.</p>

        <div class="doc-callout">
          <strong>E-mail de suporte:</strong> <a href="mailto:licurigames@gmail.com" style="text-decoration:underline; color:var(--licuri-green); font-weight:700;">licurigames@gmail.com</a><br />
          Para agilizar, informe o <strong>nome do jogo</strong> (Gate Jam, Outweigh, Dominó Baiano ou elect), o <strong>modelo do aparelho</strong> e o que aconteceu.
        </div>

        <section class="doc-section">
          <h2>Encontrou um bug?</h2>
          <p>Mande um e-mail com uma breve descrição (e, se puder, um print da tela). Respondemos pessoalmente e colocamos correções no ar o quanto antes.</p>
        </section>

        <section class="doc-section">
          <h2>Compras e reembolsos</h2>
          <p>Todos os pagamentos são processados diretamente pela Apple App Store ou pelo Google Play. Para reembolsos ou problemas de cobrança, utilize o histórico de compras da sua conta na loja correspondente, ou escreva para a gente orientar o passo a passo.</p>
        </section>

        <section class="doc-section">
          <h2>Exclusão de conta ou dados</h2>
          <p>Consulte nossa <button type="button" data-nav="privacidade" style="text-decoration:underline; color:var(--licuri-green); font-weight:600;">Política de Privacidade</button> ou envie um e-mail para <a href="mailto:licurigames@gmail.com" style="text-decoration:underline; color:var(--licuri-green); font-weight:600;">licurigames@gmail.com</a> com o assunto "Exclusão de dados".</p>
        </section>
      </article>
    `;
  }

  // --- Main Render ---
  function render(animate = false) {
    const t = I18N[state.lang];
    document.documentElement.lang = state.lang === "en" ? "en" : "pt-BR";

    // Document title per route
    if (state.route === "sobre") {
      document.title = state.lang === "en" ? "About · Licuri Games" : "Sobre · Licuri Games";
    } else if (state.route === "privacidade") {
      document.title = state.lang === "en" ? "Privacy Policy · Licuri Games" : "Política de Privacidade · Licuri Games";
    } else if (state.route === "suporte") {
      document.title = state.lang === "en" ? "Support · Licuri Games" : "Suporte · Licuri Games";
    } else if (GAME_ROUTES.includes(state.route)) {
      document.title = `${t.carts[state.route].title} · Licuri Games`;
    } else {
      document.title = "Licuri Games";
    }

    // Update static i18n nodes
    document.querySelectorAll("[data-i18n]").forEach(el => {
      const key = el.dataset.i18n;
      if (t[key]) el.textContent = t[key];
    });

    // Active nav highlight
    document.querySelectorAll("[data-nav-top]").forEach(el => {
      const target = el.dataset.navTop;
      const isActive = (target === "home" && (state.route === "home" || GAME_ROUTES.includes(state.route)))
        || (target === state.route);
      el.classList.toggle("nav-active", isActive);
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

    document.getElementById("home-more").hidden = state.route !== "home";

    LicuriMini.unmount();
    const mainEl = document.getElementById("app-main");
    if (state.route === "sobre") {
      mainEl.innerHTML = renderAboutView(t, animate);
    } else if (state.route === "privacidade") {
      mainEl.innerHTML = renderPrivacyView(t, animate);
    } else if (state.route === "suporte") {
      mainEl.innerHTML = renderSupportView(t, animate);
    } else if (GAME_ROUTES.includes(state.route)) {
      mainEl.innerHTML = renderGameView(t, state.route, animate);
    } else {
      mainEl.innerHTML = renderHomeView(t, animate);
    }

    wireMainEvents();
  }

  function wireMainEvents() {
    document.querySelectorAll("#app-main [data-nav]").forEach(btn => {
      btn.addEventListener("click", (ev) => navigateTo(btn.dataset.nav, ev));
    });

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

    const screen = document.querySelector("[data-mini]");
    if (screen) {
      const id = screen.dataset.mini;
      LicuriMini.mount(screen, id, { lang: state.lang, sfx: playSfx, playUrl: I18N[state.lang].carts[id].playUrl });
    }
  }

  // --- Wire Static Shell Events ---
  document.querySelectorAll("[data-nav-shell]").forEach(el => {
    el.addEventListener("click", (ev) => {
      if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey || ev.button !== 0) return;
      ev.preventDefault();
      navigateTo(el.dataset.navShell, ev);
    });
  });

  const soundToggle = document.getElementById("sound-toggle");
  if (soundToggle) {
    soundToggle.addEventListener("click", () => {
      soundOn = !soundOn;
      if (soundOn) playSfx("chime");
      render(false);
    });
  }

  document.querySelectorAll(".lang-toggle button").forEach(btn => {
    btn.addEventListener("click", () => {
      const nextLang = btn.dataset.lang;
      if (state.lang === nextLang) return;
      state.lang = nextLang;
      localStorage.setItem("licuri_lang", nextLang);
      playSfx("click");
      render(false);
    });
  });

  window.addEventListener("hashchange", () => {
    const next = parseRouteFromHash();
    if (next !== state.route && !state.transitioning) {
      navigateTo(next, null, false);
    }
  });

  window.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;
    const onGamePage = GAME_ROUTES.includes(state.route);
    if (state.route !== "home" && !onGamePage) return;
    if (onGamePage) {
      const key = e.key.toLowerCase();
      if (key === "a" || key === "b") LicuriMini.press(key);
      return;
    }
    if (e.key === "ArrowRight") stepCart(1);
    else if (e.key === "ArrowLeft") stepCart(-1);
    else if (e.key === "a" || e.key === "A") triggerButtonA();
    else if (e.key === "b" || e.key === "B") triggerButtonB();
  });

  render(true);
})();
