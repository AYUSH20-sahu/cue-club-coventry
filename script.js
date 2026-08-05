/* ==================================================================
   THE CUE CLUB COVENTRY — motion & interaction layer
   Sections: 1) Lenis smooth scroll  2) GSAP reveals  3) Hero canvas
   4) Table scan-reveal canvases  5) Kinetic wordmark  6) Scoreboard
   Motion is progressively enhanced and degrades gracefully when libraries are unavailable.
   ================================================================== */

/* ---------------- 0. Defensive shim ----------------
   script.js is a single file end-to-end: if the GSAP/ScrollTrigger CDN
   tags fail to load (ad-blocker, offline, flaky network), an unguarded
   gsap.registerPlugin() below would throw immediately and silently
   kill everything after it in this file — including basic nav/menu
   wiring that has nothing to do with animation, AND would leave every
   `.reveal` / hero element stuck at opacity:0 forever since nothing
   would ever animate them in. A no-op gsap shim prevents the crash;
   this flag lets the rest of the file skip straight to a visible,
   static end-state instead of an invisible one when that happens. */
const motionLibsLoaded = !!(window.gsap && window.ScrollTrigger);
if (!window.gsap) {
  const noop = () => {};
  const chain = { to: () => chain, set: () => chain, fromTo: () => chain, from: () => chain, timeline: () => chain };
  window.gsap = Object.assign(() => chain, chain, {
    registerPlugin: noop,
    utils: { toArray: (sel) => Array.from(document.querySelectorAll(sel)) },
    ticker: { add: noop, lagSmoothing: noop }
  });
}
if (!window.ScrollTrigger) {
  window.ScrollTrigger = { create: () => {}, update: () => {}, refresh: () => {} };
}

gsap.registerPlugin(ScrollTrigger);

if (!motionLibsLoaded) {
  /* No animation library — skip straight to a fully visible, static
     page rather than leaving opacity:0 elements stranded. */
  document.querySelectorAll('.reveal, .hero-eyebrow, .hero-foot').forEach(el => {
    el.style.opacity = '1'; el.style.transform = 'none';
  });
  document.querySelectorAll('.hero h1 .line span, .kinetic-word .ch').forEach(el => {
    el.style.opacity = '1'; el.style.transform = 'none';
  });
  document.querySelectorAll('.stat-num').forEach(el => {
    const padLength = el.textContent.length;
    el.textContent = String(parseInt(el.dataset.count, 10)).padStart(padLength, '0');
  });
}

/* ---------------- 1. Lenis smooth scroll ---------------- */
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let lenis;
if (!prefersReducedMotion && window.Lenis) {
  lenis = new Lenis({ duration: 1.1, easing: (t) => 1 - Math.pow(1 - t, 3) });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
}

/* smooth-scroll for in-page nav links */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', (e) => {
    const target = document.querySelector(a.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    closeMobileMenu();
    if (lenis) lenis.scrollTo(target, { offset: -20 });
    else target.scrollIntoView({ behavior: 'smooth' });
  });
});

/* ---------------- 1b. Mobile nav (hamburger slide-out) ---------------- */
const navEl = document.querySelector('.nav');
const burger = document.getElementById('nav-burger');
const mobileMenu = document.getElementById('mobile-menu');

function openMobileMenu() {
  navEl.classList.add('menu-open');
  mobileMenu.classList.add('open');
  mobileMenu.setAttribute('aria-hidden', 'false');
  document.body.classList.add('menu-lock');
  burger.setAttribute('aria-expanded', 'true');
  burger.setAttribute('aria-label', 'Close menu');
  if (lenis) lenis.stop();
  const firstLink = mobileMenu.querySelector('a');
  if (firstLink) firstLink.focus({ preventScroll: true });
}
function closeMobileMenu() {
  const wasOpen = mobileMenu.classList.contains('open');
  navEl.classList.remove('menu-open');
  mobileMenu.classList.remove('open');
  mobileMenu.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('menu-lock');
  burger.setAttribute('aria-expanded', 'false');
  burger.setAttribute('aria-label', 'Open menu');
  if (lenis) lenis.start();
  if (wasOpen) burger.focus({ preventScroll: true });
}
if (burger) {
  burger.addEventListener('click', () => {
    mobileMenu.classList.contains('open') ? closeMobileMenu() : openMobileMenu();
  });
}
window.addEventListener('resize', () => {
  if (window.innerWidth > 820) closeMobileMenu();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeMobileMenu();
});

/* ---------------- 2. Page-load hero sequence ---------------- */
const heroTl = gsap.timeline({ defaults: { ease: 'power3.out' } });
heroTl
  .to('.hero-eyebrow', { opacity: 1, duration: 0.8, delay: 0.3 })
  .to('.hero h1 .line span', { y: '0%', duration: 1.1, stagger: 0.12 }, '-=0.5')
  .to('.hero-foot', { opacity: 1, duration: 0.8 }, '-=0.4');

/* ---------------- 3. Scroll reveals (generic) ---------------- */
gsap.utils.toArray('.reveal').forEach((el) => {
  gsap.to(el, {
    opacity: 1,
    y: 0,
    duration: 1,
    ease: 'power3.out',
    scrollTrigger: { trigger: el, start: 'top 88%', once: true }
  });
});

/* ---------------- 4. Scoreboard digit counters ---------------- */
document.querySelectorAll('.stat-num').forEach((el) => {
  const target = parseInt(el.dataset.count, 10);
  const padLength = el.textContent.length; // capture BEFORE animation overwrites it
  const obj = { val: 0 };
  ScrollTrigger.create({
    trigger: el,
    start: 'top 90%',
    once: true,
    onEnter: () => {
      gsap.to(obj, {
        val: target,
        duration: 1.4,
        ease: 'power2.out',
        onUpdate: () => { el.textContent = String(Math.round(obj.val)).padStart(padLength, '0'); }
      });
    }
  });
});

/* ---------------- 5. Kinetic wordmark: letters fly in & assemble ---------------- */
const kineticChars = gsap.utils.toArray('.kinetic-word .ch');
gsap.set(kineticChars, {
  x: (i, t) => t.dataset.x,
  y: (i, t) => t.dataset.y,
  rotate: (i, t) => t.dataset.r,
  opacity: 0
});
ScrollTrigger.create({
  trigger: '#kinetic',
  start: 'top 70%',
  once: true,
  onEnter: () => {
    gsap.to(kineticChars, {
      x: 0, y: 0, rotate: 0, opacity: 1,
      duration: 1.3, stagger: 0.12, ease: 'expo.out'
    });
  }
});

/* ==================================================================
   6. HERO — Three.js chalk-dust particle field
   Lightweight ambient particles drifting behind the hero headline,
   with a subtle parallax response to pointer movement.
   ================================================================== */
(function heroParticles() {
  const canvas = document.getElementById('hero-canvas');
  if (!canvas || !window.THREE) return;

  const heroEl = document.getElementById('hero');
  let width = heroEl.clientWidth, height = heroEl.clientHeight;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  } catch (err) {
    /* No WebGL support (old browser / disabled GPU) — the hero's CSS
       radial-gradient background still carries the section on its own,
       so just bail out quietly rather than throwing. */
    canvas.style.display = 'none';
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(width, height);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 100);
  camera.position.z = 12;

  const COUNT = prefersReducedMotion ? 0 : 260;
  const positions = new Float32Array(COUNT * 3);
  const speeds = new Float32Array(COUNT);
  for (let i = 0; i < COUNT; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 22;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 14;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 10;
    speeds[i] = 0.15 + Math.random() * 0.35;
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const material = new THREE.PointsMaterial({
    color: 0xc9a227,
    size: 0.045,
    transparent: true,
    opacity: 0.55,
    depthWrite: false
  });
  const points = new THREE.Points(geometry, material);
  scene.add(points);

  let mouseX = 0, mouseY = 0;
  window.addEventListener('pointermove', (e) => {
    mouseX = (e.clientX / window.innerWidth - 0.5);
    mouseY = (e.clientY / window.innerHeight - 0.5);
  });

  function animate() {
    requestAnimationFrame(animate);
    const pos = geometry.attributes.position.array;
    for (let i = 0; i < COUNT; i++) {
      pos[i * 3 + 1] += speeds[i] * 0.006;
      if (pos[i * 3 + 1] > 7) pos[i * 3 + 1] = -7;
    }
    geometry.attributes.position.needsUpdate = true;

    camera.position.x += (mouseX * 1.2 - camera.position.x) * 0.03;
    camera.position.y += (-mouseY * 0.8 - camera.position.y) * 0.03;
    camera.lookAt(0, 0, 0);

    renderer.render(scene, camera);
  }
  if (COUNT > 0) animate(); else renderer.render(scene, camera);

  window.addEventListener('resize', () => {
    width = heroEl.clientWidth; height = heroEl.clientHeight;
    camera.aspect = width / height; camera.updateProjectionMatrix();
    renderer.setSize(width, height);
  });
})();

/* ==================================================================
   7. TABLE CARDS — procedural felt + wireframe scan-reveal
   Each .table-card canvas paints a stylised table-cloth gradient,
   then a horizontal wireframe grid sweeps across it once, scrubbed
   by scroll position — mirroring the reference reel's scan effect,
   but built entirely in code (no video asset dependency).
   ================================================================== */
document.querySelectorAll('[data-scan]').forEach((card, idx) => {
  const canvas = card.querySelector('canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let w, h, dpr = Math.min(window.devicePixelRatio, 2);

  function size() {
    w = card.clientWidth; h = card.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  size();
  window.addEventListener('resize', size);

  const hueSets = [
    ['#0f3d2c', '#1c6b4f'],
    ['#3d2c0f', '#6b4f1c'],
    ['#12203c', '#1c3f6b']
  ];
  const [c1, c2] = hueSets[idx % hueSets.length];

  function draw(progress) {
    ctx.clearRect(0, 0, w, h);
    const grad = ctx.createRadialGradient(w * 0.7, h * 0.15, 10, w * 0.5, h * 0.5, w * 0.9);
    grad.addColorStop(0, c2);
    grad.addColorStop(1, c1);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    /* subtle diagonal felt weave */
    ctx.strokeStyle = 'rgba(255,255,255,0.03)';
    ctx.lineWidth = 1;
    for (let x = -h; x < w; x += 14) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + h, h); ctx.stroke();
    }

    /* wireframe scan sweep, position driven by scroll progress */
    const sweepY = h * progress;
    ctx.strokeStyle = 'rgba(201,162,39,0.55)';
    ctx.lineWidth = 1;
    const gridSize = 24;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, Math.max(0, sweepY - 90), w, 90);
    ctx.clip();
    for (let x = 0; x <= w; x += gridSize) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
    for (let y = 0; y <= h; y += gridSize) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
    ctx.restore();

    /* bright leading edge of the scan line */
    ctx.strokeStyle = 'rgba(230,199,101,0.9)';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(0, sweepY); ctx.lineTo(w, sweepY); ctx.stroke();
  }

  draw(0);

  ScrollTrigger.create({
    trigger: card,
    start: 'top 85%',
    end: 'top 20%',
    scrub: 0.6,
    onUpdate: (self) => draw(self.progress)
  });
});

/* refresh ScrollTrigger once fonts/layout settle */
window.addEventListener('load', () => ScrollTrigger.refresh());
