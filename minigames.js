// Playable demos shown on the Licuri Pocket screen and on each game page.
// Rules live in pure functions (exposed as LicuriMini.core); the stage at the bottom draws and animates them.
(() => {
  "use strict";

  const clone = value => JSON.parse(JSON.stringify(value));

  // ===== Gate Jam: clear the lot, two or three boarding bays, passengers board by color =====

  const GJ = {
    cols: 8,
    rows: 5,
    belt: 5,
    step: { R: [1, 0], L: [-1, 0], D: [0, 1], U: [0, -1] },
    angle: { R: 0, D: 90, L: 180, U: 270 },
    // Vehicle: color, x, y (top-left cell), length, direction. Every level is checked by a solver.
    levels: [
      { bays: 2, cars: "R023R Y343R B322R Y722U", queue: "YYBBRRRYYY" },
      { bays: 2, cars: "R223L Y612R B403L B632U B113D R343R R432R", queue: "BBBBRRBRRRYRBBRRYB" },
      { bays: 3, cars: "R002D Y102L B732D G603U Y412D R443R G142L G532R Y132R Y332R", queue: "RGGYYGYYYRYYGGRRBBYGGR" }
    ]
  };

  function gjNew(levelIndex) {
    const def = GJ.levels[levelIndex];
    const queue = [...def.queue].map((c, id) => ({ id, c }));
    return {
      level: levelIndex,
      lot: def.cars.split(" ").map((s, id) => ({ id, c: s[0], x: +s[1], y: +s[2], len: +s[3], d: s[4], pax: [] })),
      bays: Array(def.bays).fill(null),
      belt: queue.slice(0, GJ.belt),
      rest: queue.slice(GJ.belt)
    };
  }

  function gjCells(car) {
    const vertical = car.d === "U" || car.d === "D";
    return Array.from({ length: car.len }, (_, i) => (vertical ? [car.x, car.y + i] : [car.x + i, car.y]));
  }

  /** The vehicle standing in the way of `car`, or null when it can leave. */
  function gjBlocker(s, car) {
    const [dx, dy] = GJ.step[car.d];
    const taken = new Map();
    s.lot.forEach(other => {
      if (other !== car) gjCells(other).forEach(([x, y]) => taken.set(`${x},${y}`, other));
    });
    let [x, y] = gjCells(car)[dx + dy > 0 ? car.len - 1 : 0];
    for (;;) {
      x += dx;
      y += dy;
      if (x < 0 || y < 0 || x >= GJ.cols || y >= GJ.rows) return null;
      const hit = taken.get(`${x},${y}`);
      if (hit) return hit;
    }
  }

  function gjLeave(s, id) {
    const car = s.lot.find(v => v.id === id);
    const bay = s.bays.indexOf(null);
    if (!car) return "none";
    if (gjBlocker(s, car)) return "blocked";
    if (bay < 0) return "full";
    s.lot.splice(s.lot.indexOf(car), 1);
    s.bays[bay] = car;
    return "ok";
  }

  /** Resolves a single event (one departure or one boarding). */
  function gjStep(s) {
    const full = s.bays.findIndex(car => car && car.pax.length === car.len);
    if (full >= 0) {
      s.bays[full] = null;
      return "depart";
    }
    for (let i = 0; i < s.belt.length; i++) {
      const car = s.bays.find(v => v && v.c === s.belt[i].c);
      if (car) {
        car.pax.push(s.belt.splice(i, 1)[0]);
        if (s.rest.length) s.belt.push(s.rest.shift());
        return "board";
      }
    }
    return null;
  }

  function gjSettle(s) {
    while (gjStep(s));
    return s;
  }

  function gjStatus(s) {
    if (!s.lot.length && s.bays.every(v => !v)) return "won";
    return s.bays.includes(null) ? "play" : "lost";
  }

  // ===== Outweigh: the heavier top cabin goes down and pulls the other one up =====

  const OW = {
    // Levels 2, 3 and 7 of the Salvador chapter. Item: kind, weight, floor (T/B), goal (T/B, * = ballast).
    levels: [
      { cap: 3, par: 1, items: "p1TB p1TB k1T* c2BT" },
      { cap: 2, par: 2, items: "p3TB p2TB p1TB p2BT p1BT" },
      { cap: 2, par: 3, items: "p4TB p2TB p4TB c1TB k3T* p6BT p5BT" }
    ]
  };

  function owNew(levelIndex) {
    const def = OW.levels[levelIndex];
    return {
      level: levelIndex,
      top: "A",
      trips: 0,
      items: def.items.split(" ").map((s, id) => ({ id, kind: s[0], w: +s[1], at: s[2], goal: s[3] }))
    };
  }

  const owFloor = (s, item) => (item.at === "A" || item.at === "B1" ? (item.at === "A") === (s.top === "A") ? "T" : "B" : item.at);
  const owCabAt = (s, floor) => ((floor === "T") === (s.top === "A") ? "A" : "B1");
  const owLoad = (s, cab) => s.items.filter(i => i.at === cab);
  const owWeight = (s, cab) => owLoad(s, cab).reduce((sum, i) => sum + i.w, 0);
  const owWon = s => s.items.every(i => i.goal === "*" || i.at === i.goal);

  function owToggle(s, id) {
    const item = s.items[id];
    const floor = owFloor(s, item);
    if (item.at !== floor) {
      item.at = floor;
      return "out";
    }
    const cab = owCabAt(s, floor);
    if (owLoad(s, cab).length >= OW.levels[s.level].cap) return "full";
    item.at = cab;
    return "in";
  }

  /** Releases the brake. Whoever reaches their floor steps out. */
  function owBrake(s) {
    const high = owCabAt(s, "T");
    const low = owCabAt(s, "B");
    const diff = owWeight(s, high) - owWeight(s, low);
    if (diff <= 0) return diff === 0 ? "tie" : "light";
    s.top = s.top === "A" ? "B" : "A";
    s.trips++;
    return "ok";
  }

  function owArrive(s) {
    s.items.forEach(i => {
      if (i.goal !== "*" && owFloor(s, i) === i.goal) i.at = i.goal;
    });
  }

  /** Fewest trips to finish from here, or -1 when the level can no longer be finished. */
  function owSolve(s) {
    const cap = OW.levels[s.level].cap;
    const { items } = s;
    const start = items.map(i => owFloor(s, i)).join("");
    const done = key => items.every((i, n) => i.goal === "*" || key[n] === i.goal);
    const groups = (key, floor) => {
      const ids = items.map((_, n) => n).filter(n => key[n] === floor);
      let sets = [[]];
      ids.forEach(n => {
        sets = sets.concat(sets.filter(set => set.length < cap).map(set => [...set, n]));
      });
      return sets.map(set => ({ set, w: set.reduce((sum, n) => sum + items[n].w, 0) }));
    };
    const seen = new Set([start]);
    let frontier = [start];
    for (let depth = 0; frontier.length; depth++) {
      if (frontier.some(done)) return depth;
      const next = [];
      frontier.forEach(key => {
        const lows = groups(key, "B");
        groups(key, "T").forEach(high => lows.forEach(low => {
          if (high.w <= low.w) return;
          const floors = [...key];
          high.set.forEach(n => { floors[n] = "B"; });
          low.set.forEach(n => { floors[n] = "T"; });
          const after = floors.join("");
          if (!seen.has(after)) {
            seen.add(after);
            next.push(after);
          }
        }));
      });
      frontier = next;
    }
    return -1;
  }

  // ===== Dominó: a full 2×2 hand. Seat 0 is the player, seat 2 the partner =====

  const DOM_TILES = [];
  for (let a = 0; a <= 6; a++) for (let b = a; b <= 6; b++) DOM_TILES.push([a, b]);

  function shuffled(list, random = Math.random) {
    const out = [...list];
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  function domNew(score = [0, 0], random = Math.random) {
    const deck = shuffled(DOM_TILES.map((_, id) => id), random);
    const hands = [0, 1, 2, 3].map(p => deck.slice(p * 7, p * 7 + 7).sort((x, y) => x - y));
    return {
      hands,
      first: null,
      left: [],
      right: [],
      ends: null,
      by: [null, null],
      turn: hands.findIndex(h => h.includes(27)),
      passes: 0,
      passed: null,
      choosing: null,
      wrong: false,
      score,
      over: null
    };
  }

  /** Ends (0 = left, 1 = right) where a tile fits. The double six always opens the hand. */
  function domFits(s, id) {
    if (!s.ends) return id === 27 ? [1] : [];
    const [a, b] = DOM_TILES[id];
    const fits = [0, 1].filter(e => s.ends[e] === a || s.ends[e] === b);
    return s.ends[0] === s.ends[1] ? fits.slice(1) : fits;
  }

  const domPips = hand => hand.reduce((sum, id) => sum + DOM_TILES[id][0] + DOM_TILES[id][1], 0);

  function domFinish(s, team, how) {
    s.over = { team, how };
    if (team !== null) s.score = s.score.map((n, i) => n + (i === team ? 1 : 0));
  }

  function domPlay(s, id, end) {
    const player = s.turn;
    const [a, b] = DOM_TILES[id];
    s.hands[player].splice(s.hands[player].indexOf(id), 1);
    if (!s.ends) {
      s.first = id;
      s.ends = [a, b];
      s.by = [player, player];
    } else {
      const near = s.ends[end];
      const far = near === a ? b : a;
      (end ? s.right : s.left).push({ id, flipped: near !== a });
      s.ends[end] = far;
      s.by[end] = player;
    }
    s.passes = 0;
    s.passed = null;
    s.choosing = null;
    s.wrong = false;
    if (!s.hands[player].length) domFinish(s, player % 2, "out");
    else s.turn = (player + 1) % 4;
  }

  function domPass(s) {
    s.passed = s.turn;
    s.passes++;
    if (s.passes === 4) {
      const pips = [0, 1].map(t => domPips(s.hands[t]) + domPips(s.hands[t + 2]));
      domFinish(s, pips[0] === pips[1] ? null : pips[0] < pips[1] ? 0 : 1, "locked");
      s.over.pips = pips;
    } else {
      s.turn = (s.turn + 1) % 4;
    }
  }

  /** Picks a move with what that seat can see: its own hand, the table and who played each end. */
  function domChoose(s) {
    const hand = s.hands[s.turn];
    let best = null;
    hand.forEach(id => domFits(s, id).forEach(end => {
      const [a, b] = DOM_TILES[id];
      let value = a + b + (a === b ? 4 : 0);
      if (s.ends) {
        const far = s.ends[end] === a ? b : a;
        const ends = end ? [s.ends[0], far] : [far, s.ends[1]];
        value += 3 * hand.filter(o => o !== id && DOM_TILES[o].some(n => ends.includes(n))).length;
        value += s.by[end] === (s.turn + 2) % 4 ? -4 : 2;
      }
      if (!best || value > best.value) best = { id, end, value };
    }));
    return best;
  }

  /**
   * Places the chain in tile units (a tile is 2×1). The first tile sits in the middle; the right arm
   * snakes downwards and the left arm upwards, so tiles already on the table never move.
   */
  function domLayout(s, halfWidth = 7) {
    if (s.first === null) return [];
    const isDouble = id => DOM_TILES[id][0] === DOM_TILES[id][1];
    const firstDouble = isDouble(s.first);
    const placed = [{ id: s.first, x: 0, y: 0, rot: firstDouble ? 90 : 0 }];
    [[s.right, 1], [s.left, -1]].forEach(([arm, side]) => {
      let dir = side;
      let edge = side * (firstDouble ? 0.5 : 1);
      let y = 0;
      let afterCorner = false;
      arm.forEach(({ id, flipped }) => {
        const turnOver = flipped ? 180 : 0;
        const upright = isDouble(id) && !afterCorner;
        const length = upright ? 1 : 2;
        afterCorner = false;
        if (Math.abs(edge + dir * length) > halfWidth) {
          placed.push({ id, x: edge + dir * 0.5, y: y + side * 0.5, rot: (side > 0 ? 90 : 270) + turnOver });
          edge += dir;
          dir = -dir;
          y += side * 2;
          afterCorner = true;
          return;
        }
        placed.push({
          id,
          x: edge + dir * (length / 2),
          y,
          rot: upright ? 90 : (dir > 0 ? 0 : 180) + turnOver
        });
        edge += dir * length;
      });
    });
    return placed;
  }

  // ===== elect: five weeks, a rival who announces the next stop, 51 votes to win =====

  const EL = {
    weeks: 5,
    rally: 4,
    nearby: 1,
    rival: 4,
    // north, west, centre, highlands, south, coast
    near: [[1, 2, 3], [0, 2, 4], [0, 1, 3, 4, 5], [0, 2, 5], [1, 2, 5], [2, 3, 4]]
  };

  /** The rival goes where one visit takes the most votes away; otherwise, to your narrowest lead. */
  function elTarget(s) {
    let best = 0;
    let bestValue = -Infinity;
    s.votes.forEach((votes, r) => {
      const lead = s.lead[r];
      const value = lead > 0 && lead <= EL.rival ? 100 + votes : lead > 0 ? 50 - lead : lead;
      if (value > bestValue) {
        best = r;
        bestValue = value;
      }
    });
    return best;
  }

  const elVotes = s => s.votes.reduce((sum, v, r) => sum + (s.lead[r] > 0 ? v : 0), 0);

  function elStart(votes, lead) {
    const s = { votes, lead: [...lead], start: [...lead], week: 1, last: null, rivalLast: null };
    s.target = elTarget(s);
    return s;
  }

  function elVisit(s, r) {
    if (s.week > EL.weeks || r === s.last) return false;
    s.lead[r] += EL.rally;
    EL.near[r].forEach(n => { s.lead[n] += EL.nearby; });
    s.lead[s.target] -= EL.rival;
    s.last = r;
    s.rivalLast = s.target;
    s.week++;
    s.target = elTarget(s);
    return true;
  }

  /** Share of all possible itineraries that win. */
  function elWinRate(s) {
    let wins = 0;
    let total = 0;
    (function walk(state) {
      if (state.week > EL.weeks) {
        total++;
        if (elVotes(state) > 50) wins++;
        return;
      }
      for (let r = 0; r < state.votes.length; r++) {
        const next = { ...state, lead: [...state.lead] };
        if (elVisit(next, r)) walk(next);
      }
    })(s);
    return wins / total;
  }

  /** Draws maps until one is winnable but not by accident. */
  function elNew(random = Math.random) {
    for (;;) {
      const votes = shuffled([24, 20, 18, 15, 13, 10], random);
      const lead = votes.map(() => Math.floor(random() * 10) - 7);
      const s = elStart(votes, lead);
      if (elVotes(s) > 40) continue;
      const rate = elWinRate(s);
      if (rate >= 0.04 && rate <= 0.15) return s;
    }
  }

  // ===== Text =====

  const TEXT = {
    pt: {
      level: (n, total) => `Fase ${n} de ${total}`,
      undo: "Desfazer",
      restart: "Recomeçar",
      next: "Próxima fase",
      again: "Jogar de novo",
      full: "Jogo completo",
      gj: {
        colors: { R: "vermelho", Y: "amarelo", B: "azul", G: "verde" },
        dirs: { R: "para a direita", L: "para a esquerda", U: "para cima", D: "para baixo" },
        car: (c, d) => `Carro ${c}, saída ${d}`,
        bus: (c, d) => `Ônibus ${c}, saída ${d}`,
        bay: "vaga",
        queue: n => `Fila: ${n}`,
        start: [
          "Toque num veículo com a saída livre. Ele para na vaga e embarca a cor dele.",
          "Os cinco da frente podem embarcar. Veja quais cores vêm primeiro.",
          "Pátio cheio: vaga ocupada pela cor errada trava tudo."
        ],
        play: "Quem sai agora?",
        blocked: "Tem veículo no caminho.",
        full: "Vagas cheias.",
        lost: "Travou: vagas cheias e ninguém para embarcar.",
        won: "Pátio liberado!",
        done: "Pátio liberado! O completo tem mais de 100 níveis."
      },
      ow: {
        kinds: { p: "Passageiro", c: "Carga", k: "Lastro" },
        item: (kind, w, goal, inside) => `${kind}, peso ${w}${goal === "*" ? "" : goal === "T" ? ", quer subir" : ", quer descer"}${inside ? ", na cabine" : ""}`,
        weight: w => `peso ${w}`,
        ideal: par => `Ideal: ${par} ${par === 1 ? "viagem" : "viagens"}`,
        trips: (n, par) => `${n} ${n === 1 ? "viagem" : "viagens"} (ideal ${par})`,
        floors: ["Cidade Alta", "Cidade Baixa"],
        brake: "Soltar o freio",
        start: [
          "Toque para embarcar. A cabine de cima só desce se pesar mais que a de baixo.",
          "Duas viagens. Guarde peso para a segunda.",
          "O lastro (ferro) não tem destino: use como peso onde precisar."
        ],
        play: "Monte a próxima viagem.",
        tie: w => `Empate: ${w} a ${w}. Falta peso em cima.`,
        light: (a, b) => `Em cima ${a}, embaixo ${b}. A de cima precisa pesar mais.`,
        full: n => `Só cabem ${n} por cabine.`,
        dead: "Daqui não fecha mais. Desfaça a viagem.",
        won: "Todo mundo no andar certo!",
        par: "Menor número de viagens possível!",
        done: "Todos no lugar! O completo tem 120 fases."
      },
      dom: {
        seats: ["Você", "Rival à direita", "Parceiro", "Rival à esquerda"],
        short: ["Você", "Rival", "Parceiro", "Rival"],
        score: (a, b) => `Nós ${a} × ${b} Eles`,
        deal: "Nova mão",
        tile: (a, b) => `Pedra ${a} e ${b}`,
        open: "Você tem o 6|6: ele abre a mesa.",
        yourTurn: (a, b) => (a === b ? `Sua vez. Só entra ${a}.` : `Sua vez. Pontas: ${a} e ${b}.`),
        wrong: (a, b) => (a === b ? `Não casa. Só entra ${a}.` : `Não casa. As pontas são ${a} e ${b}.`),
        choose: "Em qual ponta?",
        end: n => `Ponta ${n}`,
        waiting: name => `Vez de: ${name}.`,
        youPass: "Você não tem pedra e passa.",
        passed: name => `${name} passou.`,
        out: ["Você bateu! Ponto da sua dupla.", "O rival bateu.", "Seu parceiro bateu! Ponto da sua dupla.", "O rival bateu."],
        locked: (us, them) => `Mesa fechada: ${us} pontos na mão contra ${them} deles. `,
        lockedEnd: { 0: "Vocês ganham.", 1: "Eles ganham.", null: "Empate." }
      },
      el: {
        regions: ["Norte", "Oeste", "Centro", "Serra", "Sul", "Costa"],
        week: (n, total) => `Semana ${n} de ${total}`,
        finished: "Apuração",
        votes: v => `${v} votos`,
        region: (name, lead, votes) => `${name}: ${votes} votos, vantagem ${lead}`,
        rival: "rival",
        start: name => `Comício: +4 na região e +1 nas vizinhas. O rival vai tirar 4 em: ${name}.`,
        play: name => `Próxima parada do rival: ${name}. Onde é o comício?`,
        same: "Você acabou de sair daí. Escolha outra região.",
        bar: v => `Seus votos: ${v} de 100`,
        goal: "51 elege",
        won: v => `Eleito com ${v} dos 100 votos!`,
        lost: v => `${v} votos. ${51 - v === 1 ? "Faltou 1" : `Faltaram ${51 - v}`}. Todo mapa tem saída.`,
        retry: "Tentar de novo",
        fresh: "Novo mapa"
      }
    },
    en: {
      level: (n, total) => `Level ${n} of ${total}`,
      undo: "Undo",
      restart: "Restart",
      next: "Next level",
      again: "Play again",
      full: "Full game",
      gj: {
        colors: { R: "Red", Y: "Yellow", B: "Blue", G: "Green" },
        dirs: { R: "right", L: "left", U: "up", D: "down" },
        car: (c, d) => `${c} car, exits ${d}`,
        bus: (c, d) => `${c} bus, exits ${d}`,
        bay: "bay",
        queue: n => `Queue: ${n}`,
        start: [
          "Tap a vehicle with a clear way out. It parks in a bay and boards its color.",
          "The first five in line can board. Check which colors come first.",
          "Full lot: a bay taken by the wrong color jams everything."
        ],
        play: "Who leaves now?",
        blocked: "Another vehicle is in the way.",
        full: "The bays are full.",
        lost: "Jammed: full bays and nobody to board.",
        won: "Lot cleared!",
        done: "Lot cleared! The full game has over 100 levels."
      },
      ow: {
        kinds: { p: "Passenger", c: "Cargo", k: "Ballast" },
        item: (kind, w, goal, inside) => `${kind}, weight ${w}${goal === "*" ? "" : goal === "T" ? ", going up" : ", going down"}${inside ? ", in the cabin" : ""}`,
        weight: w => `weight ${w}`,
        ideal: par => `Par: ${par} ${par === 1 ? "trip" : "trips"}`,
        trips: (n, par) => `${n} ${n === 1 ? "trip" : "trips"} (par ${par})`,
        floors: ["Upper City", "Lower City"],
        brake: "Release brake",
        start: [
          "Tap to board. The top cabin only goes down if it outweighs the bottom one.",
          "Two trips. Save some weight for the second.",
          "Ballast (iron) has no destination: use it as weight where you need it."
        ],
        play: "Set up the next trip.",
        tie: w => `Tie: ${w} to ${w}. The top needs more weight.`,
        light: (a, b) => `Top ${a}, bottom ${b}. The top one must be heavier.`,
        full: n => `Only ${n} fit in a cabin.`,
        dead: "It can't be finished from here. Undo the trip.",
        won: "Everyone is on the right floor!",
        par: "Fewest trips possible!",
        done: "Everyone is home! The full game has 120 levels."
      },
      dom: {
        seats: ["You", "Rival on the right", "Partner", "Rival on the left"],
        short: ["You", "Rival", "Partner", "Rival"],
        score: (a, b) => `Us ${a} × ${b} Them`,
        deal: "New hand",
        tile: (a, b) => `Tile ${a} and ${b}`,
        open: "You hold the 6|6: it opens the table.",
        yourTurn: (a, b) => (a === b ? `Your turn. Only ${a} fits.` : `Your turn. Open ends: ${a} and ${b}.`),
        wrong: (a, b) => (a === b ? `No match. Only ${a} fits.` : `No match. The ends are ${a} and ${b}.`),
        choose: "On which end?",
        end: n => `End ${n}`,
        waiting: name => `${name} to play.`,
        youPass: "You have no match and pass.",
        passed: name => `${name} passed.`,
        out: ["You went out! Point for your team.", "A rival went out.", "Your partner went out! Point for your team.", "A rival went out."],
        locked: (us, them) => `Table locked: ${us} pips in your team's hands, ${them} in theirs. `,
        lockedEnd: { 0: "You win.", 1: "They win.", null: "Draw." }
      },
      el: {
        regions: ["North", "West", "Centre", "Hills", "South", "Coast"],
        week: (n, total) => `Week ${n} of ${total}`,
        finished: "Results",
        votes: v => `${v} votes`,
        region: (name, lead, votes) => `${name}: ${votes} votes, lead ${lead}`,
        rival: "rival",
        start: name => `A rally gives +4 there and +1 next door. The rival will take 4 in: ${name}.`,
        play: name => `Rival's next stop: ${name}. Where do you rally?`,
        same: "You just left that region. Pick another one.",
        bar: v => `Your votes: ${v} of 100`,
        goal: "51 wins",
        won: v => `Elected with ${v} of 100 votes!`,
        lost: v => `${v} votes, ${51 - v} short. Every map can be won.`,
        retry: "Try again",
        fresh: "New map"
      }
    }
  };

  // ===== Drawing =====

  const PAINT = {
    R: { body: "#E5483F", dark: "#B22F28" },
    Y: { body: "#F5C431", dark: "#C2930F" },
    B: { body: "#2E7CE0", dark: "#1D57A6" },
    G: { body: "#34B25A", dark: "#1F7F3D" }
  };

  // One shape per color, so the queue reads without telling colors apart.
  const SHAPE = {
    R: '<path d="M0 -5 L5 4 L-5 4 Z"/>',
    Y: '<circle r="4.4"/>',
    B: '<rect x="-4" y="-4" width="8" height="8" rx="1"/>',
    G: '<path d="M0 -5.6 L5 0 L0 5.6 L-5 0 Z"/>'
  };

  function paxSvg(c, small) {
    return small
      ? `<svg viewBox="-6 -6 12 12" fill="${PAINT[c].body}">${SHAPE[c]}</svg>`
      : `<svg viewBox="-10 -10 20 20"><circle r="9.5" fill="${PAINT[c].body}"/><g fill="#FFFDF5">${SHAPE[c]}</g></svg>`;
  }

  function carSvg(car, parked) {
    const w = car.len * 30;
    const p = PAINT[car.c];
    return `<svg viewBox="0 0 ${w} 30">
      <rect x="1.5" y="4" width="${w - 3}" height="24" rx="7" fill="${p.dark}"/>
      <rect x="1.5" y="2" width="${w - 3}" height="24" rx="7" fill="${p.body}"/>
      <rect x="${w - 13}" y="5" width="6" height="18" rx="2.5" fill="#1B242F" opacity="0.72"/>
      ${parked ? "" : `<path d="M${w - 26} 9 l6 5 l-6 5" fill="none" stroke="#FFFDF5" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      <g transform="translate(14 14)" fill="#FFFDF5">${SHAPE[car.c]}</g>`}
    </svg>`;
  }

  function itemSvg({ kind, w, goal }) {
    const fill = goal === "*" ? "#4B4641" : goal === "T" ? "#2E6E52" : "#B96B1E";
    const body = {
      p: `<circle cx="17" cy="8" r="6.5" fill="${fill}"/><path d="M3 38 V25 a10 10 0 0 1 10 -10 h8 a10 10 0 0 1 10 10 V38 Z" fill="${fill}"/>`,
      c: `<path d="M12 12 V8 h10 v4" fill="none" stroke="${fill}" stroke-width="3"/><rect x="2" y="11" width="30" height="27" rx="4" fill="${fill}"/>`,
      k: `<path d="M12 14 a5 5 0 0 1 10 0" fill="none" stroke="${fill}" stroke-width="3.5"/><path d="M8 13 h18 l6 25 h-30 Z" fill="${fill}"/>`
    }[kind];
    const arrow = goal === "*" ? "" : `<path d="${goal === "T" ? "M25.5 23 l4 5 h-2.5 v5 h-3 v-5 h-2.5 Z" : "M25.5 33 l4 -5 h-2.5 v-5 h-3 v5 h-2.5 Z"}" fill="#FFF0BF"/>`;
    return `<svg viewBox="0 0 34 39">${body}<text x="${arrow ? 13 : 17}" y="34" text-anchor="middle">${w}</text>${arrow}</svg>`;
  }

  const PIPS = {
    0: [],
    1: [[0, 0]],
    2: [[-1, -1], [1, 1]],
    3: [[-1, -1], [0, 0], [1, 1]],
    4: [[-1, -1], [1, -1], [-1, 1], [1, 1]],
    5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]],
    6: [[-1, -1], [0, -1], [1, -1], [-1, 1], [0, 1], [1, 1]]
  };

  function tileSvg(id) {
    const half = (n, cx) => PIPS[n].map(([x, y]) => `<circle cx="${cx + x * 5.2}" cy="${10 + y * 5.2}" r="2.1"/>`).join("");
    const [a, b] = DOM_TILES[id];
    return `<svg viewBox="0 0 40 20">
      <rect x="0.5" y="0.5" width="39" height="19" rx="3.5" fill="#FBF4E4" stroke="#BFAF8C"/>
      <path d="M20 3.5 V16.5" stroke="#BFAF8C"/>
      <g fill="#2E231D">${half(a, 10)}${half(b, 30)}</g>
    </svg>`;
  }

  const MAP = [
    { d: "M70 8 L160 3 L240 12 L205 60 L118 60 Z", at: [158, 30] },
    { d: "M70 8 L118 60 L105 110 L14 96 L20 40 Z", at: [66, 62] },
    { d: "M118 60 L205 60 L212 108 L105 110 Z", at: [160, 82] },
    { d: "M240 12 L304 44 L314 98 L212 108 L205 60 Z", at: [260, 64] },
    { d: "M14 96 L105 110 L160 109 L150 164 L46 150 Z", at: [94, 130] },
    { d: "M160 109 L212 108 L314 98 L278 146 L150 164 Z", at: [220, 128] }
  ];

  const signed = n => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : "0");
  const button = (act, label, extra = "") => `<button type="button" class="mini-btn" data-act="${act}" ${extra}>${label}</button>`;
  const link = (act, label, extra = "") => `<button type="button" class="mini-link" data-act="${act}" ${extra}>${label}</button>`;

  function frame(kind, hud, board, message, actions = "") {
    return `<div class="mini mini-${kind}">
      <div class="mini-hud">${hud}</div>
      ${board}
      <div class="mini-foot"><p class="mini-msg" role="status">${message}</p>${actions}</div>
    </div>`;
  }

  /** Button after a level: the next one or, at the end of the demo, the full game. */
  function levelEnd(t, index, total) {
    if (index + 1 < total) return button("next", t.next, "data-pick");
    return stage.playUrl ? `<a class="mini-btn" href="${stage.playUrl}" target="_blank" rel="noopener">${t.full}</a>` : "";
  }

  // ===== Stage: one demo on screen at a time; each keeps its state when the player leaves =====

  let stage = null;
  let timer = 0;
  let selected = null;
  const reducedMotion = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };

  function later(fn, ms) {
    clearTimeout(timer);
    timer = setTimeout(fn, ms);
  }

  const GAMES = {
    gatejam: {
      state: null,
      init() { this.load(0); },
      load(level) {
        this.state = gjNew(level);
        this.history = [];
        this.note = "start";
      },
      view(t) {
        const s = this.state;
        const g = t.gj;
        const status = gjStatus(s);
        const total = GJ.levels.length;
        const busy = this.busy();
        const pct = (n, of) => `${(n / of) * 100}%`;
        const cars = s.lot.map(car => {
          const vertical = car.d === "U" || car.d === "D";
          const cx = car.x + (vertical ? 0.5 : car.len / 2);
          const cy = car.y + (vertical ? car.len / 2 : 0.5);
          const name = (car.len > 2 ? g.bus : g.car)(g.colors[car.c], g.dirs[car.d]);
          return `<button type="button" class="gj-car" data-pick data-act="car:${car.id}" data-flip="car${car.id}" data-rot="${GJ.angle[car.d]}" aria-label="${name}"
            style="--rot:${GJ.angle[car.d]};left:${pct(cx, GJ.cols)};top:${pct(cy, GJ.rows)};width:${pct(car.len, GJ.cols)};height:${pct(1, GJ.rows)};">${carSvg(car)}</button>`;
        }).join("");
        const bays = s.bays.map((car, i) => `<div class="gj-bay" data-label="${g.bay} ${i + 1}">${car ? `
          <div class="gj-parked" data-flip="car${car.id}" data-rot="0" data-exit="right" style="width:${car.len * 28}px;">${carSvg(car, true)}
            <div class="gj-seats">${Array.from({ length: car.len }, (_, n) => `<span class="gj-seat">${car.pax[n] ? `<i data-flip="pax${car.pax[n].id}">${paxSvg(car.c)}</i>` : `<svg viewBox="-10 -10 20 20" fill="#FFFDF5">${SHAPE[car.c]}</svg>`}</span>`).join("")}</div>
          </div>` : ""}</div>`).join("");
        const queue = `<div class="gj-queue">
          <div class="gj-belt">${s.belt.map(p => `<i data-flip="pax${p.id}">${paxSvg(p.c)}</i>`).join("")}</div>
          <div class="gj-rest">${s.rest.map(p => `<i data-flip="pax${p.id}">${paxSvg(p.c, true)}</i>`).join("")}</div>
        </div>`;
        const won = status === "won";
        const lost = status === "lost" && !busy;
        const message = won ? (s.level + 1 < total ? g.won : g.done) : lost ? g.lost : this.note === "start" ? g.start[s.level] : g[this.note];
        const actions = won ? levelEnd(t, s.level, total) : lost ? button("undo", t.undo, "data-pick") : "";
        const tools = won ? (s.level + 1 < total ? "" : link("first", t.again, "data-pick"))
          : this.history.length ? (lost ? "" : link("undo", t.undo)) + link("restart", t.restart) : "";
        return frame("gatejam",
          `<span>${t.level(s.level + 1, total)}</span><span class="mini-tools">${tools}</span>`,
          `${queue}<div class="gj-bays">${bays}</div><div class="gj-yard"><div class="gj-lot">${cars}</div></div>`,
          message, actions);
      },
      busy() { return gjStep(clone(this.state)) !== null; },
      act(name, id) {
        if (name === "next") this.load(this.state.level + 1);
        else if (name === "first") this.load(0);
        else if (name === "restart") this.load(this.state.level);
        else if (name === "undo") {
          clearTimeout(timer);
          this.state = this.history.pop();
          this.note = "play";
        } else {
          gjSettle(this.state);
          const before = clone(this.state);
          const result = gjLeave(this.state, +id);
          this.note = result === "ok" ? "play" : result;
          if (result === "ok") {
            this.history.push(before);
            stage.sfx("cart");
            paint();
            this.resume(340);
          } else {
            stage.sfx("bad");
            paint();
            nudge(`car${id}`);
          }
          return;
        }
        stage.sfx("click");
        paint();
      },
      resume(wait = 130) {
        if (!this.busy()) return;
        const departing = this.state.bays.some(car => car && car.pax.length === car.len);
        later(() => {
          const event = gjStep(this.state);
          const status = gjStatus(this.state);
          const lost = status === "lost" && !this.busy();
          stage.sfx(status === "won" ? "win" : lost ? "bad" : event === "depart" ? "good" : "click");
          paint();
          this.resume();
        }, departing ? 300 : wait);
      }
    },

    outweigh: {
      state: null,
      init() { this.load(0); },
      load(level) {
        this.state = owNew(level);
        this.history = [];
        this.note = null;
        this.moving = false;
        this.dead = false;
      },
      view(t) {
        const s = this.state;
        const g = t.ow;
        const def = OW.levels[s.level];
        const total = OW.levels.length;
        const won = !this.moving && owWon(s);
        const cabs = ["A", "B1"].map((cab, i) => {
          const high = owCabAt(s, "T") === cab;
          return `<div class="ow-cab ${high ? "high" : "low"} col${i}" data-flip="cab${cab}"><span>${g.weight(owWeight(s, cab))}</span></div>`;
        }).join("");
        const slots = {};
        const items = s.items.map(item => {
          const floor = owFloor(s, item);
          const inside = item.at !== floor;
          const slot = slots[item.at] = (slots[item.at] ?? -1) + 1;
          const perRow = inside ? 2 : 3;
          const place = inside ? `cab${item.at === "A" ? 0 : 1}` : "floor";
          const arrived = !inside && item.goal === floor;
          return `<button type="button" class="ow-item ${place} ${floor === "T" ? "high" : "low"} ${arrived ? "arrived" : ""}" data-pick data-act="item:${item.id}" data-flip="item${item.id}"
            style="--col:${slot % perRow};--row:${Math.floor(slot / perRow)};" aria-label="${g.item(g.kinds[item.kind], item.w, item.goal, inside)}">${itemSvg(item)}</button>`;
        }).join("");
        const note = this.note;
        const message = won
          ? (s.level + 1 < total ? (s.trips === def.par ? g.par : g.won) : g.done)
          : this.dead ? g.dead
          : !note ? (s.trips ? g.play : g.start[s.level])
          : note.kind === "tie" ? g.tie(note.a) : note.kind === "light" ? g.light(note.a, note.b) : g.full(def.cap);
        const actions = won ? levelEnd(t, s.level, total)
          : this.dead ? button("undo", t.undo, "data-pick")
          : button("brake", g.brake, "data-pick");
        const tools = won ? (s.level + 1 < total ? "" : link("first", t.again, "data-pick"))
          : this.history.length ? (this.dead ? "" : link("undo", t.undo)) + link("restart", t.restart) : "";
        return frame("outweigh",
          tools ? `<span>${g.trips(s.trips, def.par)}</span><span class="mini-tools">${tools}</span>`
            : `<span>${t.level(s.level + 1, total)}</span><span>${won ? g.trips(s.trips, def.par) : g.ideal(def.par)}</span>`,
          `<div class="ow-board">
            <div class="ow-floor high"><span>${g.floors[0]}</span></div><div class="ow-floor low"><span>${g.floors[1]}</span></div>
            <div class="ow-shaft col0"></div><div class="ow-shaft col1"></div>
            ${cabs}<div class="ow-beam"></div>${items}
          </div>`,
          message, actions);
      },
      act(name, id) {
        const s = this.state;
        if (this.moving) return;
        this.note = null;
        if (name === "next") this.load(s.level + 1);
        else if (name === "first") this.load(0);
        else if (name === "restart") this.load(s.level);
        else if (name === "undo") {
          this.state = this.history.pop();
          this.dead = false;
        } else if (name === "brake") {
          const before = clone(s);
          const [a, b] = ["T", "B"].map(f => owWeight(s, owCabAt(s, f)));
          const result = owBrake(s);
          if (result !== "ok") {
            this.note = { kind: result, a, b };
            stage.sfx("bad");
            paint();
            nudge("cabA", "y");
            nudge("cabB1", "y");
            return;
          }
          this.history.push(before);
          this.moving = true;
          stage.sfx("transition");
          paint(620);
          this.resume();
          return;
        } else {
          if (owWon(s)) return;
          const result = owToggle(s, +id);
          if (result === "full") this.note = { kind: "full" };
          stage.sfx(result === "full" ? "bad" : result === "in" ? "good" : "click");
          paint();
          return;
        }
        stage.sfx("click");
        paint();
      },
      resume() {
        if (!this.moving) return;
        later(() => {
          owArrive(this.state);
          this.moving = false;
          this.dead = !owWon(this.state) && owSolve(this.state) < 0;
          stage.sfx(owWon(this.state) ? "win" : this.dead ? "bad" : "good");
          paint();
        }, reducedMotion.matches ? 60 : 660);
      }
    },

    domino: {
      state: null,
      init() { this.state = domNew(); },
      view(t) {
        const s = this.state;
        const g = t.dom;
        const yours = s.turn === 0 && !s.over;
        const fits = yours ? s.hands[0].filter(id => domFits(s, id).length) : [];
        const seats = [3, 2, 1].map(p => `<div class="dom-seat ${!s.over && s.turn === p ? "active" : ""}" data-flip="seat${p}">
          <span>${g.short[p]}</span><b aria-label="${s.hands[p].length}">${"<i></i>".repeat(s.hands[p].length)}</b></div>`).join("");

        const placed = domLayout(s);
        const { width, height } = stage.table;
        const top = Math.min(-1, ...placed.map(p => p.y - 1));
        const bottom = Math.max(1, ...placed.map(p => p.y + 1));
        const unit = Math.min(width / 14.4, height / (bottom - top + 0.4), 22);
        const chain = placed.map(p => `<div class="dom-tile" data-flip="tile${p.id}" data-rot="${p.rot % 360}" data-from="seat${s.lastSeat}"
          style="--rot:${p.rot};left:${width / 2 + p.x * unit}px;top:${height / 2 + (p.y - (top + bottom) / 2) * unit}px;width:${unit * 2}px;height:${unit}px;">${tileSvg(p.id)}</div>`).join("");

        const hand = s.hands[0].map(id => {
          const can = fits.includes(id);
          const [a, b] = DOM_TILES[id];
          return `<button type="button" class="dom-card ${can ? "can" : ""} ${s.choosing === id ? "chosen" : ""}" ${can && s.choosing === null ? "data-pick" : ""} data-act="tile:${id}" aria-label="${g.tile(a, b)}">
            <div class="dom-tile" data-flip="tile${id}" data-rot="90" style="--rot:90;">${tileSvg(id)}</div></button>`;
        }).join("");

        let message;
        let actions = "";
        if (s.over) {
          message = s.over.how === "out" ? g.out[s.turn] : g.locked(...s.over.pips) + g.lockedEnd[s.over.team];
          actions = button("deal", g.deal, "data-pick");
        } else if (s.choosing !== null) {
          message = g.choose;
          actions = `<span class="mini-actions">${[0, 1].map(e => button(`end:${e}`, g.end(s.ends[e]), "data-pick")).join("")}</span>`;
        } else if (yours) {
          message = !s.ends ? g.open : !fits.length ? g.youPass : (s.wrong ? g.wrong : g.yourTurn)(...s.ends);
        } else {
          message = `${s.passed !== null ? `${g.passed(g.short[s.passed])} ` : ""}${g.waiting(g.seats[s.turn])}`;
        }
        return frame("domino",
          `<span>${g.score(...s.score)}</span><span class="mini-tools">${s.first !== null && !s.over ? link("deal", g.deal) : ""}</span>`,
          `<div class="dom-seats">${seats}</div><div class="dom-table" style="height:${height}px;">${chain}</div><div class="dom-hand ${yours ? "playing" : ""}">${hand}</div>`,
          message, actions);
      },
      act(name, value) {
        const s = this.state;
        if (name === "deal") {
          this.state = domNew(s.score);
          stage.sfx("cart");
        } else if (s.over || s.turn !== 0) {
          return;
        } else if (name === "end") {
          this.play(s.choosing, +value);
          return;
        } else {
          const id = +value;
          const ends = domFits(s, id);
          if (ends.length === 1) {
            this.play(id, ends[0]);
            return;
          }
          s.choosing = ends.length && s.choosing !== id ? id : null;
          s.wrong = !ends.length && s.ends !== null;
          stage.sfx(ends.length ? "click" : "bad");
        }
        paint();
        this.resume();
      },
      play(id, end) {
        const s = this.state;
        s.lastSeat = s.turn;
        domPlay(s, id, end);
        stage.sfx(s.over ? (s.over.team === 0 ? "win" : "bad") : "domino");
        paint();
        this.resume();
      },
      resume() {
        const s = this.state;
        if (s.over) return;
        const move = domChoose(s);
        if (s.turn === 0 && move) return;
        later(() => {
          if (move) {
            this.play(move.id, move.end);
            return;
          }
          domPass(s);
          stage.sfx(s.over ? (s.over.team === 0 ? "win" : "bad") : "click");
          paint();
          this.resume();
        }, move ? 850 : 1100);
      }
    },

    elect: {
      state: null,
      init() { this.state = elNew(); },
      view(t) {
        const s = this.state;
        const g = t.el;
        const over = s.week > EL.weeks;
        const votes = elVotes(s);
        const won = votes > 50;
        const regions = MAP.map((m, r) => {
          const lead = s.lead[r];
          const mine = lead > 0;
          const strong = Math.abs(lead) > 4;
          const fill = mine ? (strong ? "#235840" : "#3E8A68") : lead === 0 ? "#EFE3C6" : strong ? "#D98C2B" : "#EBC78E";
          const [x, y] = m.at;
          const resting = !over && r === s.last;
          return `<g class="el-region ${resting ? "resting" : ""}" fill="${mine ? "#FFFDF5" : "#2E231D"}" ${over ? "" : `role="button" tabindex="0" ${resting ? "" : "data-pick"} data-act="visit:${r}"`} aria-label="${g.region(g.regions[r], signed(lead), s.votes[r])}">
            <path class="el-land" d="${m.d}" fill="${fill}"/>
            <text x="${x}" y="${y}">${g.regions[r]} <tspan class="el-lead">${signed(lead)}</tspan></text>
            <text class="el-votes" x="${x}" y="${y + 13}">${g.votes(s.votes[r])}</text>
          </g>`;
        }).join("");
        const [tx, ty] = MAP[s.target].at;
        const rival = over ? "" : `<g class="el-rival" transform="translate(${tx} ${ty - 21})"><rect x="-19" y="-8" width="38" height="14" rx="4"/><text y="3">${g.rival}</text></g>`;
        const message = over ? (won ? g.won : g.lost)(votes)
          : this.same ? g.same
          : (s.week === 1 ? g.start : g.play)(g.regions[s.target]);
        const actions = !over ? "" : won ? button("fresh", g.fresh, "data-pick")
          : button("retry", g.retry, "data-pick");
        const tools = over ? (won ? "" : link("fresh", g.fresh, "data-pick")) : s.week > 1 ? link("retry", t.restart) : "";
        return frame("elect",
          `<span>${over ? g.finished : g.week(s.week, EL.weeks)}</span><span class="mini-tools">${tools}</span>`,
          `<svg class="el-map" viewBox="0 0 328 168" role="group">${regions}${rival}</svg>
          <div class="el-count"><span>${g.bar(votes)}</span><span>${g.goal}</span></div>
          <div class="el-bar"><div style="width:${votes}%;background:${won ? "#2E6E52" : "#D98C2B"};"></div><i></i></div>`,
          message, actions);
      },
      act(name, value) {
        this.same = false;
        if (name === "fresh") this.state = elNew();
        else if (name === "retry") this.state = elStart(this.state.votes, this.state.start);
        else if (!elVisit(this.state, +value)) {
          this.same = true;
          stage.sfx("bad");
          paint();
          return;
        } else {
          const over = this.state.week > EL.weeks;
          stage.sfx(!over ? "good" : elVotes(this.state) > 50 ? "win" : "bad");
          paint();
          return;
        }
        stage.sfx("click");
        paint();
      },
      resume() {}
    }
  };

  const text = () => TEXT[stage.lang] || TEXT.pt;

  const center = node => {
    const r = node.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: node.offsetWidth, rot: +(node.dataset.rot || 0), node };
  };

  /** Redraws the screen and slides every piece from where it was to where it is now. */
  function paint(duration = 320) {
    const { el, id } = stage;
    const active = el.contains(document.activeElement) ? document.activeElement.dataset.act : null;
    const before = new Map();
    el.querySelectorAll("[data-flip]").forEach(node => before.set(node.dataset.flip, center(node)));

    el.innerHTML = GAMES[id].view(text());
    markSelected();
    if (active) {
      const again = el.querySelector(`[data-act="${active}"]`) || el.querySelector(".mini-foot [data-act]");
      if (again) again.focus({ preventScroll: true });
    }
    if (reducedMotion.matches || !el.animate) return;

    const timing = { duration, easing: "cubic-bezier(0.3, 0.8, 0.3, 1)" };
    el.querySelectorAll("[data-flip]").forEach(node => {
      const key = node.dataset.flip;
      const old = before.get(key) || (before.size ? before.get(node.dataset.from) : null);
      before.delete(key);
      if (!old) return;
      const now = center(node);
      const dx = old.x - now.x;
      const dy = old.y - now.y;
      const turn = ((old.rot - now.rot + 540) % 360) - 180;
      if (Math.abs(dx) + Math.abs(dy) < 1 && !turn) return;
      const rest = node.dataset.rot === undefined ? "" : "translate(-50%, -50%) ";
      const size = old.node.dataset.flip === key && now.w ? old.w / now.w : 1;
      node.animate([
        { transform: `translate(${dx}px, ${dy}px) ${rest}rotate(${now.rot + turn}deg) scale(${size})` },
        { transform: `translate(0px, 0px) ${rest}rotate(${now.rot}deg) scale(1)` }
      ], timing);
    });

    // Vehicles that departed are no longer in the state: send a copy off the screen.
    const box = el.getBoundingClientRect();
    before.forEach(old => {
      if (old.node.dataset.exit !== "right") return;
      const ghost = old.node;
      ghost.removeAttribute("data-flip");
      ghost.classList.add("mini-ghost");
      ghost.style.left = `${old.x - box.left}px`;
      ghost.style.top = `${old.y - box.top}px`;
      el.appendChild(ghost);
      ghost.animate([
        { transform: "translate(0px, 0px) translate(-50%, -50%)" },
        { transform: `translate(${box.width}px, 0px) translate(-50%, -50%)` }
      ], { duration: 420, easing: "ease-in" }).onfinish = () => ghost.remove();
    });
  }

  /** Short shake for a move that is not allowed. */
  function nudge(key, axis = "x") {
    const node = stage.el.querySelector(`[data-flip="${key}"]`);
    if (!node || reducedMotion.matches || !node.animate) return;
    const rot = +(node.dataset.rot || 0);
    const rest = node.dataset.rot === undefined ? "" : `translate(-50%, -50%) rotate(${rot}deg) `;
    const at = n => ({ transform: `${rest}translate${axis.toUpperCase()}(${n}px)` });
    node.animate([at(0), at(5), at(-3), at(0)], { duration: 220, easing: "ease-out" });
  }

  function picks() {
    return [...stage.el.querySelectorAll("[data-pick]")];
  }

  function markSelected() {
    picks().forEach(node => node.classList.toggle("selected", node.dataset.act === selected));
  }

  function act(name) {
    const [verb, value] = name.split(":");
    GAMES[stage.id].act(verb, value);
  }

  function onClick(ev) {
    const target = ev.target.closest("[data-act]");
    if (!target) return;
    selected = null;
    markSelected();
    act(target.dataset.act);
  }

  // Map regions are SVG groups, which do not click themselves on Enter or Space.
  function onKeydown(ev) {
    if ((ev.key === "Enter" || ev.key === " ") && ev.target.matches("g[data-act]")) {
      ev.preventDefault();
      act(ev.target.dataset.act);
    }
  }

  /** Room left for the domino table once the fixed rows of the screen are placed (see styles.css). */
  function measure() {
    stage.table = { width: stage.el.clientWidth - 20, height: stage.el.clientHeight - 192 };
  }

  window.LicuriMini = {
    core: { GJ, gjNew, gjBlocker, gjLeave, gjSettle, gjStatus, OW, owNew, owToggle, owBrake, owArrive, owWon, owSolve, DOM_TILES, domNew, domFits, domPlay, domPass, domChoose, domLayout, EL, elNew, elStart, elVisit, elVotes, elWinRate },

    has: id => id in GAMES,

    mount(el, id, { lang, sfx, playUrl }) {
      this.unmount();
      if (!stage || stage.id !== id) selected = null;
      stage = { el, id, lang, sfx, playUrl };
      if (!GAMES[id].state) GAMES[id].init();
      el.addEventListener("click", onClick);
      el.addEventListener("keydown", onKeydown);
      measure();
      paint();
      GAMES[id].resume();
      if (window.ResizeObserver) {
        let width = el.clientWidth;
        stage.observer = new ResizeObserver(() => {
          if (!stage || el.clientWidth === width) return;
          width = el.clientWidth;
          measure();
          paint(1);
        });
        stage.observer.observe(el);
      }
    },

    unmount() {
      clearTimeout(timer);
      if (stage && stage.observer) stage.observer.disconnect();
    },

    /** Console buttons: B walks through what can be played, A confirms. */
    press(key) {
      const list = picks();
      if (!list.length) return;
      const index = list.findIndex(node => node.dataset.act === selected);
      if (key === "a" && index >= 0) {
        act(selected);
        return;
      }
      selected = list[(index + 1) % list.length].dataset.act;
      markSelected();
      stage.sfx("click");
    }
  };
})();
