/* ==========================================================================
   OligoFlora Sorocaba — app.js
   Lenis smooth scroll + GSAP ScrollTrigger choreography + carousels
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

  /* ---------------- Footer year ---------------- */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------------- Loader ---------------- */
  const loader = document.getElementById('loader');
  const loaderBar = document.getElementById('loader-bar');
  const loaderPercent = document.getElementById('loader-percent');
  const heroVideo = document.getElementById('heroVideo');

  document.body.style.overflow = 'hidden';

  let progress = 0;
  const loaderTimer = setInterval(() => {
    progress = Math.min(progress + Math.random() * 18, 92);
    loaderBar.style.setProperty('--loader-progress', progress + '%');
    loaderPercent.textContent = Math.round(progress) + '%';
  }, 160);

  function finishLoading() {
    clearInterval(loaderTimer);
    loaderBar.style.setProperty('--loader-progress', '100%');
    loaderPercent.textContent = '100%';
    setTimeout(() => {
      loader.classList.add('hidden');
      document.body.style.overflow = '';
      startHeroEntrance();
    }, 350);
  }

  let heroReady = false;
  function markHeroReady() {
    if (heroReady) return;
    heroReady = true;
    heroVideo.classList.add('loaded');
  }
  if (heroVideo) {
    heroVideo.addEventListener('canplaythrough', markHeroReady, { once: true });
    heroVideo.addEventListener('loadeddata', markHeroReady, { once: true });
  }

  window.addEventListener('load', () => {
    // Give the hero video a brief moment to start decoding, then reveal regardless
    setTimeout(finishLoading, 500);
  });
  // Safety net in case 'load' takes too long
  setTimeout(finishLoading, 4000);

  /* ---------------- Lenis smooth scroll ---------------- */
  let lenis;
  if (window.Lenis) {
    lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenis.on('scroll', ScrollTrigger && ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  /* ---------------- Anchor smooth scroll ---------------- */
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (id.length < 2) return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      if (lenis) lenis.scrollTo(target, { offset: -70 });
      else target.scrollIntoView({ behavior: 'smooth' });
      navLinks.classList.remove('open');
    });
  });

  /* ---------------- Navbar scroll state ---------------- */
  const header = document.getElementById('siteHeader');
  const onScrollNav = () => {
    if (window.scrollY > 60) header.classList.add('scrolled');
    else header.classList.remove('scrolled');
  };
  window.addEventListener('scroll', onScrollNav, { passive: true });
  onScrollNav();

  /* ---------------- Mobile nav toggle ---------------- */
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');
  navToggle?.addEventListener('click', () => navLinks.classList.toggle('open'));

  /* ---------------- Hero particles ---------------- */
  const particlesWrap = document.getElementById('heroParticles');
  if (particlesWrap) {
    const count = window.innerWidth < 768 ? 12 : 26;
    for (let i = 0; i < count; i++) {
      const p = document.createElement('span');
      p.style.left = Math.random() * 100 + '%';
      p.style.animationDuration = 10 + Math.random() * 14 + 's';
      p.style.animationDelay = Math.random() * 12 + 's';
      p.style.opacity = 0.3 + Math.random() * 0.4;
      particlesWrap.appendChild(p);
    }
  }

  /* ---------------- GSAP + ScrollTrigger reveal system ---------------- */
  if (window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);

    document.querySelectorAll('[data-reveal]').forEach((el) => {
      const anim = el.dataset.anim || 'fade-up';
      const delay = parseFloat(el.dataset.delay || '0');
      let fromVars = { opacity: 0 };

      if (anim === 'fade-up') fromVars = { opacity: 0, y: 44 };
      else if (anim === 'slide-right') fromVars = { opacity: 0, x: -60 };
      else if (anim === 'slide-left') fromVars = { opacity: 0, x: 60 };
      else if (anim === 'scale-up') fromVars = { opacity: 0, scale: 0.88 };

      gsap.fromTo(
        el,
        fromVars,
        {
          opacity: 1,
          y: 0,
          x: 0,
          scale: 1,
          duration: 1,
          delay,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 88%',
            toggleActions: 'play none none reverse',
          },
        }
      );
    });

    /* ---------------- Counters ---------------- */
    document.querySelectorAll('.stat-value').forEach((el) => {
      const target = parseFloat(el.dataset.value);
      const decimals = parseInt(el.dataset.decimals || '0', 10);
      gsap.fromTo(
        el,
        { textContent: 0 },
        {
          textContent: target,
          duration: 2,
          ease: 'power1.out',
          snap: { textContent: decimals === 0 ? 1 : 0.01 },
          scrollTrigger: {
            trigger: el,
            start: 'top 85%',
            toggleActions: 'play none none none',
          },
          onUpdate: function () {
            el.textContent = Number(el.textContent).toLocaleString('pt-BR');
          },
        }
      );
    });

    ScrollTrigger.refresh();
  }

  function startHeroEntrance() {
    // Reveal system already animates hero elements on load since they sit
    // above the fold and satisfy the ScrollTrigger start condition immediately.
    if (window.ScrollTrigger) ScrollTrigger.refresh();
  }

  /* ---------------- Generic snap carousel with autoplay ---------------- */
  function initCarousel({ trackId, prevId, nextId, dotsId, interval = 4800 }) {
    const track = document.getElementById(trackId);
    if (!track) return;
    const prevBtn = document.getElementById(prevId);
    const nextBtn = document.getElementById(nextId);
    const dotsWrap = document.getElementById(dotsId);
    const cards = Array.from(track.children);
    if (!cards.length) return;

    const dots = cards.map((_, i) => {
      const d = document.createElement('span');
      if (i === 0) d.classList.add('active');
      d.addEventListener('click', () => scrollToIndex(i));
      dotsWrap?.appendChild(d);
      return d;
    });

    function step() {
      const style = getComputedStyle(track);
      const gap = parseFloat(style.columnGap || style.gap || '26');
      return cards[0].getBoundingClientRect().width + gap;
    }
    function currentIndex() {
      return Math.round(track.scrollLeft / step());
    }
    function updateDots() {
      const idx = Math.min(Math.max(currentIndex(), 0), dots.length - 1);
      dots.forEach((d, i) => d.classList.toggle('active', i === idx));
    }
    function scrollToIndex(i) {
      const clamped = Math.max(0, Math.min(i, cards.length - 1));
      track.scrollTo({ left: clamped * step(), behavior: 'smooth' });
    }

    prevBtn?.addEventListener('click', () => scrollToIndex(currentIndex() - 1));
    nextBtn?.addEventListener('click', () => scrollToIndex(currentIndex() + 1));

    let scrollTimeout;
    track.addEventListener(
      'scroll',
      () => {
        clearTimeout(scrollTimeout);
        scrollTimeout = setTimeout(updateDots, 80);
      },
      { passive: true }
    );

    let autoplayTimer;
    function startAutoplay() {
      stopAutoplay();
      autoplayTimer = setInterval(() => {
        const next = (currentIndex() + 1) % cards.length;
        scrollToIndex(next);
      }, interval);
    }
    function stopAutoplay() {
      clearInterval(autoplayTimer);
    }
    track.addEventListener('mouseenter', stopAutoplay);
    track.addEventListener('mouseleave', startAutoplay);
    track.addEventListener('touchstart', stopAutoplay, { passive: true });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stopAutoplay();
      else startAutoplay();
    });

    startAutoplay();
  }

  initCarousel({ trackId: 'resultsTrack', prevId: 'resultsPrev', nextId: 'resultsNext', dotsId: 'resultsDots', interval: 4200 });
  initCarousel({ trackId: 'testiTrack', prevId: 'testiPrev', nextId: 'testiNext', dotsId: 'testiDots', interval: 5200 });

  /* ---------------- Testimonial video play/pause (with audio) ---------------- */
  document.querySelectorAll('[data-video]').forEach((wrap) => {
    const video = wrap.querySelector('video');
    const btn = wrap.querySelector('.play-btn');
    if (!video || !btn) return;

    // Single delegated listener avoids any chance of a double-fire between
    // the button and the video element underneath it.
    wrap.addEventListener('click', () => {
      if (video.paused) {
        // Pause every other testimonial so only one plays with sound at a time
        document.querySelectorAll('[data-video]').forEach((otherWrap) => {
          if (otherWrap === wrap) return;
          const otherVideo = otherWrap.querySelector('video');
          if (otherVideo && !otherVideo.paused) {
            otherVideo.pause();
            otherWrap.classList.remove('playing');
          }
        });

        // These videos are never autoplayed (no autoplay attribute) and are
        // never marked muted in HTML, so play() here — triggered directly by
        // a click — is always allowed to start with sound.
        video.volume = 1;
        const playPromise = video.play();
        if (playPromise && typeof playPromise.then === 'function') {
          playPromise.then(() => wrap.classList.add('playing')).catch(() => {});
        } else {
          wrap.classList.add('playing');
        }
      } else {
        video.pause();
        wrap.classList.remove('playing');
      }
    });

    video.addEventListener('pause', () => wrap.classList.remove('playing'));
    video.addEventListener('ended', () => wrap.classList.remove('playing'));
  });
});
