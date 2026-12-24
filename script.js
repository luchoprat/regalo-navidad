(() => {
  const stage = document.getElementById("stage");
  const giftBtn = document.getElementById("gift-button");
  const replayBtn = document.getElementById("replay-btn");
  const cardReveal = document.getElementById("card-reveal");
  const cardTilt = document.getElementById("card-tilt");
  const canvas = document.getElementById("fx-canvas");
  const ctx = canvas.getContext("2d");

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const timers = [];

  let width = 0;
  let height = 0;
  let dpr = 1;
  let isAnimating = false;
  let isPointerFine = window.matchMedia("(pointer: fine)").matches;

  const snowflakes = [];
  const confetti = [];
  const COLORS = ["#f6e7ba", "#d9be76", "#ffffff", "#b62933", "#2d7d61", "#e8c86f"];

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function initSnow() {
    snowflakes.length = 0;
    const count = prefersReducedMotion ? 16 : Math.min(54, Math.max(26, Math.floor(width / 26)));
    for (let i = 0; i < count; i++) {
      const isGold = Math.random() < 0.28;
      snowflakes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: isGold ? 1 + Math.random() * 1.9 : 1 + Math.random() * 2.4,
        vy: isGold ? 0.16 + Math.random() * 0.28 : 0.28 + Math.random() * 0.55,
        vx: (Math.random() - 0.5) * 0.28,
        drift: Math.random() * Math.PI * 2,
        driftSpeed: 0.008 + Math.random() * 0.012,
        alpha: isGold ? 0.35 + Math.random() * 0.45 : 0.2 + Math.random() * 0.35,
        gold: isGold,
      });
    }
  }

  function spawnBurst(originX, originY) {
    if (prefersReducedMotion) return;
    const total = 115;
    for (let i = 0; i < total; i++) {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.15;
      const speed = 4.5 + Math.random() * 11.5;
      const isStar = Math.random() < 0.25;
      confetti.push({
        x: originX + (Math.random() - 0.5) * 44,
        y: originY + (Math.random() - 0.5) * 18,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2.2,
        gravity: 0.17 + Math.random() * 0.08,
        drag: 0.985,
        size: isStar ? 5 + Math.random() * 5 : 4 + Math.random() * 6,
        rotation: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.22,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        shape: isStar ? "star" : Math.random() < 0.55 ? "rect" : "circle",
        alpha: 1,
        life: 0,
        maxLife: 95 + Math.random() * 75,
      });
    }
  }

  function drawStar(x, y, r, rotation) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.beginPath();
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      const b = a + Math.PI / 4;
      ctx.lineTo(Math.cos(b) * (r * 0.32), Math.sin(b) * (r * 0.32));
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function render() {
    ctx.clearRect(0, 0, width, height);

    // Nieve y destellos suaves
    for (const s of snowflakes) {
      if (!prefersReducedMotion) {
        s.drift += s.driftSpeed;
        s.x += s.vx + Math.sin(s.drift) * 0.32;
        s.y += s.vy;
        if (s.y > height + 10) {
          s.y = -10;
          s.x = Math.random() * width;
        }
        if (s.x < -10) s.x = width + 10;
        if (s.x > width + 10) s.x = -10;
      }

      ctx.globalAlpha = s.alpha;
      ctx.fillStyle = s.gold ? "#f6e7ba" : "#ffffff";
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Confeti / chispas de la apertura
    for (let i = confetti.length - 1; i >= 0; i--) {
      const p = confetti[i];
      p.life += 1;
      p.vx *= p.drag;
      p.vy = p.vy * p.drag + p.gravity;
      p.x += p.vx;
      p.y += p.vy;
      p.rotation += p.spin;

      const progress = p.life / p.maxLife;
      p.alpha = progress > 0.65 ? Math.max(0, 1 - (progress - 0.65) / 0.35) : 1;

      if (p.life >= p.maxLife || p.y > height + 30) {
        confetti.splice(i, 1);
        continue;
      }

      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;

      if (p.shape === "star") {
        drawStar(p.x, p.y, p.size, p.rotation);
      } else if (p.shape === "circle") {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 0.45, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillRect(-p.size / 2, -p.size * 0.3, p.size, p.size * 0.6);
        ctx.restore();
      }
    }

    ctx.globalAlpha = 1;
    requestAnimationFrame(render);
  }

  function clearTimers() {
    while (timers.length) {
      clearTimeout(timers.pop());
    }
  }

  function openGift() {
    if (isAnimating || stage.dataset.state !== "closed") return;
    isAnimating = true;
    clearTimers();

    if (prefersReducedMotion) {
      stage.dataset.state = "revealed";
      cardReveal.setAttribute("aria-hidden", "false");
      isAnimating = false;
      return;
    }

    stage.dataset.state = "opening";

    // Calcular centro exacto de la boca de la caja para el estallido
    const rect = giftBtn.getBoundingClientRect();
    const burstX = rect.left + rect.width / 2;
    const burstY = rect.top + rect.height * 0.48;

    timers.push(
      setTimeout(() => {
        stage.dataset.state = "open";
        spawnBurst(burstX, burstY);
      }, 480)
    );

    timers.push(
      setTimeout(() => {
        stage.dataset.state = "revealed";
        cardReveal.setAttribute("aria-hidden", "false");
        isAnimating = false;
      }, 1040)
    );
  }

  function resetGift() {
    clearTimers();
    isAnimating = false;
    cardTilt.style.transform = "";
    cardReveal.setAttribute("aria-hidden", "true");
    stage.dataset.state = "closed";
  }

  // Efecto sutil de inclinación 3D al mover el mouse sobre la tarjeta revelada
  function handlePointerMove(e) {
    if (!isPointerFine || prefersReducedMotion || stage.dataset.state !== "revealed") return;
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;
    const dx = (e.clientX - cx) / cx;
    const dy = (e.clientY - cy) / cy;
    const rx = (-dy * 5).toFixed(2);
    const ry = (dx * 6).toFixed(2);
    cardTilt.style.transition = "transform 0.14s ease-out";
    cardTilt.style.transform = `perspective(1100px) rotateX(${rx}deg) rotateY(${ry}deg) scale(1)`;
  }

  function handlePointerLeave() {
    if (stage.dataset.state !== "revealed") return;
    cardTilt.style.transition = "transform 0.5s cubic-bezier(0.22, 1, 0.36, 1)";
    cardTilt.style.transform = "";
  }

  giftBtn.addEventListener("click", openGift);
  replayBtn.addEventListener("click", resetGift);
  window.addEventListener("mousemove", handlePointerMove, { passive: true });
  document.addEventListener("mouseleave", handlePointerLeave);
  window.addEventListener("resize", () => {
    resize();
    initSnow();
  });

  // Precargar la imagen de la tarjeta
  const preload = new Image();
  preload.src = "assets/tarjeta-regalo.jpg?v=1.0";

  resize();
  initSnow();
  render();
})();
