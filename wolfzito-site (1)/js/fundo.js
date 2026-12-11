/* Fundo: sakura, vento e pétalas com física. Usa o objeto CONFIG (js/config.js). */
(function () {
  const cv = document.getElementById("fundo");
  const ctx = cv.getContext("2d");
  const reduzir = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let W = 0, H = 0, dpr = 1, sky, ground;
  let petals = [], nodes = [], blossoms = [];
  let mx = -9999, my = -9999, mvx = 0, mvy = 0, lastMt = 0;
  let time = 0, last = 0, gust = 0, nextGust = 4, wind = 0;
  const R = CONFIG.raioRato, R0 = R * 0.45;
  const CORES = ["#ffc9d9", "#ffb3cb", "#ffe1ea", "#f7a1bd"];
  const FLOR = ["#ffd6e2", "#ffc0d3", "#fff0f5"];

  function rng(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  /* ---------- árvore (ramos com física de mola) ---------- */
  function buildTree() {
    nodes = []; blossoms = [];
    const rnd = rng(11);
    const s = Math.max(150, Math.min(W * 0.36, 340));
    const k = s / 300;
    const ox = W + s * 0.05, oy = s * 0.1;

    function addChain(parent, base, n, len, w0, w1, depth, curve) {
      let prev = parent;
      const made = [];
      for (let i = 0; i < n; i++) {
        const t = n > 1 ? i / (n - 1) : 0;
        const node = {
          parent: prev, ox: ox, oy: oy,
          base: i === 0 ? base : (rnd() - 0.5) * curve,
          len: len * (1 - 0.07 * i) * (0.9 + rnd() * 0.2),
          w: Math.max(1.2, w0 + (w1 - w0) * t),
          off: 0, vel: 0, abs: 0, x1: 0, y1: 0, x2: 0, y2: 0,
          depth: depth, i: i, isTip: i === n - 1,
          sens: 0.7 + depth * 0.5 + i * 0.22,
          phase: rnd() * 6.28
        };
        nodes.push(node); made.push(node); prev = node;
      }
      return made;
    }

    const main = addChain(null, Math.PI * 0.92, 7, s * 0.17, 12 * k, 3 * k, 0, 0.16);
    main.forEach(function (m, i) {
      if (i < 1 || i > 5) return;
      const down = addChain(m, -(0.55 + rnd() * 0.5), 4 + ((rnd() * 2) | 0), s * 0.115, 5 * k, 1.6 * k, 1, 0.35);
      down.forEach(function (d, j) {
        if (j === 1 || j === 2) {
          addChain(d, (rnd() < 0.5 ? 1 : -1) * (0.6 + rnd() * 0.5), 3, s * 0.07, 2.4 * k, 1 * k, 2, 0.4);
        }
      });
      if (i % 2 === 1) addChain(m, 0.5 + rnd() * 0.4, 3, s * 0.09, 4 * k, 1.4 * k, 1, 0.3);
    });

    nodes.forEach(function (n) {
      if (n.depth === 0 && n.i < 3) return;
      const c = n.isTip ? 4 : (n.depth >= 1 ? 2 : 1);
      for (let j = 0; j < c; j++) {
        blossoms.push({
          n: n, dx: (rnd() - 0.5) * 14 * k, dy: (rnd() - 0.5) * 14 * k,
          r: (5 + rnd() * 3) * Math.max(0.8, k), rot: rnd() * 6.28,
          tone: (rnd() * 3) | 0, wx: 0, wy: 0
        });
      }
    });
    updateTree(0, 0);
  }

  function updateTree(dt, w) {
    for (let a = 0; a < nodes.length; a++) {
      const n = nodes[a], p = n.parent;
      const sx = p ? p.x2 : n.ox, sy = p ? p.y2 : n.oy;
      let wl = w;
      const ddx = n.x2 - mx, ddy = n.y2 - my;
      if (ddx * ddx + ddy * ddy < 2500) wl += Math.max(-1500, Math.min(1500, mvx)) * 0.0015;
      const tq = -wl * Math.sin(n.abs) * n.sens * 3 +
                 Math.sin(time * 2.3 + n.phase) * 0.35 * n.sens * (0.5 + Math.abs(w));
      n.vel += (-18 * n.off - 2.4 * n.vel + tq) * dt;
      n.off += n.vel * dt;
      n.off = Math.max(-0.9, Math.min(0.9, n.off));
      n.abs = (p ? p.abs : 0) + n.base + n.off;
      n.x1 = sx; n.y1 = sy;
      n.x2 = sx + Math.cos(n.abs) * n.len;
      n.y2 = sy + Math.sin(n.abs) * n.len;
    }
    for (let b = 0; b < blossoms.length; b++) {
      const f = blossoms[b];
      f.wx = f.n.x2 + f.dx; f.wy = f.n.y2 + f.dy;
    }
  }

  /* ---------- pétalas ---------- */
  function spawn(p, inicial) {
    p.state = 0; p.alpha = 1; p.t = 0;
    p.s = 5 + Math.random() * 4.5;
    p.rot = Math.random() * 6.28; p.vr = (Math.random() - 0.5) * 2.5;
    p.flip = Math.random() * 6.28; p.fs = 1.5 + Math.random() * 3;
    p.phase = Math.random() * 6.28; p.fq = 1 + Math.random() * 1.5;
    p.fall = 28 + Math.random() * 40;
    p.col = CORES[(Math.random() * CORES.length) | 0];
    p.restY = H - 2 - Math.random() * 14;
    p.life = 18 + Math.random() * 25;
    p.vx = 0; p.vy = p.fall * 0.5;
    if (inicial) {
      p.x = Math.random() * W; p.y = Math.random() * H;
    } else if (blossoms.length && Math.random() < 0.55) {
      const b = blossoms[(Math.random() * blossoms.length) | 0];
      p.x = b.wx; p.y = b.wy;
    } else {
      p.x = Math.random() * W * 1.3; p.y = -10;
    }
  }

  function stepPetal(p, dt) {
    const dx = p.x - mx, dy = p.y - my;
    const d2 = dx * dx + dy * dy;

    if (p.state === 1) {
      p.t += dt;
      if (d2 < R * R * 0.64) {
        const d = Math.sqrt(d2) || 0.01;
        p.state = 0;
        p.vy = -(120 + Math.random() * 160);
        p.vx = dx / d * 260 + mvx * 0.1;
        return;
      }
      if (p.t > p.life) {
        p.alpha -= dt * 0.6;
        if (p.alpha <= 0) spawn(p, false);
      }
      return;
    }

    p.phase += dt * p.fq;
    const tvx = wind * 75 + Math.sin(p.phase) * 18;
    p.vx += (tvx - p.vx) * Math.min(1, 1.6 * dt);
    p.vy += (p.fall + Math.cos(p.phase * 0.8) * 10 - p.vy) * Math.min(1, 1.8 * dt);

    if (d2 < R * R) {
      const d = Math.sqrt(d2) || 0.01;
      const f = 1 - d / R;
      p.vx += dx / d * f * 1400 * dt + mvx * f * 0.012;
      p.vy += dy / d * f * 1400 * dt + mvy * f * 0.012;
      if (d < R0) { p.x = mx + dx / d * R0; p.y = my + dy / d * R0; }
    }
    p.vx = Math.max(-500, Math.min(500, p.vx));
    p.vy = Math.max(-500, Math.min(500, p.vy));

    p.x += p.vx * dt; p.y += p.vy * dt;
    p.rot += p.vr * dt; p.flip += p.fs * dt;

    if (p.y >= p.restY) { p.state = 1; p.y = p.restY; p.vx = 0; p.vy = 0; p.t = 0; }
    else if (p.x < -40 || p.x > W + 80) spawn(p, false);
  }

  function step(dt) {
    if (time > nextGust) { gust = -(0.9 + Math.random() * 0.9); nextGust = time + 7 + Math.random() * 10; }
    gust *= Math.exp(-dt * 0.7);
    wind = (-0.45 + Math.sin(time * 0.37) * 0.45 + Math.sin(time * 1.1 + 1.7) * 0.3 +
            Math.sin(time * 2.9) * 0.12 + gust) * CONFIG.vento;
    mvx *= Math.exp(-dt * 6); mvy *= Math.exp(-dt * 6);
    if (CONFIG.arvore) updateTree(dt, wind);
    for (let i = 0; i < petals.length; i++) stepPetal(petals[i], dt);
  }

  /* ---------- desenho ---------- */
  function drawTree() {
    ctx.lineCap = "round";
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      ctx.strokeStyle = "#3b2139"; ctx.lineWidth = n.w;
      ctx.beginPath(); ctx.moveTo(n.x1, n.y1); ctx.lineTo(n.x2, n.y2); ctx.stroke();
      ctx.strokeStyle = "rgba(255,190,210,.18)"; ctx.lineWidth = Math.max(1, n.w * 0.3);
      ctx.beginPath(); ctx.moveTo(n.x1 - n.w * 0.15, n.y1 - n.w * 0.15);
      ctx.lineTo(n.x2 - n.w * 0.15, n.y2 - n.w * 0.15); ctx.stroke();
    }
    for (let i = 0; i < blossoms.length; i++) {
      const b = blossoms[i];
      ctx.save();
      ctx.translate(b.wx, b.wy);
      ctx.rotate(b.rot + b.n.abs * 0.3);
      ctx.fillStyle = FLOR[b.tone];
      for (let j = 0; j < 5; j++) {
        ctx.rotate(Math.PI * 2 / 5);
        ctx.beginPath();
        ctx.ellipse(0, -b.r * 0.6, b.r * 0.42, b.r * 0.62, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = "#ffcf6b";
      ctx.beginPath(); ctx.arc(0, 0, b.r * 0.18, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }

  function drawPetal(p) {
    const sx = p.state ? 0.8 : 0.3 + 0.7 * Math.abs(Math.cos(p.flip));
    const s = p.s;
    ctx.save();
    ctx.globalAlpha = Math.max(0, p.alpha) * 0.95;
    ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.scale(sx, 1);
    ctx.fillStyle = p.col;
    ctx.beginPath();
    ctx.moveTo(0, s);
    ctx.bezierCurveTo(s * 1.0, s * 0.4, s * 0.9, -s * 0.9, s * 0.15, -s * 0.8);
    ctx.lineTo(0, -s * 0.55);
    ctx.lineTo(-s * 0.15, -s * 0.8);
    ctx.bezierCurveTo(-s * 0.9, -s * 0.9, -s * 1.0, s * 0.4, 0, s);
    ctx.fill();
    ctx.restore();
  }

  function draw() {
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
    if (CONFIG.arvore) drawTree();
    ctx.fillStyle = ground; ctx.fillRect(0, H - 70, W, 70);
    for (let i = 0; i < petals.length; i++) drawPetal(petals[i]);
  }

  /* ---------- arranque ---------- */
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, "#2d2866"); sky.addColorStop(0.55, "#5a3f86"); sky.addColorStop(1, "#7c4b8a");
    ground = ctx.createLinearGradient(0, H - 70, 0, H);
    ground.addColorStop(0, "rgba(36,22,52,0)"); ground.addColorStop(1, "rgba(36,22,52,.75)");
    if (CONFIG.arvore) buildTree();
    const n = Math.round(Math.min(220, Math.max(70, W / 6.5)) * CONFIG.petalas);
    while (petals.length < n) { const p = {}; spawn(p, true); petals.push(p); }
    petals.length = Math.min(petals.length, n);
    petals.forEach(function (p) {
      p.restY = H - 2 - Math.random() * 14;
      if (p.state === 1 || p.y > p.restY) { p.state = 1; p.y = p.restY; }
    });
    if (reduzir) {
      petals.forEach(function (p, i) { if (i % 2 === 0) { p.state = 1; p.y = p.restY; } });
      draw();
    }
  }

  function mover(e) {
    const t = performance.now();
    if (mx > -1000) {
      const dt = Math.max(0.008, (t - lastMt) / 1000);
      mvx = mvx * 0.5 + Math.max(-2500, Math.min(2500, (e.clientX - mx) / dt)) * 0.5;
      mvy = mvy * 0.5 + Math.max(-2500, Math.min(2500, (e.clientY - my) / dt)) * 0.5;
    }
    mx = e.clientX; my = e.clientY; lastMt = t;
  }
  function sair(e) {
    if (e.type === "pointerleave" || e.pointerType === "touch") { mx = -9999; my = -9999; }
  }

  function loop(now) {
    const dt = Math.min(0.05, ((now - last) / 1000) || 0.016);
    last = now; time += dt;
    step(dt); draw();
    requestAnimationFrame(loop);
  }

  window.addEventListener("resize", resize);
  resize();
  if (!reduzir) {
    window.addEventListener("pointermove", mover, { passive: true });
    window.addEventListener("pointerdown", mover, { passive: true });
    window.addEventListener("pointerup", sair);
    window.addEventListener("pointercancel", sair);
    document.documentElement.addEventListener("pointerleave", sair);
    requestAnimationFrame(loop);
  }
})();
