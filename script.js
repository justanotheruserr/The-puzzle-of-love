(() => {
  "use strict";

  // ==========================================================================
  // PASSAGES
  // ==========================================================================

  // Grammar-corrected version of the user's heartfelt passage
  const PASSAGE_1 =
    "Hey babe, I love you so much. You are the love of my life, the beat of my heart, the color of my blood, the light of my eyes, the sound of my ears, the warmth when I'm cold and the comfort during my disarray. You mean the whole world to me and you're my forever beloved. You make me the happiest man alive. You are amazing. Not a minute goes by without me thinking about you and every time it gives me a warm feeling. I feel butterflies every time I see you. You make my life worth living. I want to hug you so tight and make you feel so loved. Love you, babe.";

  // Second passage revealed when clicking the first
  const PASSAGE_2 =
    "My dearest Ummey, every letter you just read carries only a whisper of how deeply I adore you. In your quiet laugh, I find home. In your hand, I find my peace. In your eyes, I find the sky I always longed for. Whatever storms tomorrow may bring, I will be right beside you, steady, faithful and endlessly yours. Thank you for turning ordinary hours into golden memories and choosing to walk this life with me. You are not just my love story. You are my favorite beginning, my gentlest calm and the promise I want to keep forever.";

  const REDUCED_MOTION = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ==========================================================================
  // DOM ELEMENTS
  // ==========================================================================

  const ambientCanvas = document.getElementById("ambientCanvas");
  const ambientCtx = ambientCanvas.getContext("2d");
  const fxCanvas = document.getElementById("fxCanvas");
  const fxCtx = fxCanvas.getContext("2d");

  const letterCard = document.getElementById("letterCard");
  const letterStage = document.getElementById("letterStage");
  const letterContent = document.getElementById("letterContent");
  const letterMeasure = document.getElementById("letterMeasure");
  const letterFlight = document.getElementById("letterFlight");
  const letterSignature = document.getElementById("letterSignature");
  const letterHint = document.getElementById("letterHint");

  const ringBoxVaporize = document.getElementById("ringBoxVaporize");
  const ringBoxFloat = document.getElementById("ringBoxFloat");
  const ringBox = document.getElementById("ringBox");
  const boxShadow = document.getElementById("boxShadow");
  const choiceButtons = document.getElementById("choiceButtons");
  const yesBtn = document.getElementById("yesBtn");
  const noBtn = document.getElementById("noBtn");
  const yesMessage = document.getElementById("yesMessage");
  const replayBtn = document.getElementById("replayBtn");
  const vaporizedMessage = document.getElementById("vaporizedMessage");
  const restoreBtn = document.getElementById("restoreBtn");
  const proposalQuestion = document.getElementById("proposalQuestion");

  // ==========================================================================
  // CANVAS SIZING
  // ==========================================================================

  let vw = window.innerWidth;
  let vh = window.innerHeight;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  function resizeCanvases() {
    vw = window.innerWidth;
    vh = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);

    for (const c of [ambientCanvas, fxCanvas]) {
      c.width = Math.floor(vw * dpr);
      c.height = Math.floor(vh * dpr);
      c.style.width = `${vw}px`;
      c.style.height = `${vh}px`;
    }
    ambientCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  resizeCanvases();

  // ==========================================================================
  // AMBIENT STARDUST & WARM BOKEH EMBERS
  // ==========================================================================

  const ambientParticles = [];
  const AMBIENT_COUNT = REDUCED_MOTION ? 20 : 52;

  function seedAmbient() {
    ambientParticles.length = 0;
    for (let i = 0; i < AMBIENT_COUNT; i++) {
      ambientParticles.push({
        x: Math.random() * vw,
        y: Math.random() * vh,
        r: Math.random() * 2.1 + 0.5,
        vy: -(Math.random() * 0.24 + 0.06),
        vx: (Math.random() - 0.5) * 0.14,
        alpha: Math.random() * 0.5 + 0.14,
        phase: Math.random() * Math.PI * 2,
        twinkleSpeed: Math.random() * 0.018 + 0.008,
        hue: Math.random() > 0.35 ? "gold" : "rose",
      });
    }
  }

  seedAmbient();

  function tickAmbient(now) {
    ambientCtx.clearRect(0, 0, vw, vh);
    for (const p of ambientParticles) {
      if (!REDUCED_MOTION) {
        p.y += p.vy;
        p.x += p.vx + Math.sin(now * 0.0006 + p.phase) * 0.09;
        if (p.y < -12) {
          p.y = vh + 12;
          p.x = Math.random() * vw;
        }
        if (p.x < -12) p.x = vw + 12;
        if (p.x > vw + 12) p.x = -12;
      }
      const twinkle = 0.65 + 0.35 * Math.sin(now * p.twinkleSpeed * 2.2 + p.phase);
      const a = p.alpha * twinkle;
      const color =
        p.hue === "gold"
          ? `rgba(247, 218, 158, ${a})`
          : `rgba(229, 150, 168, ${a * 0.9})`;

      ambientCtx.beginPath();
      ambientCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ambientCtx.fillStyle = color;
      ambientCtx.fill();

      if (p.r > 1.45) {
        const g = ambientCtx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 5);
        g.addColorStop(
          0,
          p.hue === "gold"
            ? `rgba(247, 218, 158, ${a * 0.28})`
            : `rgba(229, 150, 168, ${a * 0.22})`
        );
        g.addColorStop(1, "rgba(0,0,0,0)");
        ambientCtx.beginPath();
        ambientCtx.arc(p.x, p.y, p.r * 5, 0, Math.PI * 2);
        ambientCtx.fillStyle = g;
        ambientCtx.fill();
      }
    }
  }

  // ==========================================================================
  // UNIFIED FX PARTICLE ENGINE (Dust, Sparks, Halo Rings, Petals, Hearts)
  // ==========================================================================

  const fxParticles = [];

  function spawnAtomizeBurst(x, y, count = 15, palette = null, spread = 8) {
    const colors =
      palette || [
        "#fbf3e9",
        "#fae4b5",
        "#e7c27d",
        "#df8e9c",
        "#c88a78",
        "#fff8ee",
      ];

    for (let i = 0; i < count; i++) {
      const angle = -Math.PI * 0.28 + (Math.random() - 0.5) * 1.45;
      const speed = Math.random() * 1.9 + 0.45;
      fxParticles.push({
        type: "dust",
        x: x + (Math.random() - 0.5) * spread,
        y: y + (Math.random() - 0.5) * spread,
        vx: Math.cos(angle) * speed + Math.random() * 0.85,
        vy: Math.sin(angle) * speed - Math.random() * 0.55,
        size: Math.random() * 2.5 + 0.9,
        life: 0,
        maxLife: 68 + Math.random() * 58,
        color: colors[Math.floor(Math.random() * colors.length)],
        wobble: Math.random() * Math.PI * 2,
        wobbleFreq: Math.random() * 0.08 + 0.03,
        gravity: -0.012,
        drag: 0.985,
      });
    }
  }

  function spawnMaterializeBurst(x, y) {
    // Soft expanding golden ring
    fxParticles.push({
      type: "ring",
      x,
      y,
      r: 2,
      maxR: 18 + Math.random() * 10,
      life: 0,
      maxLife: 34,
      color: "rgba(250, 228, 181, 0.85)",
    });

    // Delicate popping sparkles
    for (let i = 0; i < 8; i++) {
      const angle = (Math.PI * 2 * i) / 8 + Math.random() * 0.4;
      const speed = Math.random() * 1.6 + 0.6;
      fxParticles.push({
        type: "spark",
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: Math.random() * 2.2 + 1,
        life: 0,
        maxLife: 32 + Math.random() * 18,
        color: i % 2 === 0 ? "#fff8e8" : "#f3cc80",
      });
    }
  }

  function spawnCelebration(originX, originY) {
    // Fountain of golden sparks from the opening ring
    for (let i = 0; i < 85; i++) {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.5;
      const speed = Math.random() * 5.8 + 2.1;
      fxParticles.push({
        type: "spark",
        x: originX + (Math.random() - 0.5) * 34,
        y: originY + (Math.random() - 0.5) * 18,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: Math.random() * 3.1 + 1.2,
        life: 0,
        maxLife: 62 + Math.random() * 48,
        color: ["#fffdf5", "#fae4b5", "#e7c27d", "#f3b0c1", "#dceeff"][
          Math.floor(Math.random() * 5)
        ],
        gravity: 0.055,
      });
    }

    // Soft glowing hearts floating gently upward
    for (let i = 0; i < 18; i++) {
      fxParticles.push({
        type: "heart",
        x: originX + (Math.random() - 0.5) * 260,
        y: originY + (Math.random() - 0.5) * 60 + 20,
        vx: (Math.random() - 0.5) * 0.65,
        vy: -(Math.random() * 1.35 + 0.65),
        size: Math.random() * 10 + 7,
        life: 0,
        maxLife: 130 + Math.random() * 80,
        phase: Math.random() * Math.PI * 2,
        color: i % 2 === 0 ? "rgba(243, 152, 172, 0.85)" : "rgba(250, 224, 172, 0.85)",
      });
    }

    // Romantic velvet rose petals drifting from above
    for (let i = 0; i < 36; i++) {
      fxParticles.push({
        type: "petal",
        x: Math.random() * vw,
        y: -20 - Math.random() * vh * 0.35,
        vx: (Math.random() - 0.5) * 1.1,
        vy: Math.random() * 1.6 + 1.1,
        size: Math.random() * 7 + 5.5,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.045,
        phase: Math.random() * Math.PI * 2,
        life: 0,
        maxLife: 240 + Math.random() * 120,
        color: ["#b93a5a", "#d65a77", "#e6859b", "#8d2440", "#f0b4c1"][
          Math.floor(Math.random() * 5)
        ],
      });
    }
  }

  function drawHeart(ctx, x, y, s) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s / 16, s / 16);
    ctx.beginPath();
    ctx.moveTo(0, 4);
    ctx.bezierCurveTo(-8, -4, -16, 4, 0, 15);
    ctx.bezierCurveTo(16, 4, 8, -4, 0, 4);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function tickFX() {
    fxCtx.clearRect(0, 0, vw, vh);

    for (let i = fxParticles.length - 1; i >= 0; i--) {
      const p = fxParticles[i];
      p.life++;
      const t = p.life / p.maxLife;
      if (t >= 1) {
        fxParticles.splice(i, 1);
        continue;
      }

      if (p.type === "dust") {
        p.vx *= p.drag;
        p.vy *= p.drag;
        p.vy += p.gravity;
        p.x += p.vx + Math.sin(p.wobble + p.life * p.wobbleFreq) * 0.35;
        p.y += p.vy;
        const alpha = Math.pow(1 - t, 1.35);
        fxCtx.globalAlpha = alpha;
        fxCtx.fillStyle = p.color;
        fxCtx.beginPath();
        fxCtx.arc(p.x, p.y, p.size * (1 - t * 0.45), 0, Math.PI * 2);
        fxCtx.fill();
      } else if (p.type === "spark") {
        p.vx *= 0.96;
        p.vy *= 0.96;
        if (p.gravity) p.vy += p.gravity;
        p.x += p.vx;
        p.y += p.vy;
        const alpha = Math.sin((1 - t) * Math.PI * 0.5);
        fxCtx.globalAlpha = alpha;
        fxCtx.fillStyle = p.color;
        fxCtx.beginPath();
        fxCtx.arc(p.x, p.y, p.size * (1 - t * 0.3), 0, Math.PI * 2);
        fxCtx.fill();
      } else if (p.type === "ring") {
        const eased = 1 - Math.pow(1 - t, 3);
        const radius = p.r + (p.maxR - p.r) * eased;
        fxCtx.globalAlpha = (1 - t) * 0.85;
        fxCtx.strokeStyle = p.color;
        fxCtx.lineWidth = 1.2 * (1 - t) + 0.3;
        fxCtx.beginPath();
        fxCtx.arc(p.x, p.y, radius, 0, Math.PI * 2);
        fxCtx.stroke();
      } else if (p.type === "heart") {
        p.x += p.vx + Math.sin(p.life * 0.04 + p.phase) * 0.5;
        p.y += p.vy;
        const fade = t < 0.15 ? t / 0.15 : 1 - (t - 0.15) / 0.85;
        fxCtx.globalAlpha = Math.max(0, fade * 0.88);
        fxCtx.fillStyle = p.color;
        drawHeart(fxCtx, p.x, p.y, p.size);
      } else if (p.type === "petal") {
        p.x += p.vx + Math.sin(p.life * 0.032 + p.phase) * 0.95;
        p.y += p.vy;
        p.rot += p.rotSpeed;
        const fade = t < 0.1 ? t / 0.1 : t > 0.78 ? (1 - t) / 0.22 : 1;
        fxCtx.save();
        fxCtx.translate(p.x, p.y);
        fxCtx.rotate(p.rot);
        fxCtx.scale(1, 0.58 + 0.3 * Math.sin(p.life * 0.06 + p.phase));
        fxCtx.globalAlpha = Math.max(0, fade * 0.82);
        fxCtx.fillStyle = p.color;
        fxCtx.beginPath();
        fxCtx.ellipse(0, 0, p.size, p.size * 0.65, 0, 0, Math.PI * 2);
        fxCtx.fill();
        fxCtx.restore();
      }
    }
    fxCtx.globalAlpha = 1;
  }

  // Scheduled particle events (flushed inside the single rAF loop, zero setTimeout storms)
  const scheduledFX = [];

  function flushScheduledFX(now) {
    if (scheduledFX.length === 0) return;
    for (let i = scheduledFX.length - 1; i >= 0; i--) {
      if (now >= scheduledFX[i].at) {
        const ev = scheduledFX[i];
        scheduledFX.splice(i, 1);
        ev.run();
      }
    }
  }

  // Main shared animation loop
  function frame(now) {
    flushScheduledFX(now);
    tickAmbient(now);
    tickFX();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // ==========================================================================
  // LIVING LOVE LETTER — CHARACTER MORPH ENGINE
  // ==========================================================================

  let currentPassageIndex = 0; // 0 = PASSAGE_1, 1 = PASSAGE_2
  let isMorphing = false;

  function buildWordWrappedDOM(container, text) {
    container.innerHTML = "";
    const tokens = text.split(/(\s+)/);
    const chars = [];

    for (const token of tokens) {
      if (!token) continue;
      if (/^\s+$/.test(token)) {
        container.appendChild(document.createTextNode(token));
      } else {
        const wordSpan = document.createElement("span");
        wordSpan.className = "word";
        for (const ch of token) {
          const span = document.createElement("span");
          span.className = "ch";
          span.textContent = ch;
          wordSpan.appendChild(span);
          chars.push({ el: span, char: ch });
        }
        container.appendChild(wordSpan);
      }
    }
    return chars;
  }

  function renderStaticPassage(index) {
    const text = index === 0 ? PASSAGE_1 : PASSAGE_2;
    buildWordWrappedDOM(letterContent, text);
    letterStage.style.height = "auto";
    // Lock explicit height smoothly once painted
    requestAnimationFrame(() => {
      letterStage.style.height = `${letterContent.offsetHeight}px`;
    });
    letterCard.classList.toggle("is-second", index === 1);
    updateLetterChrome(index);
  }

  function updateLetterChrome(index) {
    if (index === 0) {
      letterSignature.textContent = "Yours, always";
      letterHint.innerHTML =
        '<span class="hint-dot" aria-hidden="true"></span>Tap the letter to watch every word rearrange';
    } else {
      letterSignature.textContent = "For my dearest Ummey";
      letterHint.innerHTML =
        '<span class="hint-dot" aria-hidden="true"></span>Every word rearranged itself for you. Tap to return';
    }
  }

  function measureChars(charList, stageRect) {
    return charList.map((item) => {
      const r = item.el.getBoundingClientRect();
      return {
        char: item.char,
        el: item.el,
        x: r.left - stageRect.left,
        y: r.top - stageRect.top,
        cx: r.left + r.width / 2,
        cy: r.top + r.height / 2,
        w: r.width,
        h: r.height,
      };
    });
  }

  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function pickSilkyTarget(source, bucket, usedTgt, targets) {
    // 70% choose a gracefully nearby target for liquid-silk flow;
    // 30% pick a slightly wider neighbor so the motion still feels magical & alive.
    const preferNear = Math.random() < 0.72;
    let bestIdx = -1;
    let bestScore = preferNear ? Infinity : -1;
    let bestPos = -1;

    // Sample up to 10 candidates to stay O(1) and effortless
    let checked = 0;
    for (let k = bucket.length - 1; k >= 0; k--) {
      const ti = bucket[k];
      if (usedTgt[ti]) continue;
      const t = targets[ti];
      const dist = Math.hypot(t.x - source.x, t.y - source.y);

      if (preferNear) {
        if (dist < bestScore) {
          bestScore = dist;
          bestIdx = ti;
          bestPos = k;
        }
      } else {
        // Favor poetic medium distance (~60–240px) over chaotic full-page jumps
        const sweet = -Math.abs(dist - 140);
        if (sweet > bestScore) {
          bestScore = sweet;
          bestIdx = ti;
          bestPos = k;
        }
      }

      checked++;
      if (checked >= 10) break;
    }

    if (bestIdx !== -1) {
      bucket.splice(bestPos, 1);
    }
    return bestIdx;
  }

  function pairCharacters(sources, targets) {
    const usedSrc = new Array(sources.length).fill(false);
    const usedTgt = new Array(targets.length).fill(false);
    const pairs = [];

    // Build target index buckets for fast matching
    const exactBuckets = new Map();
    const lowerBuckets = new Map();

    targets.forEach((t, ti) => {
      if (!exactBuckets.has(t.char)) exactBuckets.set(t.char, []);
      exactBuckets.get(t.char).push(ti);

      const lc = t.char.toLowerCase();
      if (!lowerBuckets.has(lc)) lowerBuckets.set(lc, []);
      lowerBuckets.get(lc).push(ti);
    });

    for (const list of exactBuckets.values()) {
      const s = shuffleArray(list);
      list.length = 0;
      list.push(...s);
    }
    for (const list of lowerBuckets.values()) {
      const s = shuffleArray(list);
      list.length = 0;
      list.push(...s);
    }

    // Reading-order biased shuffle keeps the wave sweeping smoothly
    const srcOrder = sources
      .map((_, i) => i)
      .sort((a, b) => a - b + (Math.random() - 0.5) * 32);

    // Pass 1: exact match
    for (const si of srcOrder) {
      const s = sources[si];
      const bucket = exactBuckets.get(s.char);
      if (!bucket || bucket.length === 0) continue;
      const ti = pickSilkyTarget(s, bucket, usedTgt, targets);
      if (ti !== -1) {
        usedSrc[si] = true;
        usedTgt[ti] = true;
        pairs.push({ s, t: targets[ti], caseChange: false });
      }
    }

    // Pass 2: case-insensitive match
    for (const si of srcOrder) {
      if (usedSrc[si]) continue;
      const s = sources[si];
      const bucket = lowerBuckets.get(s.char.toLowerCase());
      if (!bucket || bucket.length === 0) continue;
      const ti = pickSilkyTarget(s, bucket, usedTgt, targets);
      if (ti !== -1) {
        usedSrc[si] = true;
        usedTgt[ti] = true;
        pairs.push({ s, t: targets[ti], caseChange: true });
      }
    }

    const unmatchedSrc = sources.filter((_, i) => !usedSrc[i]);
    const unmatchedTgt = targets.filter((_, i) => !usedTgt[i]);

    return { pairs, unmatchedSrc, unmatchedTgt };
  }

  function buildBezierKeyframes(sx, sy, cx, cy, tx, ty, peakScale, peakRot, steps = 5) {
    const frames = [];
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const inv = 1 - u;
      // True quadratic Bezier curve
      const x = inv * inv * sx + 2 * inv * u * cx + u * u * tx;
      const y = inv * inv * sy + 2 * inv * u * cy + u * u * ty;
      // Smooth bell curve for lift scale & gentle rotation
      const bell = Math.sin(u * Math.PI);
      const scale = 1 + (peakScale - 1) * bell;
      const rot = peakRot * bell;
      frames.push({
        transform: `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${scale.toFixed(3)}) rotate(${rot.toFixed(1)}deg)`,
        offset: u,
      });
    }
    return frames;
  }

  function triggerMorph() {
    if (isMorphing) return;
    const nextIndex = currentPassageIndex === 0 ? 1 : 0;

    if (REDUCED_MOTION) {
      currentPassageIndex = nextIndex;
      renderStaticPassage(nextIndex);
      return;
    }

    isMorphing = true;
    letterCard.classList.add("is-morphing");

    const nextText = nextIndex === 0 ? PASSAGE_1 : PASSAGE_2;
    const stageRect = letterStage.getBoundingClientRect();
    const initialScrollY = window.scrollY;

    // Source chars from currently visible content (single batched read pass)
    const srcNodes = Array.from(letterContent.querySelectorAll(".ch")).map((el) => ({
      el,
      char: el.textContent,
    }));
    const srcMetrics = measureChars(srcNodes, stageRect);
    const startHeight = letterContent.offsetHeight;

    // Target chars inside hidden measure layer (single batched read pass)
    const tgtNodes = buildWordWrappedDOM(letterMeasure, nextText);
    const tgtMetrics = measureChars(tgtNodes, stageRect);
    const endHeight = letterMeasure.offsetHeight;

    // Keep stage steady at the taller height while flying so footer never jitters
    letterStage.style.height = `${Math.max(startHeight, endHeight)}px`;

    const { pairs, unmatchedSrc, unmatchedTgt } = pairCharacters(srcMetrics, tgtMetrics);

    // Clear flight overlay & hide static text cleanly during flight
    letterFlight.innerHTML = "";
    letterContent.style.visibility = "hidden";

    const frag = document.createDocumentFragment();
    const animQueue = [];
    const nowStart = performance.now();
    let maxFinish = 0;

    const srcStageW = Math.max(stageRect.width, 1);
    const srcStageH = Math.max(startHeight, 1);
    const endStageH = Math.max(endHeight, 1);

    // Precompute viewport offset once (zero getBoundingClientRect calls during playback!)
    const originLeft = stageRect.left;
    const originTop = stageRect.top;

    // 1. ATOMIZE unwanted characters (Thanos snap wave — GPU transform + opacity ONLY)
    for (const s of unmatchedSrc) {
      const clone = document.createElement("span");
      clone.className = "flying-ch is-gold";
      clone.textContent = s.char;
      clone.style.transform = `translate3d(${s.x.toFixed(1)}px, ${s.y.toFixed(1)}px, 0)`;
      frag.appendChild(clone);

      const wave = (s.x / srcStageW) * 0.4 + (s.y / srcStageH) * 0.6;
      const delay = 60 + wave * 560 + Math.random() * 100;
      const duration = 560;

      // Queue dust burst on the single rAF loop
      const vx = originLeft + s.x + s.w / 2;
      const vy = originTop + s.y + s.h / 2;
      scheduledFX.push({
        at: nowStart + delay,
        run: () => spawnAtomizeBurst(vx, vy - (window.scrollY - initialScrollY), 12),
      });

      animQueue.push({
        el: clone,
        keyframes: [
          {
            opacity: 1,
            transform: `translate3d(${s.x.toFixed(1)}px, ${s.y.toFixed(1)}px, 0) scale(1)`,
          },
          {
            opacity: 0.72,
            transform: `translate3d(${(s.x + 10).toFixed(1)}px, ${(s.y - 7).toFixed(1)}px, 0) scale(1.06)`,
            offset: 0.35,
          },
          {
            opacity: 0,
            transform: `translate3d(${(s.x + 30).toFixed(1)}px, ${(s.y - 22).toFixed(1)}px, 0) scale(0.45)`,
          },
        ],
        options: {
          duration,
          delay,
          easing: "cubic-bezier(0.32, 0, 0.67, 0)",
          fill: "forwards",
        },
      });

      maxFinish = Math.max(maxFinish, delay + duration);
    }

    // 2. FLY & REARRANGE matched characters along silky quadratic Bezier arcs (compositor ONLY)
    for (const { s, t, caseChange } of pairs) {
      const clone = document.createElement("span");
      const goldShimmer = Math.random() < 0.24;
      clone.className = goldShimmer ? "flying-ch is-gold" : "flying-ch";
      clone.textContent = s.char;
      clone.style.transform = `translate3d(${s.x.toFixed(1)}px, ${s.y.toFixed(1)}px, 0)`;
      frag.appendChild(clone);

      const wave = (s.x / srcStageW) * 0.2 + (s.y / srcStageH) * 0.8;
      const delay = 30 + wave * 340 + Math.random() * 120;

      const dx = t.x - s.x;
      const dy = t.y - s.y;
      const dist = Math.hypot(dx, dy);
      const duration = Math.min(1380, Math.max(920, 880 + dist * 0.95));

      const curveSign = Math.random() > 0.5 ? 1 : -1;
      const arcAmt = Math.min(54, Math.max(14, dist * 0.2)) * curveSign;
      const cx = (s.x + t.x) / 2 + (dist > 0.5 ? (-dy / dist) * arcAmt : 0);
      const cy = (s.y + t.y) / 2 + (dist > 0.5 ? (dx / dist) * arcAmt : -18);
      const peakScale = dist > 20 ? 1.08 + Math.random() * 0.08 : 1.03;
      const peakRot = (Math.random() - 0.5) * Math.min(18, Math.max(6, dist * 0.08));

      if (caseChange) {
        scheduledFX.push({
          at: nowStart + delay + duration * 0.5,
          run: () => {
            clone.textContent = t.char;
          },
        });
      }

      animQueue.push({
        el: clone,
        keyframes: buildBezierKeyframes(s.x, s.y, cx, cy, t.x, t.y, peakScale, peakRot, 5),
        options: {
          duration,
          delay,
          easing: "cubic-bezier(0.37, 0, 0.22, 1)",
          fill: "both",
        },
      });

      maxFinish = Math.max(maxFinish, delay + duration);
    }

    // 3. SPAWN necessary new characters popping out of thin air (GPU transform + opacity ONLY)
    for (const t of unmatchedTgt) {
      const clone = document.createElement("span");
      clone.className = "flying-ch is-spawning";
      clone.textContent = t.char;
      clone.style.opacity = "0";
      clone.style.transform = `translate3d(${t.x.toFixed(1)}px, ${t.y.toFixed(1)}px, 0) scale(0.2)`;
      frag.appendChild(clone);

      const wave = (t.y / endStageH) * 0.65 + Math.random() * 0.35;
      const delay = 520 + wave * 540;
      const duration = 620;

      const vx = originLeft + t.x + t.w / 2;
      const vy = originTop + t.y + t.h / 2;
      scheduledFX.push({
        at: nowStart + delay,
        run: () => spawnMaterializeBurst(vx, vy - (window.scrollY - initialScrollY)),
      });

      animQueue.push({
        el: clone,
        keyframes: [
          {
            opacity: 0,
            transform: `translate3d(${t.x.toFixed(1)}px, ${(t.y + 7).toFixed(1)}px, 0) scale(0.22)`,
          },
          {
            opacity: 1,
            transform: `translate3d(${t.x.toFixed(1)}px, ${(t.y - 2).toFixed(1)}px, 0) scale(1.16)`,
            offset: 0.55,
          },
          {
            opacity: 1,
            transform: `translate3d(${t.x.toFixed(1)}px, ${t.y.toFixed(1)}px, 0) scale(1)`,
          },
        ],
        options: {
          duration,
          delay,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
          fill: "forwards",
        },
      });

      maxFinish = Math.max(maxFinish, delay + duration);
    }

    // Commit ALL clones to DOM in a single batch, THEN launch ALL WAAPI animations together
    letterFlight.appendChild(frag);
    for (const item of animQueue) {
      item.el.animate(item.keyframes, item.options);
    }

    updateLetterChrome(nextIndex);

    // Pre-build the final target DOM silently right before settling so swap is zero-frame!
    scheduledFX.push({
      at: nowStart + maxFinish + 30,
      run: () => {
        currentPassageIndex = nextIndex;
        buildWordWrappedDOM(letterContent, nextText);
        letterContent.style.visibility = "visible";
        letterFlight.innerHTML = "";
        // Now gently ease stage height to exact resting height with zero flight jitter
        letterStage.style.height = `${endHeight}px`;
        letterCard.classList.remove("is-morphing");
        letterCard.classList.toggle("is-second", nextIndex === 1);
        isMorphing = false;
      },
    });
  }

  letterCard.addEventListener("click", triggerMorph);
  letterCard.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      triggerMorph();
    }
  });

  // Initial render after fonts load so character bounding rects are exact
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => renderStaticPassage(0));
  } else {
    renderStaticPassage(0);
  }

  let resizeTimer;
  window.addEventListener("resize", () => {
    resizeCanvases();
    seedAmbient();
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (!isMorphing) {
        renderStaticPassage(currentPassageIndex);
      }
    }, 160);
  });

  // ==========================================================================
  // PROPOSAL SECTION — YES (OPEN RING BOX) & NO (VAPORIZE BOX)
  // ==========================================================================

  let boxBusy = false;

  function handleYes() {
    if (boxBusy || ringBox.dataset.state === "open") return;
    boxBusy = true;

    choiceButtons.classList.add("is-hidden");
    ringBoxFloat.classList.add("is-still");

    // Initial sparkle burst at the clasp as it unlocks
    const rect = ringBox.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height * 0.42;

    for (let i = 0; i < 20; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = Math.random() * 2.4 + 0.8;
      fxParticles.push({
        type: "spark",
        x: cx,
        y: cy,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        size: Math.random() * 2.5 + 1,
        life: 0,
        maxLife: 38 + Math.random() * 20,
        color: i % 2 === 0 ? "#fff9e8" : "#e7c27d",
      });
    }

    // Open hinged 3D velvet lid
    ringBox.dataset.state = "open";

    // Launch celebratory sparkles, hearts & rose petals right as the diamond rises
    setTimeout(() => {
      const openRect = ringBox.getBoundingClientRect();
      spawnCelebration(openRect.left + openRect.width / 2, openRect.top + 38);
      yesMessage.classList.add("is-visible");
      proposalQuestion.style.opacity = "0.55";
      boxBusy = false;
    }, 420);
  }

  function handleReplay() {
    yesMessage.classList.remove("is-visible");
    proposalQuestion.style.opacity = "1";
    ringBox.dataset.state = "closed";
    ringBoxFloat.classList.remove("is-still");
    setTimeout(() => {
      choiceButtons.classList.remove("is-hidden");
    }, 600);
  }

  function handleNo() {
    if (boxBusy) return;
    boxBusy = true;

    choiceButtons.classList.add("is-hidden");
    ringBoxFloat.classList.add("is-still");
    proposalQuestion.style.opacity = "0.4";

    const rect = ringBoxVaporize.getBoundingClientRect();
    const duration = 2200;
    const start = performance.now();

    ringBoxVaporize.classList.add("is-vaporizing");
    boxShadow.classList.add("is-gone");

    const velvetPalette = [
      "#4f1630",
      "#6e2144",
      "#320b1d",
      "#8b2d56",
      "#e7c27d",
      "#fae4b5",
      "#c9a08c",
      "#e8dbe0",
    ];

    function stepVaporize(now) {
      const rawT = Math.min(1, (now - start) / duration);
      // Smooth ease-in-out sweep
      const eased = rawT < 0.5 ? 2 * rawT * rawT : 1 - Math.pow(-2 * rawT + 2, 2) / 2;
      const dissolve = -0.24 + eased * 1.38;
      ringBoxVaporize.style.setProperty("--dissolve", dissolve.toFixed(4));

      // Emit dust strictly along the moving 225deg diagonal dissolve frontier
      // (top-right -> bottom-left wipe)
      const count = REDUCED_MOTION ? 6 : 26;
      for (let i = 0; i < count; i++) {
        // Sample points inside the visual box silhouette
        const rx = Math.random();
        const ry = Math.random();
        // Projection matching CSS linear-gradient(225deg): 0 at top-right (1,0), 1 at bottom-left (0,1)
        const proj = ((1 - rx) + ry) / 2;

        if (Math.abs(proj - (dissolve + 0.08)) < 0.14) {
          const px = rect.left + rx * rect.width;
          const py = rect.top + ry * rect.height;
          spawnAtomizeBurst(px, py, 2, velvetPalette, 12);
        }
      }

      if (rawT < 1) {
        requestAnimationFrame(stepVaporize);
      } else {
        ringBoxVaporize.classList.add("is-gone");
        ringBoxVaporize.classList.remove("is-vaporizing");
        ringBoxVaporize.style.setProperty("--dissolve", "-0.25");
        vaporizedMessage.classList.add("is-visible");
        boxBusy = false;
      }
    }

    requestAnimationFrame(stepVaporize);
  }

  function handleRestore() {
    vaporizedMessage.classList.remove("is-visible");
    proposalQuestion.style.opacity = "1";
    ringBox.dataset.state = "closed";

    const rect = ringBoxVaporize.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    // Gentle golden shimmer as the box reforms out of thin air
    for (let i = 0; i < 16; i++) {
      spawnMaterializeBurst(
        cx + (Math.random() - 0.5) * 190,
        cy + (Math.random() - 0.5) * 130
      );
    }

    ringBoxVaporize.classList.remove("is-gone");
    ringBoxVaporize.style.opacity = "0";
    ringBoxVaporize.style.transform = "scale(0.92)";
    void ringBoxVaporize.offsetHeight;
    ringBoxVaporize.style.transition = "opacity 0.9s ease, transform 0.9s cubic-bezier(0.22, 1, 0.36, 1)";
    ringBoxVaporize.style.opacity = "1";
    ringBoxVaporize.style.transform = "";

    boxShadow.classList.remove("is-gone");
    ringBoxFloat.classList.remove("is-still");

    setTimeout(() => {
      choiceButtons.classList.remove("is-hidden");
      ringBoxVaporize.style.transition = "";
      ringBoxVaporize.style.opacity = "";
    }, 520);
  }

  yesBtn.addEventListener("click", handleYes);
  replayBtn.addEventListener("click", handleReplay);
  noBtn.addEventListener("click", handleNo);
  restoreBtn.addEventListener("click", handleRestore);

  // ==========================================================================
  // SCROLL REVEAL
  // ==========================================================================

  const reveals = document.querySelectorAll(".reveal");
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.14 }
  );

  reveals.forEach((el) => io.observe(el));

  // Ensure hero shows right away on load
  requestAnimationFrame(() => {
    document.querySelectorAll(".hero-section .reveal").forEach((el) => {
      el.classList.add("is-visible");
    });
  });
})();
