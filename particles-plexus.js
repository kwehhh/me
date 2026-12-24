/*
 * Interactive Particle Plexus — adapted from CodePen by xObsidian_Guyx618
 * (codepen.io/Arti-Gagarin/pen/RNojrjK). Self-contained: creates its own
 * fixed, transparent, click-through canvas behind the page so the navy
 * background shows through. Honors prefers-reduced-motion (static frame).
 *
 * Neon hues (cyan / purple / magenta / pink) suit the Tokyo Night palette.
 *
 * Light (<html data-theme="apollo-white">, 23 Dec 2026): the same field, calmer for a white page: deeper, less
 * saturated dots at 55%, fainter lines, and about 60% as many.
 *
 * Off in light and on in dark (John, 23 Dec 2026) until the home page's sparkles button says otherwise:
 * <html data-plexus="on|off"> (?plexus= in the address starts it there). The field follows theme and button as they change.
 */
(function () {
  const root = document.documentElement;
  let light, off, LOOK;
  const readLook = () => {
    light = root.getAttribute('data-theme') === 'apollo-white';
    const asked = root.getAttribute('data-plexus'); // 'on' / 'off' once the visitor pressed the button
    off = asked ? asked === 'off' : light;
    LOOK = light
      ? { sat: 70, lum: 52, dot: 0.55, line: 0.22, area: 12500 }
      : { sat: 100, lum: 65, dot: 1, line: 0.4, area: 7500 };
  };
  readLook();
  const ink = (hue, alpha) => `hsla(${hue}, ${LOOK.sat}%, ${LOOK.lum}%, ${alpha})`;
  const canvas = document.createElement('canvas');
  canvas.id = 'plexus';
  Object.assign(canvas.style, {
    position: 'fixed', top: '0', left: '0',
    width: '100vw', height: '100vh',
    zIndex: '0', pointerEvents: 'none',
    // EXPERIMENT (iOS Safari flicker): iOS repaints position:fixed elements as
    // the toolbars animate on scroll, which flickers the plexus. Promote the
    // canvas to its own GPU compositing layer so the compositor moves it
    // instead of repainting each frame. Standard "translateZ hack"; harmless on
    // desktop. Revert this block if it doesn't help on-device.
    transform: 'translateZ(0)',
    willChange: 'transform',
    backfaceVisibility: 'hidden',
  });
  document.body.insertBefore(canvas, document.body.firstChild);
  const ctx = canvas.getContext('2d');

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let particles = [];
  const connectionDistance = 130;
  const mouse = { x: null, y: null, radius: 180 };

  class Particle {
    constructor() {
      this.x = Math.random() * canvas.width;
      this.y = Math.random() * canvas.height;
      this.vx = (Math.random() - 0.5) * 0.6; // half speed
      this.vy = (Math.random() - 0.5) * 0.6;
      this.radius = Math.random() * 2.5 + 1;

      const hues = [190, 270, 310, 340]; // cyan, purple, magenta, pink
      this.hue = hues[Math.floor(Math.random() * hues.length)];
      this.color = light ? ink(this.hue, LOOK.dot) : `hsl(${this.hue}, 100%, 65%)`;
    }

    update() {
      this.x += this.vx;
      this.y += this.vy;

      if (this.x < 0 || this.x > canvas.width) this.vx *= -1;
      if (this.y < 0 || this.y > canvas.height) this.vy *= -1;

      if (mouse.x !== null && mouse.y !== null) {
        const dx = mouse.x - this.x;
        const dy = mouse.y - this.y;
        const distance = Math.hypot(dx, dy);
        if (distance < mouse.radius && distance > 0) {
          const force = (mouse.radius - distance) / mouse.radius;
          this.x += (dx / distance) * force * 2.5;
          this.y += (dy / distance) * force * 2.5;
        }
      }
    }

    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      ctx.fillStyle = this.color;
      ctx.fill();
    }
  }

  function initParticles() {
    particles = [];
    const numberOfParticles = Math.floor((canvas.width * canvas.height) / LOOK.area);
    for (let i = 0; i < numberOfParticles; i++) particles.push(new Particle());
  }

  let lastW = window.innerWidth;

  function sizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    // Match the CSS box to the drawing buffer in PIXELS. The old `height: 100vh`
    // differs from innerHeight on mobile (that's the whole URL-bar problem), so
    // the browser SCALES the bitmap — and as the bar animates during a scroll
    // the scale factor shifts and the particles appear to jump. 1:1 px sizing
    // removes the scaling entirely.
    canvas.style.width = window.innerWidth + 'px';
    canvas.style.height = window.innerHeight + 'px';
  }

  function resizeCanvas() {
    sizeCanvas();
    initParticles();
  }

  // Mobile browsers show/hide the URL bar as you scroll, which changes the
  // viewport HEIGHT and fires 'resize'. Rebuilding the particle field on every
  // such event made the plexus visibly reset/jump while scrolling on phones
  // (desktop never sees it — its height doesn't change on scroll). Fix: only
  // regenerate on an actual WIDTH change (orientation / real resize); for a
  // height-only change just keep the backing store matched so nothing stretches.
  function handleResize() {
    const w = window.innerWidth;
    const widthChanged = w !== lastW;
    lastW = w;
    sizeCanvas();
    if (widthChanged) initParticles();
    if (reduceMotion) still();
  }

  // One frame that doesn't move (reduced motion), or none when the field is off.
  function still() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (off) return;
    particles.forEach((p) => p.draw());
    drawLines();
  }

  // The theme (the device's setting) or the off button changed: the same field in the new look.
  new MutationObserver(() => {
    readLook();
    initParticles();
    if (reduceMotion) still();
  }).observe(root, { attributes: true, attributeFilter: ['data-theme', 'data-plexus'] });

  function drawLines() {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const distance = Math.hypot(dx, dy);
        if (distance < connectionDistance) {
          const opacity = 1 - distance / connectionDistance;
          const gradient = ctx.createLinearGradient(
            particles[i].x, particles[i].y, particles[j].x, particles[j].y
          );
          gradient.addColorStop(0, ink(particles[i].hue, opacity * LOOK.line));
          gradient.addColorStop(1, ink(particles[j].hue, opacity * LOOK.line));
          ctx.strokeStyle = gradient;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
        }
      }
    }
  }

  function renderFrame() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (off) return;
    particles.forEach((p) => { p.update(); p.draw(); });
    drawLines();
  }

  function animate() {
    renderFrame();
    requestAnimationFrame(animate);
  }

  // Only wire the cursor-repel on devices with a real (fine, hovering) pointer.
  // On a touchscreen a tap fires a synthetic mousemove that would shove the
  // nearby particles aside — skip it so touch never disturbs the field.
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    window.addEventListener('mousemove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; });
    window.addEventListener('mouseleave', () => { mouse.x = null; mouse.y = null; });
  }
  window.addEventListener('resize', handleResize);

  resizeCanvas();
  if (reduceMotion) {
    still();
  } else {
    animate();
  }
})();
