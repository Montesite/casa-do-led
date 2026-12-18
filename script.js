/* ===========================
   SCROLL PROGRESS
=========================== */
const scrollProgress = document.getElementById('scrollProgress');
window.addEventListener('scroll', () => {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  scrollProgress.style.width = (window.scrollY / max * 100) + '%';
}, { passive: true });

/* ===========================
   HEADER SCROLL
=========================== */
const header = document.getElementById('header');
window.addEventListener('scroll', () => {
  header.classList.toggle('scrolled', window.scrollY > 20);
}, { passive: true });

/* ===========================
   MOBILE MENU
=========================== */
const menuToggle = document.getElementById('menuToggle');
const navMenu    = document.getElementById('navMenu');

menuToggle.addEventListener('click', () => {
  const open = navMenu.classList.toggle('open');
  menuToggle.classList.toggle('open', open);
  document.body.style.overflow = open ? 'hidden' : '';
});

navMenu.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    navMenu.classList.remove('open');
    menuToggle.classList.remove('open');
    document.body.style.overflow = '';
  });
});

/* ===========================
   HERO PARTICLES
=========================== */
(function createParticles() {
  const container = document.getElementById('heroParticles');
  if (!container) return;

  const colors = [
    'rgba(21,101,216,.7)',
    'rgba(58,141,255,.6)',
    'rgba(245,194,0,.55)',
    'rgba(24,184,24,.5)',
    'rgba(155,89,182,.4)',
  ];

  for (let i = 0; i < 55; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    const size = Math.random() * 4 + 1.5;
    const color = colors[Math.floor(Math.random() * colors.length)];
    const duration = Math.random() * 14 + 10;
    const delay = Math.random() * 18;
    const left = Math.random() * 100;

    Object.assign(p.style, {
      width:  size + 'px',
      height: size + 'px',
      background: color,
      left: left + '%',
      bottom: '-10px',
      animationDuration: duration + 's',
      animationDelay: delay + 's',
      boxShadow: `0 0 ${size * 3}px ${color}`,
    });

    container.appendChild(p);
  }
})();

/* ===========================
   REVEAL ON SCROLL
=========================== */
const revealEls = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

revealEls.forEach(el => revealObserver.observe(el));

/* ===========================
   ANIMATED COUNTERS
=========================== */
function animateCounter(el) {
  const target = parseInt(el.dataset.target, 10);
  const duration = 1800;
  const start = performance.now();

  function step(now) {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const ease = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.round(ease * target).toLocaleString('pt-BR');
    if (progress < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      animateCounter(entry.target);
      counterObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });

document.querySelectorAll('.stat-num').forEach(el => counterObserver.observe(el));

/* ===========================
   BACK TO TOP
=========================== */
const backToTop = document.getElementById('backToTop');

window.addEventListener('scroll', () => {
  backToTop.classList.toggle('visible', window.scrollY > 400);
}, { passive: true });

backToTop.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

/* ===========================
   CONTACT FORM → WHATSAPP
=========================== */
const form = document.getElementById('contatoForm');
if (form) {
  form.addEventListener('submit', e => {
    e.preventDefault();

    const nome      = form.nome.value.trim();
    const telefone  = form.telefone.value.trim();
    const email     = form.email.value.trim();
    const mensagem  = form.mensagem.value.trim();

    const linhas = [
      `*Mensagem via site — Casa do Led*`,
      ``,
      `*Nome:* ${nome}`,
      `*Telefone:* ${telefone}`,
      email ? `*E-mail:* ${email}` : null,
      ``,
      `*Mensagem:*`,
      mensagem,
    ].filter(l => l !== null).join('\n');

    const url = `https://wa.me/5568996130111?text=${encodeURIComponent(linhas)}`;
    window.open(url, '_blank', 'noopener');

    form.reset();

    const btn = form.querySelector('.btn-form');
    const original = btn.innerHTML;
    btn.innerHTML = '<i class="fas fa-check"></i> Enviado!';
    btn.style.background = 'linear-gradient(135deg,#18B818,#0e8c0e)';
    setTimeout(() => {
      btn.innerHTML = original;
      btn.style.background = '';
    }, 3000);
  });
}

/* ===========================
   LED BACKGROUND MATRIX — RGB FULL SPECTRUM
=========================== */
(function initLEDMatrix() {
  const canvas = document.createElement('canvas');
  Object.assign(canvas.style, {
    position: 'fixed',
    inset: '0',
    width: '100%',
    height: '100%',
    pointerEvents: 'none',
    zIndex: '1',
  });
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');

  const SPACING    = 58;   // grid pitch (px)
  const MAX_ACTIVE = 42;   // max LEDs lit at once
  const LERP_SPEED = 0.05; // fade speed
  const ACTIVATE_EVERY = 2; // frames between activations

  let leds  = [];
  let frame = 0;

  // Hue bands that look vivid and distinct (skips muddy yellowy-greens)
  const HUE_BANDS = [
    [0,   20],   // red
    [20,  45],   // orange
    [45,  65],   // yellow
    [90,  150],  // green / lime
    [160, 200],  // cyan / teal
    [200, 250],  // blue
    [250, 290],  // indigo / violet
    [290, 330],  // magenta / pink
    [330, 360],  // rose / red
  ];

  function randomHue() {
    const band = HUE_BANDS[Math.floor(Math.random() * HUE_BANDS.length)];
    return band[0] + Math.random() * (band[1] - band[0]);
  }

  function resize() {
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
    buildGrid();
  }

  function buildGrid() {
    leds = [];
    const W = canvas.width;
    const H = canvas.height;
    let row = 0;
    for (let y = SPACING * 0.6; y < H + SPACING; y += SPACING, row++) {
      const xOff = (row % 2) * (SPACING * 0.5);
      for (let x = SPACING * 0.5 + xOff; x < W + SPACING; x += SPACING) {
        leds.push({ x, y, alpha: 0, target: 0, hue: 0, hold: 0 });
      }
    }
  }

  function tick() {
    frame++;
    const active = leds.filter(l => l.target > 0).length;

    if (active < MAX_ACTIVE && frame % ACTIVATE_EVERY === 0) {
      const pool = leds.filter(l => l.target === 0 && l.alpha < 0.03);
      if (pool.length) {
        const led   = pool[Math.floor(Math.random() * pool.length)];
        led.hue     = randomHue();
        led.target  = 0.45 + Math.random() * 0.50;
        led.hold    = 45 + Math.floor(Math.random() * 110);
      }
    }

    leds.forEach(l => {
      if (l.target > 0 && --l.hold <= 0) l.target = 0;
      l.alpha += (l.target - l.alpha) * LERP_SPEED;
    });
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    leds.forEach(({ x, y, alpha, hue }) => {
      if (alpha < 0.007) return;

      const sat = 100;
      const lit = 62;
      const glowR = 30 + alpha * 24;

      // Outer glow
      const grad = ctx.createRadialGradient(x, y, 0, x, y, glowR);
      grad.addColorStop(0,    `hsla(${hue},${sat}%,${lit}%,${(alpha * 0.88).toFixed(3)})`);
      grad.addColorStop(0.40, `hsla(${hue},${sat}%,${lit}%,${(alpha * 0.20).toFixed(3)})`);
      grad.addColorStop(1,    `hsla(${hue},${sat}%,${lit}%,0)`);
      ctx.beginPath();
      ctx.arc(x, y, glowR, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();

      // LED body dot
      ctx.beginPath();
      ctx.arc(x, y, 2.8, 0, Math.PI * 2);
      ctx.fillStyle = `hsla(${hue},${sat}%,${lit + 10}%,${Math.min(1, alpha * 1.8).toFixed(3)})`;
      ctx.fill();

      // Specular white center
      ctx.beginPath();
      ctx.arc(x, y, 1.2, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,255,255,${(alpha * 0.9).toFixed(3)})`;
      ctx.fill();
    });
  }

  function loop() { tick(); draw(); requestAnimationFrame(loop); }

  resize();
  window.addEventListener('resize', resize, { passive: true });
  loop();
})();

/* ===========================
   SMOOTH SCROLL (fallback)
=========================== */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', e => {
    const target = document.querySelector(anchor.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    const offset = document.getElementById('header')?.offsetHeight ?? 68;
    window.scrollTo({ top: target.offsetTop - offset, behavior: 'smooth' });
  });
});

/* ===========================
   3D TILT + CARD SPOTLIGHT
=========================== */
(function initTilt() {
  const cards = document.querySelectorAll('.produto-card, .servico-card, .mvv-card, .plano-card');

  cards.forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const cx = rect.left + rect.width  / 2;
      const cy = rect.top  + rect.height / 2;
      const dx = (e.clientX - cx) / (rect.width  / 2);
      const dy = (e.clientY - cy) / (rect.height / 2);

      const isDestaque = card.classList.contains('plano-card--destaque');
      const base = isDestaque ? 'scale(1.03)' : '';
      card.style.transform = `${base} perspective(700px) rotateX(${-dy * 7}deg) rotateY(${dx * 7}deg) translateY(-6px)`;

      const px = ((e.clientX - rect.left) / rect.width  * 100).toFixed(1) + '%';
      const py = ((e.clientY - rect.top)  / rect.height * 100).toFixed(1) + '%';
      card.style.setProperty('--mx', px);
      card.style.setProperty('--my', py);
    }, { passive: true });

    card.addEventListener('mouseleave', () => {
      const isDestaque = card.classList.contains('plano-card--destaque');
      card.style.transform = isDestaque ? 'scale(1.03)' : '';
    });
  });
})();

/* ===========================
   STAGGER REVEAL DELAYS
=========================== */
document.querySelectorAll('.produtos-grid, .servicos-grid, .mvv-grid, .planos-grid, .stats-grid').forEach(grid => {
  [...grid.children].forEach((child, i) => {
    child.style.transitionDelay = (i * 0.09) + 's';
  });
});

/* ===========================
   MAGNETIC BUTTONS
=========================== */
(function initMagnetic() {
  if (window.matchMedia('(hover: none)').matches) return;

  document.querySelectorAll('.btn-cta, .btn-header-wpp, .wpp-float').forEach(btn => {
    btn.addEventListener('mousemove', e => {
      const rect = btn.getBoundingClientRect();
      const dx = (e.clientX - (rect.left + rect.width  / 2)) * 0.32;
      const dy = (e.clientY - (rect.top  + rect.height / 2)) * 0.32;
      btn.style.transform = `translate(${dx}px, ${dy}px)`;
    }, { passive: true });

    btn.addEventListener('mouseleave', () => {
      btn.style.transition = 'transform .5s cubic-bezier(.4,0,.2,1)';
      btn.style.transform  = '';
      setTimeout(() => { btn.style.transition = ''; }, 520);
    });
  });
})();
