/**
 * HomeLink — script.js
 * Handles: navbar, hero slider, card sliders, GSAP animations, back-to-top
 */

document.addEventListener('DOMContentLoaded', () => {

  /* ============================================================
     GSAP Registration + Safety Fallback
     ============================================================ */
  if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);
    initGSAP();
  }

  window.addEventListener('load', () => {
    if (typeof gsap === 'undefined') {
      document.querySelectorAll(
        '.hero__eyebrow,.hero__heading,.hero__sub,.hero__actions,.hero__stats,' +
        '.hero__slider,.step-card,.listing-card,.benefit-card,' +
        '.section-header,.landlord-cta__content'
      ).forEach(el => { el.style.opacity = '1'; el.style.transform = 'none'; });
    }
  });

  /* ============================================================
     NAVBAR — shadow on scroll
     ============================================================ */
  const navbar    = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const navMenu   = document.getElementById('nav-menu');

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 10);
  }, { passive: true });

  hamburger.addEventListener('click', () => {
    const isOpen = hamburger.classList.toggle('open');
    navMenu.classList.toggle('open', isOpen);
    hamburger.setAttribute('aria-expanded', String(isOpen));
  });

  document.querySelectorAll('.nav-link, .navbar__cta').forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('open');
      navMenu.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
    });
  });

  /* ============================================================
     HERO SLIDER
     ============================================================ */
  const heroTrack   = document.getElementById('slider-track');
  const heroPrev    = document.getElementById('slide-prev');
  const heroNext    = document.getElementById('slide-next');
  const heroDots    = document.querySelectorAll('#slider-dots .dot');
  const heroSlides  = document.querySelectorAll('#hero-slider .slide');
  const heroTotal   = heroSlides.length;
  let heroIndex     = 0;
  let heroTimer     = null;
  const HERO_INTERVAL = 4800;

  function heroGoTo(index) {
    heroIndex = (index + heroTotal) % heroTotal;
    heroTrack.style.transform = `translateX(-${heroIndex * 100}%)`;
    heroDots.forEach((dot, i) => {
      const active = i === heroIndex;
      dot.classList.toggle('active', active);
      dot.setAttribute('aria-selected', String(active));
    });
  }

  function heroStartAuto() {
    heroStopAuto();
    heroTimer = setInterval(() => heroGoTo(heroIndex + 1), HERO_INTERVAL);
  }

  function heroStopAuto() {
    if (heroTimer) { clearInterval(heroTimer); heroTimer = null; }
  }

  heroPrev.addEventListener('click', () => { heroGoTo(heroIndex - 1); heroStartAuto(); });
  heroNext.addEventListener('click', () => { heroGoTo(heroIndex + 1); heroStartAuto(); });

  heroDots.forEach((dot, i) => {
    dot.addEventListener('click', () => { heroGoTo(i); heroStartAuto(); });
  });

  const heroSliderEl = document.getElementById('hero-slider');
  heroSliderEl.addEventListener('mouseenter', heroStopAuto);
  heroSliderEl.addEventListener('mouseleave', heroStartAuto);

  heroSliderEl.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft')  { heroGoTo(heroIndex - 1); heroStartAuto(); }
    if (e.key === 'ArrowRight') { heroGoTo(heroIndex + 1); heroStartAuto(); }
  });

  let heroTouchX = 0;
  heroSliderEl.addEventListener('touchstart', (e) => { heroTouchX = e.changedTouches[0].clientX; }, { passive: true });
  heroSliderEl.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - heroTouchX;
    if (Math.abs(dx) > 40) { heroGoTo(dx < 0 ? heroIndex + 1 : heroIndex - 1); heroStartAuto(); }
  }, { passive: true });

  heroGoTo(0);
  heroStartAuto();

  /* ============================================================
     CARD SLIDERS — one per listing card
     Each [data-card-slider] gets its own independent slider
     ============================================================ */
  document.querySelectorAll('[data-card-slider]').forEach(slider => {
    const track  = slider.querySelector('.card-slider__track');
    const prev   = slider.querySelector('.card-slider__btn--prev');
    const next   = slider.querySelector('.card-slider__btn--next');
    const dots   = slider.querySelectorAll('.card-dot');
    const slides = slider.querySelectorAll('.card-slide');
    const total  = slides.length;
    let index    = 0;
    let timer    = null;
    const CARD_INTERVAL = 3200;

    function goTo(i) {
      index = (i + total) % total;
      track.style.transform = `translateX(-${index * 100}%)`;
      dots.forEach((d, j) => d.classList.toggle('active', j === index));
    }

    function startAuto() {
      stopAuto();
      timer = setInterval(() => goTo(index + 1), CARD_INTERVAL);
    }

    function stopAuto() {
      if (timer) { clearInterval(timer); timer = null; }
    }

    prev.addEventListener('click', (e) => { e.stopPropagation(); goTo(index - 1); startAuto(); });
    next.addEventListener('click', (e) => { e.stopPropagation(); goTo(index + 1); startAuto(); });

    // Touch swipe on card
    let touchX = 0;
    slider.addEventListener('touchstart', (e) => { touchX = e.changedTouches[0].clientX; }, { passive: true });
    slider.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - touchX;
      if (Math.abs(dx) > 30) { goTo(dx < 0 ? index + 1 : index - 1); startAuto(); }
    }, { passive: true });

    // Auto-play when card is hovered
    const card = slider.closest('.listing-card');
    if (card) {
      card.addEventListener('mouseenter', startAuto);
      card.addEventListener('mouseleave', stopAuto);
    }

    goTo(0);
  });

  /* ============================================================
     BACK TO TOP
     ============================================================ */
  const backToTop = document.getElementById('back-to-top');

  window.addEventListener('scroll', () => {
    backToTop.classList.toggle('visible', window.scrollY > 400);
  }, { passive: true });

  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ============================================================
     SMOOTH SCROLL — offset for sticky navbar
     ============================================================ */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      const offset = navbar.getBoundingClientRect().height;
      const top    = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });

  /* ============================================================
     GSAP ANIMATIONS
     ============================================================ */
  function initGSAP() {

    // ── Hero text ──
    gsap.set('.hero__eyebrow', { opacity: 0, y: 24 });
    gsap.set('.hero__heading',  { opacity: 0, y: 32 });
    gsap.set('.hero__sub',      { opacity: 0, y: 24 });
    gsap.set('.hero__actions',  { opacity: 0, y: 20 });
    gsap.set('.hero__stats',    { opacity: 0, y: 20 });

    gsap.timeline({ defaults: { ease: 'power3.out' } })
      .to('.hero__eyebrow', { opacity: 1, y: 0, duration: 0.7, clearProps: 'all' }, 0.2)
      .to('.hero__heading', { opacity: 1, y: 0, duration: 0.8, clearProps: 'all' }, 0.4)
      .to('.hero__sub',     { opacity: 1, y: 0, duration: 0.7, clearProps: 'all' }, 0.6)
      .to('.hero__actions', { opacity: 1, y: 0, duration: 0.6, clearProps: 'all' }, 0.75)
      .to('.hero__stats',   { opacity: 1, y: 0, duration: 0.6, clearProps: 'all' }, 0.9);

    // ── Hero slider ──
    gsap.set('.hero__slider', { x: 60, opacity: 0 });
    gsap.to('.hero__slider', { opacity: 1, x: 0, duration: 1, ease: 'power3.out', delay: 0.35, clearProps: 'all' });

    // ── Shared: reveal section header ──
    function revealHeader(trigger) {
      ScrollTrigger.create({
        trigger,
        start: 'top 82%',
        onEnter: () => {
          gsap.fromTo(`${trigger} .section-header`,
            { opacity: 0, y: 30 },
            { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out', clearProps: 'all' }
          );
        },
        once: true
      });
    }

    // ── How It Works ──
    revealHeader('#how-it-works');
    ScrollTrigger.create({
      trigger: '.steps-grid', start: 'top 80%',
      onEnter: () => gsap.fromTo('.step-card',
        { opacity: 0, y: 40 },
        { opacity: 1, y: 0, duration: 0.65, stagger: 0.15, ease: 'power3.out', clearProps: 'all' }
      ),
      once: true
    });

    // ── Listings ──
    revealHeader('#listings');
    ScrollTrigger.create({
      trigger: '.listings-grid', start: 'top 80%',
      onEnter: () => gsap.fromTo('.listing-card',
        { opacity: 0, y: 50 },
        { opacity: 1, y: 0, duration: 0.7, stagger: 0.18, ease: 'power3.out', clearProps: 'all' }
      ),
      once: true
    });

    // ── Benefits ──
    revealHeader('#benefits');
    ScrollTrigger.create({
      trigger: '.benefits__grid', start: 'top 82%',
      onEnter: () => gsap.fromTo('.benefit-card',
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 0.6, stagger: 0.12, ease: 'power3.out', clearProps: 'all' }
      ),
      once: true
    });

    // ── Landlord CTA ──
    ScrollTrigger.create({
      trigger: '#landlord', start: 'top 78%',
      onEnter: () => {
        gsap.fromTo('.landlord-cta__content',
          { opacity: 0, y: 50 },
          { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', clearProps: 'all' }
        );
        gsap.fromTo('.lc-stat',
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 0.6, stagger: 0.1, delay: 0.4, ease: 'power3.out', clearProps: 'all' }
        );
      },
      once: true
    });

  } // end initGSAP

});