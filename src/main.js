import './styles.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { Flip } from 'gsap/Flip';
import Lenis from 'lenis';
import { portfolioData, getPortfolioStats, RESUME_URL, RESUME_FILENAME } from './data/portfolio.js';
import { initBackgroundOrbs } from './backgroundOrbs.js';
import { getSkillIconSVG } from './techIcons.js';

gsap.registerPlugin(ScrollTrigger, SplitText, Flip);

// ==========================================================================
// SHARED MOTION SETTINGS (SINGLE SOURCE OF TRUTH)
// ==========================================================================
export const MOTION = {
  duration: {
    fast: 0.15,   // 150ms
    base: 0.3,    // 300ms
    slow: 0.6,    // 600ms
    reveal: 0.8,  // 800ms
  },
  ease: {
    out: 'power3.out',     // matches cubic-bezier(0.22, 1, 0.36, 1)
    inOut: 'power2.inOut', // matches cubic-bezier(0.65, 0, 0.35, 1)
    expo: 'expo.out',
  },
  stagger: {
    letter: 0.03,
    word: 0.06,
    chip: 0.025,
    card: 0.08,
  },
};

// ==========================================================================
// ENVIRONMENT & MOTION FLAGS
// ==========================================================================
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isFinePointer = window.matchMedia('(pointer: fine)').matches;

const html = document.documentElement;
const body = document.body;
const navbar = document.getElementById('navbar');
const progressBar = document.querySelector('.scroll-progress');
const themeToggle = document.getElementById('theme-toggle');
const mobileToggle = document.getElementById('mobile-toggle');
const mobileMenu = document.getElementById('mobile-menu');
const navLinks = Array.from(document.querySelectorAll('.nav-links a'));
const navPill = document.querySelector('.nav-pill');

let lenis = null;
let roleInterval = null;
let cleanupListeners = [];

// ==========================================================================
// UTILITIES
// ==========================================================================
function escapeHTML(str) {
  if (typeof str !== 'string') return '';
  return str.replace(/[&<>'"]/g, (tag) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    "'": '&#39;',
    '"': '&quot;',
  }[tag] || tag));
}

function safeUrl(url) {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/') || trimmed.startsWith('#')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:' ? parsed.href : '';
  } catch {
    return '';
  }
}

function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.setAttribute('aria-hidden', 'false');
  toast.classList.add('is-visible');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => {
    toast.classList.remove('is-visible');
    toast.setAttribute('aria-hidden', 'true');
  }, 2600);
}

async function apiRequest(path, options = {}) {
  const response = await fetch(path, options);
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || 'Request failed');
  }
  return data;
}

function getNavOffset() {
  return (navbar?.offsetHeight || 80) + 12;
}

function scrollToTarget(selector) {
  if (!selector || selector === '#') return;
  const target = selector === '#hero' ? 0 : document.querySelector(selector);
  if (target === null) return;

  if (lenis && !prefersReducedMotion) {
    if (target === 0) {
      lenis.scrollTo(0, { duration: 1.0 });
    } else {
      lenis.scrollTo(target, { offset: -getNavOffset(), duration: 1.0 });
    }
  } else {
    if (target === 0) {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    } else {
      const top = target.getBoundingClientRect().top + window.scrollY - getNavOffset();
      window.scrollTo({ top: Math.max(0, top), behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    }
  }
}

// ==========================================================================
// THEME TOGGLE
// ==========================================================================
function syncThemeButton() {
  const isLight = html.getAttribute('data-theme') === 'light';
  themeToggle?.setAttribute('aria-pressed', String(isLight));
  themeToggle?.setAttribute('aria-label', isLight ? 'Switch to dark theme' : 'Switch to light theme');
}

syncThemeButton();

themeToggle?.addEventListener('click', () => {
  const current = html.getAttribute('data-theme') || 'dark';
  const next = current === 'dark' ? 'light' : 'dark';
  themeToggle.classList.remove('is-switching');
  void themeToggle.offsetWidth;
  themeToggle.classList.add('is-switching');
  html.setAttribute('data-theme', next);
  try {
    localStorage.setItem('theme', next);
  } catch {
    // Ignore storage errors in private browsing
  }
  syncThemeButton();
});

// ==========================================================================
// SMOOTH SCROLLING (LENIS + SCROLLTRIGGER)
// ==========================================================================
function initLenis() {
  if (prefersReducedMotion) return;

  lenis = new Lenis({
    duration: 1.15,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    touchMultiplier: 1.2,
  });

  lenis.on('scroll', ScrollTrigger.update);

  const rafTick = (time) => {
    lenis?.raf(time * 1000);
  };
  gsap.ticker.add(rafTick);
  gsap.ticker.lagSmoothing(0);

  cleanupListeners.push(() => {
    gsap.ticker.remove(rafTick);
    lenis?.destroy();
    lenis = null;
  });
}

// ==========================================================================
// NAVBAR: SLIDING PILL, GLASS SHRINK, AUTO-HIDE, MOBILE MENU
// ==========================================================================
function moveNavPill(activeLink, immediate = false) {
  if (!navPill || !activeLink || window.innerWidth < 900) {
    if (navPill) gsap.set(navPill, { opacity: 0 });
    return;
  }
  const container = activeLink.closest('.nav-center');
  if (!container) return;

  const containerRect = container.getBoundingClientRect();
  const linkRect = activeLink.getBoundingClientRect();
  const x = linkRect.left - containerRect.left;
  const width = linkRect.width;

  if (immediate || prefersReducedMotion) {
    gsap.set(navPill, { x, width, opacity: 1 });
  } else {
    gsap.to(navPill, {
      x,
      width,
      opacity: 1,
      duration: 0.45,
      ease: 'expo.out',
      overwrite: 'auto',
    });
  }
}

function setActiveNavSection(id, immediate = false) {
  let matched = null;
  navLinks.forEach((link) => {
    const isMatch = link.dataset.nav === id;
    link.classList.toggle('is-active', isMatch);
    if (isMatch) matched = link;
  });
  if (matched) moveNavPill(matched, immediate);
}

function initNavbar() {
  const hero = document.getElementById('hero');
  const observedSections = Array.from(document.querySelectorAll('#hero, #about, #skills, #projects, #experience, #interests, #contact'));

  // Active section observer
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((e) => e.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
      if (visible.length) {
        setActiveNavSection(visible[0].target.id);
      }
    },
    {
      rootMargin: '-28% 0px -55% 0px',
      threshold: [0.05, 0.25, 0.5],
    }
  );
  observedSections.forEach((sec) => sectionObserver.observe(sec));

  // Initial pill position
  const initialActive = navLinks.find((l) => l.classList.contains('is-active')) || navLinks[0];
  requestAnimationFrame(() => moveNavPill(initialActive, true));

  const onResize = () => {
    const current = navLinks.find((l) => l.classList.contains('is-active')) || navLinks[0];
    moveNavPill(current, true);
  };
  window.addEventListener('resize', onResize, { passive: true });
  cleanupListeners.push(() => {
    sectionObserver.disconnect();
    window.removeEventListener('resize', onResize);
  });

  // Scroll glass / shrink / auto-hide / progress bar
  let lastY = window.scrollY;
  const onScroll = () => {
    const y = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(1, Math.max(0, y / docHeight)) : 0;

    if (progressBar) {
      progressBar.style.transform = `scaleX(${progress})`;
    }

    if (navbar) {
      navbar.classList.toggle('is-scrolled', y > 100);
      const heroBottom = (hero?.offsetHeight || 720) - 80;
      const isMenuOpen = body.classList.contains('menu-open');
      if (!isMenuOpen && y > heroBottom && y > lastY + 8) {
        navbar.classList.add('is-hidden');
      } else if (y < lastY - 6 || y <= heroBottom) {
        navbar.classList.remove('is-hidden');
      }
    }

    if (y < 60) {
      setActiveNavSection('hero');
    }

    lastY = y;
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  cleanupListeners.push(() => window.removeEventListener('scroll', onScroll));

  // Anchor smooth scroll
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const href = anchor.getAttribute('href');
      if (!href || href === '#') return;
      if (href === '#hero' || document.querySelector(href)) {
        e.preventDefault();
        closeMobileMenu();
        scrollToTarget(href);
      }
    });
  });

  document.getElementById('back-to-top')?.addEventListener('click', () => scrollToTarget('#hero'));
}

function closeMobileMenu() {
  if (!mobileMenu || !mobileMenu.classList.contains('is-open')) return;
  mobileMenu.classList.remove('is-open');
  mobileMenu.setAttribute('aria-hidden', 'true');
  mobileToggle?.classList.remove('is-open');
  mobileToggle?.setAttribute('aria-expanded', 'false');
  body.classList.remove('menu-open');
  lenis?.start();
}

function openMobileMenu() {
  if (!mobileMenu) return;
  mobileMenu.classList.add('is-open');
  mobileMenu.setAttribute('aria-hidden', 'false');
  mobileToggle?.classList.add('is-open');
  mobileToggle?.setAttribute('aria-expanded', 'true');
  body.classList.add('menu-open');
  navbar?.classList.remove('is-hidden');
  lenis?.stop();

  const items = mobileMenu.querySelectorAll('.mobile-menu-links li');
  if (!prefersReducedMotion) {
    gsap.fromTo(
      items,
      { y: 28, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.55, stagger: 0.06, ease: 'expo.out', overwrite: 'auto' }
    );
  }
}

mobileToggle?.addEventListener('click', () => {
  if (mobileMenu?.classList.contains('is-open')) {
    closeMobileMenu();
  } else {
    openMobileMenu();
  }
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeMobileMenu();
    closeCertificateModal();
    const chat = document.getElementById('ai-assistant-chat');
    if (chat && !chat.classList.contains('hidden')) {
      chat.classList.add('hidden');
      document.getElementById('ai-assistant-toggle')?.setAttribute('aria-expanded', 'false');
    }
  }
});

// ==========================================================================
// HERO ANIMATIONS (GSAP INTRO + PARALLAX + ROLE ROTATOR + MAGNETIC BUTTONS)
// ==========================================================================
const ROLE_LABELS = [
  'OPEN SOURCE ENTHUSIAST',
  'CSIT STUDENT',
  'PROBLEM SOLVER',
  'MERN STACK DEVELOPER',
];

function startRoleRotator() {
  const el = document.getElementById('role-rotator-text');
  if (!el || prefersReducedMotion) return;

  let index = 0;
  clearInterval(roleInterval);
  roleInterval = setInterval(() => {
    index = (index + 1) % ROLE_LABELS.length;
    const nextRole = ROLE_LABELS[index];

    gsap.to(el, {
      yPercent: -65,
      opacity: 0,
      filter: 'blur(6px)',
      duration: 0.28,
      ease: MOTION.ease.inOut,
      onComplete: () => {
        el.textContent = nextRole;
        gsap.fromTo(
          el,
          { yPercent: 65, opacity: 0, filter: 'blur(6px)' },
          { yPercent: 0, opacity: 1, filter: 'blur(0px)', duration: 0.44, ease: MOTION.ease.out, clearProps: 'filter' }
        );
      },
    });
  }, 2800);
}

function initMagneticButtons() {
  if (!isFinePointer || prefersReducedMotion) return;

  // Hero pill buttons: max ±8px pull + cursor-origin fill sweep
  document.querySelectorAll('.magnetic-btn').forEach((btn) => {
    const xTo = gsap.quickTo(btn, 'x', { duration: 0.35, ease: MOTION.ease.out });
    const yTo = gsap.quickTo(btn, 'y', { duration: 0.35, ease: MOTION.ease.out });

    const onMove = (e) => {
      const rect = btn.getBoundingClientRect();
      const relX = e.clientX - rect.left;
      const relY = e.clientY - rect.top;
      btn.style.setProperty('--fill-x', `${relX}px`);
      btn.style.setProperty('--fill-y', `${relY}px`);

      const moveX = ((relX / rect.width) - 0.5) * 16;
      const moveY = ((relY / rect.height) - 0.5) * 12;
      xTo(Math.max(-8, Math.min(8, moveX)));
      yTo(Math.max(-8, Math.min(8, moveY)));
    };

    const onLeave = () => {
      xTo(0);
      yTo(0);
    };

    btn.addEventListener('pointermove', onMove);
    btn.addEventListener('pointerleave', onLeave);
    cleanupListeners.push(() => {
      btn.removeEventListener('pointermove', onMove);
      btn.removeEventListener('pointerleave', onLeave);
    });
  });

  // Social pills: gentler magnetic pull (max ±6px)
  document.querySelectorAll('.social-pill').forEach((pill) => {
    const xTo = gsap.quickTo(pill, 'x', { duration: 0.3, ease: MOTION.ease.out });
    const yTo = gsap.quickTo(pill, 'y', { duration: 0.3, ease: MOTION.ease.out });
    const onMove = (e) => {
      const rect = pill.getBoundingClientRect();
      const mx = ((e.clientX - rect.left) / rect.width - 0.5) * 12;
      const my = ((e.clientY - rect.top) / rect.height - 0.5) * 10;
      xTo(Math.max(-6, Math.min(6, mx)));
      yTo(Math.max(-6, Math.min(6, my)));
    };
    const onLeave = () => { xTo(0); yTo(0); };
    pill.addEventListener('pointermove', onMove);
    pill.addEventListener('pointerleave', onLeave);
    cleanupListeners.push(() => {
      pill.removeEventListener('pointermove', onMove);
      pill.removeEventListener('pointerleave', onLeave);
    });
  });
}

function initCustomCursor() {
  if (!isFinePointer || prefersReducedMotion) return;

  const dot = document.createElement('div');
  dot.className = 'cursor-dot';
  dot.setAttribute('aria-hidden', 'true');
  document.body.appendChild(dot);

  const xTo = gsap.quickTo(dot, 'left', { duration: 0.14, ease: 'power3.out' });
  const yTo = gsap.quickTo(dot, 'top', { duration: 0.14, ease: 'power3.out' });

  const onMove = (e) => {
    dot.classList.add('is-visible');
    xTo(e.clientX);
    yTo(e.clientY);
  };
  const onLeave = () => dot.classList.remove('is-visible');
  const onOver = (e) => {
    const interactive = e.target.closest('a, button, input, textarea, [role="tab"]');
    dot.classList.toggle('is-hovering', Boolean(interactive));
  };

  window.addEventListener('pointermove', onMove, { passive: true });
  document.addEventListener('pointerleave', onLeave);
  document.addEventListener('pointerover', onOver, { passive: true });
  cleanupListeners.push(() => {
    window.removeEventListener('pointermove', onMove);
    document.removeEventListener('pointerleave', onLeave);
    document.removeEventListener('pointerover', onOver);
    dot.remove();
  });
}

function initHeroParallaxAndScrub() {
  if (prefersReducedMotion) return;

  const hero = document.getElementById('hero');
  const bgWord = document.querySelector('.hero-bg-word');
  const portrait = document.querySelector('.hero-portrait-parallax');
  const leftBlock = document.querySelector('.hero-left');
  const rightBlock = document.querySelector('.hero-right');
  const glow = document.querySelector('.hero-glow');
  const scrollInd = document.querySelector('.hero-scroll-indicator');

  // Breathing ambient glow
  if (glow) {
    gsap.to(glow, {
      scale: 1.08,
      opacity: 0.85,
      duration: 6,
      ease: 'sine.inOut',
      yoyo: true,
      repeat: -1,
    });
  }

  // Desktop mouse parallax (pointer: fine only)
  if (isFinePointer && window.innerWidth >= 900 && hero) {
    const wordX = bgWord ? gsap.quickTo(bgWord, 'x', { duration: 0.8, ease: 'power3.out' }) : null;
    const wordY = bgWord ? gsap.quickTo(bgWord, 'y', { duration: 0.8, ease: 'power3.out' }) : null;
    const portX = portrait ? gsap.quickTo(portrait, 'x', { duration: 0.7, ease: 'power3.out' }) : null;
    const portY = portrait ? gsap.quickTo(portrait, 'y', { duration: 0.7, ease: 'power3.out' }) : null;
    const leftX = leftBlock ? gsap.quickTo(leftBlock, 'x', { duration: 0.85, ease: 'power3.out' }) : null;
    const rightX = rightBlock ? gsap.quickTo(rightBlock, 'x', { duration: 0.85, ease: 'power3.out' }) : null;

    const onPointerMove = (e) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2; // -1 to 1
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      wordX?.(nx * 12);
      wordY?.(ny * 8);
      portX?.(nx * 18);
      portY?.(ny * 10);
      leftX?.(nx * -6);
      rightX?.(nx * -6);
    };

    const onPointerLeave = () => {
      wordX?.(0); wordY?.(0);
      portX?.(0); portY?.(0);
      leftX?.(0); rightX?.(0);
    };

    hero.addEventListener('pointermove', onPointerMove, { passive: true });
    hero.addEventListener('pointerleave', onPointerLeave, { passive: true });
    cleanupListeners.push(() => {
      hero.removeEventListener('pointermove', onPointerMove);
      hero.removeEventListener('pointerleave', onPointerLeave);
    });
  }

  // Scroll-out parallax (desktop >=900px)
  const mm = gsap.matchMedia();
  mm.add('(min-width: 900px)', () => {
    const stBase = {
      trigger: '#hero',
      start: 'top top',
      end: 'bottom top',
      scrub: true,
    };

    if (bgWord) {
      gsap.to(bgWord, {
        yPercent: -15,
        scale: 1.15,
        opacity: 0,
        ease: 'none',
        scrollTrigger: stBase,
      });
    }
    if (portrait) {
      gsap.to(portrait, {
        y: 60,
        scale: 0.95,
        ease: 'none',
        scrollTrigger: stBase,
      });
    }
    if (leftBlock) {
      gsap.to(leftBlock, {
        y: -60,
        opacity: 0,
        ease: 'none',
        scrollTrigger: stBase,
      });
    }
    if (rightBlock) {
      gsap.to(rightBlock, {
        x: 40,
        opacity: 0,
        ease: 'none',
        scrollTrigger: stBase,
      });
    }
    if (scrollInd) {
      gsap.to(scrollInd, {
        opacity: 0,
        ease: 'none',
        scrollTrigger: {
          trigger: '#hero',
          start: 'top top',
          end: '5% top',
          scrub: true,
        },
      });
    }
  });
}

function playHeroIntro() {
  const nav = document.querySelector('.navbar');
  const glow = document.querySelector('.hero-glow');
  const bgWord = document.querySelector('.hero-bg-word');
  const portrait = document.querySelector('.hero-portrait-parallax');
  const hiLine = document.querySelector('.hero-line-1 .mask-inner');
  const nameAccent = document.querySelector('.hero-name-accent');
  const surname = document.querySelector('.hero-surname');
  const desc = document.querySelector('.hero-description');
  const roleLabel = document.querySelector('.hero-role-eyebrow');
  const roleLines = document.querySelectorAll('.hero-role-title .mask-inner');
  const btns = document.querySelectorAll('.hero-cta-group .hero-pill-btn');
  const scrollInd = document.querySelector('.hero-scroll-indicator');

  body.classList.remove('is-loading');

  // Reduced motion: simple 200ms fade-in
  if (prefersReducedMotion) {
    gsap.fromTo(
      [nav, glow, bgWord, portrait, hiLine, nameAccent, surname, desc, roleLabel, ...roleLines, ...btns, scrollInd].filter(Boolean),
      { opacity: 0 },
      { opacity: 1, duration: 0.2, clearProps: 'opacity' }
    );
    return;
  }

  const tl = gsap.timeline({
    defaults: { ease: MOTION.ease.out },
    onComplete: () => {
      gsap.set([bgWord, portrait], { clearProps: 'filter' });
      initHeroParallaxAndScrub();
      startRoleRotator();
    },
  });

  // Total hero intro under 1.2s
  if (nav) {
    tl.fromTo(nav, { yPercent: -100, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.5 }, 0.0);
  }
  if (glow) {
    tl.fromTo(glow, { scale: 0.78, opacity: 0 }, { scale: 1.04, opacity: 1, duration: 0.6 }, 0.05)
      .to(glow, { scale: 1, duration: 0.45, ease: MOTION.ease.inOut }, 0.65);
  }
  if (bgWord) {
    tl.fromTo(bgWord, { opacity: 0, scale: 1.04 }, { opacity: 1, scale: 1, duration: 0.75 }, 0.08);
  }
  if (portrait) {
    tl.fromTo(
      portrait,
      { scale: 0.9, opacity: 0 },
      { scale: 1, opacity: 1, duration: 0.75 },
      0.1
    );
  }
  if (hiLine) {
    tl.fromTo(hiLine, { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.45 }, 0.12);
  }
  if (nameAccent) {
    const nameSplit = SplitText.create(nameAccent, { type: 'chars', aria: 'auto' });
    gsap.set(nameAccent, { opacity: 1 });
    tl.fromTo(
      nameSplit.chars,
      { clipPath: 'inset(100% 0% 0% 0%)', yPercent: 35, opacity: 0 },
      {
        clipPath: 'inset(0% 0% 0% 0%)',
        yPercent: 0,
        opacity: 1,
        duration: 0.58,
        stagger: MOTION.stagger.letter,
        clearProps: 'clipPath',
        onComplete: () => {
          nameSplit.revert();
          nameAccent.classList.add('is-sheening');
          setTimeout(() => nameAccent.classList.remove('is-sheening'), 1100);
        },
      },
      0.2
    );
  }

  // 0.36 "Kumar Chaudhary" slides up cleanly
  if (surname) {
    tl.fromTo(
      surname,
      { yPercent: 55, opacity: 0 },
      { yPercent: 0, opacity: 1, duration: 0.5, ease: MOTION.ease.out },
      0.36
    );
  }

  // 0.44 Description fades up
  if (desc) {
    tl.fromTo(
      desc,
      { y: 16, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.48, ease: MOTION.ease.out },
      0.44
    );
  }

  // 0.46 Right block role label + FULL-STACK / DEVELOPER reveal
  if (roleLabel) {
    if (window.innerWidth < 768) {
      tl.fromTo(
        roleLabel,
        { y: 10, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.45, clearProps: 'clipPath,transform' },
        0.46
      );
    } else {
      tl.fromTo(
        roleLabel,
        { clipPath: 'inset(0 0 0 100%)', opacity: 0 },
        { clipPath: 'inset(0 0 0 0%)', opacity: 1, duration: 0.52, clearProps: 'clipPath' },
        0.46
      );
    }
  }
  if (roleLines.length) {
    tl.fromTo(
      roleLines,
      { yPercent: 85, opacity: 0 },
      { yPercent: 0, opacity: 1, duration: 0.5, stagger: 0.06, ease: MOTION.ease.out },
      0.5
    );
  }

  // 0.54 Buttons fade up with slight scale (0.95 -> 1)
  if (btns.length) {
    tl.fromTo(
      btns,
      { y: 16, scale: 0.95, opacity: 0 },
      { y: 0, scale: 1, opacity: 1, duration: 0.46, stagger: 0.07, clearProps: 'transform' },
      0.54
    );
  }

  // 0.68 Scroll indicator fades in (total intro completes ~1.08s)
  if (scrollInd) {
    tl.fromTo(
      scrollInd,
      { y: 10, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.4 },
      0.68
    );
  }
}

function waitForFontsThenIntro() {
  let started = false;
  const run = () => {
    if (started) return;
    started = true;
    playHeroIntro();
  };

  const fallback = setTimeout(run, 1500);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      clearTimeout(fallback);
      run();
    }).catch(run);
  }
}

// ==========================================================================
// SCROLL REVEALS FOR SECTIONS
// ==========================================================================
function initSectionReveals() {
  if (prefersReducedMotion) return;

  // Eyebrow fade + line draw
  document.querySelectorAll('.section-eyebrow').forEach((eyebrow) => {
    eyebrow.classList.add('is-pre-reveal');
    gsap.fromTo(
      eyebrow,
      { opacity: 0, x: -10 },
      {
        opacity: 1,
        x: 0,
        duration: MOTION.duration.base,
        ease: MOTION.ease.out,
        scrollTrigger: { trigger: eyebrow, start: 'top 84%', once: true },
        onStart: () => {
          eyebrow.classList.remove('is-pre-reveal');
          eyebrow.classList.add('is-revealed');
        },
      }
    );
  });

  // Section headings word-by-word mask reveal
  document.querySelectorAll('[data-split-heading]').forEach((heading) => {
    const split = SplitText.create(heading, { type: 'words', mask: 'words', aria: 'auto' });
    gsap.fromTo(
      split.words,
      { yPercent: 110, opacity: 0 },
      {
        yPercent: 0,
        opacity: 1,
        duration: MOTION.duration.reveal * 0.85,
        stagger: MOTION.stagger.word,
        ease: MOTION.ease.out,
        scrollTrigger: {
          trigger: heading,
          start: 'top 84%',
          once: true,
        },
        onComplete: () => split.revert(),
      }
    );
  });

  // Subtitles fade up after headings
  document.querySelectorAll('.section-subtitle').forEach((sub) => {
    gsap.fromTo(
      sub,
      { y: 16, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: MOTION.duration.slow,
        delay: 0.12,
        ease: MOTION.ease.out,
        scrollTrigger: { trigger: sub, start: 'top 84%', once: true },
      }
    );
  });

  // About photo clip-path reveal + subtle desktop scroll parallax (~30px slower)
  const aboutFrame = document.querySelector('.about-photo-frame');
  if (aboutFrame) {
    gsap.fromTo(
      aboutFrame,
      { clipPath: 'inset(12% 0% 0% 0%)', opacity: 0 },
      {
        clipPath: 'inset(0% 0% 0% 0%)',
        opacity: 1,
        duration: MOTION.duration.reveal,
        ease: MOTION.ease.out,
        clearProps: 'clipPath',
        scrollTrigger: { trigger: aboutFrame, start: 'top 82%', once: true },
      }
    );
    if (isFinePointer && window.innerWidth >= 900) {
      const aboutImg = aboutFrame.querySelector('img');
      if (aboutImg) {
        gsap.to(aboutImg, {
          y: 30,
          ease: 'none',
          scrollTrigger: {
            trigger: aboutFrame,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        });
      }
    }
  }

  // About highlight icons pop
  document.querySelectorAll('.about-highlight-icon').forEach((icon, i) => {
    gsap.fromTo(
      icon,
      { scale: 0.8, opacity: 0 },
      {
        scale: 1,
        opacity: 1,
        duration: MOTION.duration.base,
        delay: i * 0.08,
        ease: MOTION.ease.out,
        scrollTrigger: { trigger: icon, start: 'top 86%', once: true },
      }
    );
  });

  // Skill chips fast pop-in per card
  document.querySelectorAll('.skill-group-card').forEach((card) => {
    const chips = card.querySelectorAll('.skill-chip');
    if (!chips.length) return;
    gsap.fromTo(
      chips,
      { scale: 0.88, opacity: 0, y: 10 },
      {
        scale: 1,
        opacity: 1,
        y: 0,
        duration: MOTION.duration.base,
        stagger: MOTION.stagger.chip,
        ease: MOTION.ease.out,
        clearProps: 'transform',
        scrollTrigger: { trigger: card, start: 'top 82%', once: true },
      }
    );
  });

  // Beyond The Code: PASSIONS horizontal scroll parallax (~10% scroll speed, desktop)
  const passionsWord = document.querySelector('.interests-bg-word');
  if (passionsWord && isFinePointer && window.innerWidth >= 900) {
    gsap.to(passionsWord, {
      x: 72,
      ease: 'none',
      scrollTrigger: {
        trigger: '#interests',
        start: 'top bottom',
        end: 'bottom top',
        scrub: true,
      },
    });
  }

  // Footer giant ABINASH wordmark staggered char reveal
  const footerWordmark = document.querySelector('.footer-wordmark');
  if (footerWordmark) {
    const wmSplit = SplitText.create(footerWordmark, { type: 'chars', aria: 'none' });
    gsap.fromTo(
      wmSplit.chars,
      { yPercent: 60, opacity: 0 },
      {
        yPercent: 0,
        opacity: 1,
        duration: MOTION.duration.slow,
        stagger: 0.04,
        ease: MOTION.ease.out,
        scrollTrigger: { trigger: footerWordmark, start: 'top 92%', once: true },
        onComplete: () => wmSplit.revert(),
      }
    );
  }

  // Generic stagger cards (~18% visible, once)
  const revealGroups = [
    '.credentials-strip',
    '.about-subheading, .about-body, .about-edu-line, .about-highlight-item, .about-cta',
    '.skill-group-card',
    '.project-card',
    '.passions-gallery',
    '.contact-info, .contact-form',
    '.footer-grid > .footer-col',
  ];

  revealGroups.forEach((selector) => {
    const els = document.querySelectorAll(selector);
    if (!els.length) return;
    gsap.fromTo(
      els,
      { y: 24, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: MOTION.duration.slow,
        stagger: MOTION.stagger.card,
        ease: MOTION.ease.out,
        clearProps: 'transform',
        scrollTrigger: {
          trigger: els[0],
          start: 'top 82%',
          once: true,
        },
      }
    );
  });
}

function initTimelineScrollDraw() {
  const progress = document.getElementById('timeline-progress');
  const timeline = document.getElementById('timeline-list');
  const items = Array.from(document.querySelectorAll('.timeline-item'));
  if (!progress || !timeline || !items.length) return;

  if (prefersReducedMotion) {
    progress.style.transform = 'scaleY(1)';
    items.forEach((item) => item.classList.add('is-lit'));
    return;
  }

  gsap.fromTo(
    progress,
    { scaleY: 0 },
    {
      scaleY: 1,
      ease: 'none',
      scrollTrigger: {
        trigger: timeline,
        start: 'top 75%',
        end: 'bottom 55%',
        scrub: true,
      },
    }
  );

  items.forEach((item) => {
    const card = item.querySelector('.timeline-card');
    ScrollTrigger.create({
      trigger: item,
      start: 'top 62%',
      once: true,
      onEnter: () => {
        item.classList.add('is-lit');
        if (card) {
          gsap.fromTo(
            card,
            { x: 28, opacity: 0 },
            { x: 0, opacity: 1, duration: MOTION.duration.slow, ease: MOTION.ease.out, clearProps: 'transform' }
          );
        }
      },
    });
  });
}

// ==========================================================================
// COUNTERS (SEPARATE NUMERIC + SUFFIX — ZERO NaN)
// ==========================================================================
function setStatCounts(stats) {
  const map = {
    projects: Number(stats.projects) || portfolioData.projects.length,
    skills: Number(stats.skills) || portfolioData.skills.length,
    hackathons: Number(stats.hackathons) || portfolioData.stats.hackathons,
  };

  const els = document.querySelectorAll('.stat-number');
  const values = [map.projects, map.skills, map.hackathons];
  els.forEach((el, idx) => {
    const nextVal = values[idx];
    el.dataset.count = String(nextVal);
    if (el.dataset.counted === 'true') {
      gsap.killTweensOf(el);
      el.textContent = String(nextVal);
    }
  });
}

function initCounters() {
  const statEls = document.querySelectorAll('.stat-number, .stat-rank');
  if (!statEls.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const raw = Number.parseInt(el.dataset.count ?? el.textContent ?? '0', 10);
        const target = Number.isFinite(raw) ? Math.max(0, raw) : 0;
        el.dataset.counted = 'true';

        if (prefersReducedMotion || target === 0) {
          el.textContent = String(target);
        } else {
          const obj = { val: 0 };
          gsap.to(obj, {
            val: target,
            duration: 1.2,
            ease: 'power2.out',
            snap: { val: 1 },
            onUpdate: () => {
              el.textContent = String(Math.round(obj.val));
            },
            onComplete: () => {
              el.textContent = String(target);
            },
          });
        }
        observer.unobserve(el);
      });
    },
    { threshold: 0.4 }
  );

  statEls.forEach((el) => observer.observe(el));
}

// ==========================================================================
// RENDERERS (SKILLS, MARQUEE, PROJECTS, EXPERIENCE, CERTS)
// ==========================================================================
function renderMarquee(skills) {
  const track = document.getElementById('tech-marquee-track');
  if (!track || !skills.length) return;

  const chipsHtml = skills
    .map((skill) => `<span class="marquee-item">${getSkillIconSVG(skill)}<span>${escapeHTML(skill.name)}</span></span>`)
    .join('');

  // Duplicate for seamless infinite loop
  track.innerHTML = chipsHtml + chipsHtml;
}

const ABOUT_ICONS = {
  target:
    '<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/></svg>',
  rocket:
    '<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="M12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/></svg>',
  layers:
    '<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>',
};

function renderAboutHighlights(highlights) {
  const list = document.getElementById('about-highlights');
  if (!list || !Array.isArray(highlights) || !highlights.length) return;

  list.innerHTML = highlights
    .map(
      (item) => `
        <li class="about-highlight-item">
          <span class="about-highlight-icon">${ABOUT_ICONS[item.icon] || ABOUT_ICONS.target}</span>
          <div class="about-highlight-body">
            <strong>${escapeHTML(item.title || '')}</strong>
            <span>${escapeHTML(item.text || '')}</span>
          </div>
        </li>
      `
    )
    .join('');
}

function renderSkills(skills) {
  const grid = document.getElementById('skills-grid');
  if (!grid || !skills.length) return;

  const order = ['Frontend', 'Backend', 'Database', 'Tools'];
  const grouped = skills.reduce((acc, skill) => {
    const cat = skill.category || 'Tools';
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(skill);
    return acc;
  }, {});

  const sortedCats = Object.keys(grouped).sort((a, b) => {
    const ia = order.indexOf(a);
    const ib = order.indexOf(b);
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
  });

  grid.innerHTML = sortedCats
    .map((cat) => {
      const list = grouped[cat];
      return `
        <article class="skill-group-card">
          <div class="skill-group-header">
            <h3 class="skill-group-title">${escapeHTML(cat)}</h3>
            <span class="skill-group-count">${list.length}</span>
          </div>
          <div class="skill-chips">
            ${list
              .map(
                (skill) => `
                  <span class="skill-chip">
                    ${getSkillIconSVG(skill)}
                    <span>${escapeHTML(skill.name)}</span>
                  </span>
                `
              )
              .join('')}
          </div>
        </article>
      `;
    })
    .join('');

  renderMarquee(skills);
}

function getProjectCategory(project) {
  if (project.category) return project.category.toLowerCase();
  const tech = (project.techStack || []).join(' ').toLowerCase();
  if (tech.includes('node') || tech.includes('express') || tech.includes('mongodb') || tech.includes('socket')) {
    return 'fullstack';
  }
  if (tech.includes('react') || tech.includes('html') || tech.includes('css') || tech.includes('javascript') || tech.includes('vite')) {
    return 'frontend';
  }
  return 'tool';
}

function isPlaceholderProject(project) {
  return String(project?.title || '').trim().startsWith('[');
}

function getProjectInitials(title) {
  const clean = String(title || 'P').replace(/[\[\]]/g, '').trim();
  const words = clean.split(/\s+/).filter(Boolean);
  if (words.length >= 2) return (words[0][0] + words[1][0]).toUpperCase();
  return clean.slice(0, 2).toUpperCase() || 'PR';
}

function getVisibleProjects(projects) {
  const placeholders = projects.filter(isPlaceholderProject);
  if (import.meta.env.DEV && placeholders.length) {
    console.warn(
      '[portfolio] Placeholder project(s) detected (hidden in production builds):',
      placeholders.map((p) => p.title)
    );
  }
  return import.meta.env.PROD
    ? projects.filter((p) => !isPlaceholderProject(p))
    : projects;
}

function renderProjects(projects) {
  const grid = document.getElementById('projects-grid');
  if (!grid) return;

  const list = getVisibleProjects(projects.length ? projects : portfolioData.projects);

  grid.innerHTML = list
    .map((project) => {
      const cat = getProjectCategory(project);
      const title = escapeHTML(project.title || 'Project');
      const desc = escapeHTML(project.description || '');
      const roleText = project.role ? escapeHTML(project.role) : '';
      const tech = (project.techStack || []).map((t) => `<span>${escapeHTML(t)}</span>`).join('');
      const liveUrl = safeUrl(project.liveUrl);
      const githubUrl = safeUrl(project.githubUrl);
      const imgUrl = safeUrl(project.image);
      const initials = escapeHTML(getProjectInitials(project.title));
      const isMissingPlaceholder = isPlaceholderProject(project) && imgUrl.includes('project-slug');

      return `
        <article class="project-card" data-category="${escapeHTML(cat)}">
          <div class="project-media">
            <div class="project-fallback" aria-hidden="true">
              <span class="project-fallback-initials">${initials}</span>
            </div>
            ${
              imgUrl && !isMissingPlaceholder
                ? `<img src="${escapeHTML(imgUrl)}" alt="Screenshot of ${title}" loading="lazy" decoding="async" onerror="this.remove()" />`
                : ''
            }
          </div>
          <div class="project-body">
            <div class="project-meta-top">
              <span class="project-category-badge">${escapeHTML(cat)}</span>
            </div>
            <h3 class="project-title">${title}</h3>
            <p class="project-desc">${desc}</p>
            ${
              roleText
                ? `<p class="project-role">
                    <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M20 21a8 8 0 0 0-16 0"/></svg>
                    <span>${roleText}</span>
                  </p>`
                : ''
            }
            <div class="project-tech">${tech}</div>
            ${
              liveUrl || githubUrl
                ? `<div class="project-actions">
                    ${
                      liveUrl
                        ? `<a href="${escapeHTML(liveUrl)}" class="project-action-btn is-primary" target="_blank" rel="noopener noreferrer">
                            <span>Live</span>
                            <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
                          </a>`
                        : ''
                    }
                    ${
                      githubUrl
                        ? `<a href="${escapeHTML(githubUrl)}" class="project-action-btn" target="_blank" rel="noopener noreferrer">
                            <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg>
                            <span>GitHub</span>
                          </a>`
                        : ''
                    }
                  </div>`
                : ''
            }
          </div>
        </article>
      `;
    })
    .join('');

  initProjectFilters();
  initProjectCardEffects();
  return list;
}

function initProjectFilters() {
  const filterBar = document.querySelector('.project-filters');
  const indicator = document.querySelector('.filter-pill-indicator');
  const btns = Array.from(document.querySelectorAll('.filter-btn'));
  const cards = Array.from(document.querySelectorAll('.project-card'));
  if (!filterBar || !btns.length) return;

  // Hide empty category tabs (keep "All" always visible)
  const availableCategories = new Set(cards.map((c) => c.dataset.category));
  btns.forEach((btn) => {
    const filter = btn.dataset.filter || 'all';
    const isEmpty = filter !== 'all' && !availableCategories.has(filter);
    btn.classList.toggle('is-empty', isEmpty);
    if (isEmpty && btn.classList.contains('is-active')) {
      btn.classList.remove('is-active');
      btn.setAttribute('aria-selected', 'false');
    }
  });

  if (!btns.some((b) => b.classList.contains('is-active') && !b.classList.contains('is-empty'))) {
    const allBtn = btns.find((b) => b.dataset.filter === 'all') || btns[0];
    allBtn.classList.add('is-active');
    allBtn.setAttribute('aria-selected', 'true');
  }

  const moveIndicator = (btn, immediate = false) => {
    if (!indicator || !btn) return;
    const barRect = filterBar.getBoundingClientRect();
    const btnRect = btn.getBoundingClientRect();
    const x = btnRect.left - barRect.left - 5 + filterBar.scrollLeft;
    const width = btnRect.width;
    if (immediate || prefersReducedMotion) {
      gsap.set(indicator, { x, width });
    } else {
      gsap.to(indicator, { x, width, duration: 0.4, ease: 'expo.out', overwrite: 'auto' });
    }
  };

  const activeInit = btns.find((b) => b.classList.contains('is-active')) || btns[0];
  requestAnimationFrame(() => moveIndicator(activeInit, true));

  btns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter || 'all';
      btns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      moveIndicator(btn);

      if (prefersReducedMotion) {
        cards.forEach((card) => {
          const match = filter === 'all' || card.dataset.category === filter;
          card.classList.toggle('is-hidden', !match);
        });
        return;
      }

      const state = Flip.getState(cards);
      cards.forEach((card) => {
        const match = filter === 'all' || card.dataset.category === filter;
        card.classList.toggle('is-hidden', !match);
      });
      Flip.from(state, {
        duration: 0.55,
        ease: 'expo.out',
        scale: true,
        absolute: false,
        onEnter: (elements) => gsap.fromTo(elements, { opacity: 0, scale: 0.92 }, { opacity: 1, scale: 1, duration: 0.4 }),
        onLeave: (elements) => gsap.to(elements, { opacity: 0, scale: 0.92, duration: 0.25 }),
      });
      ScrollTrigger.refresh();
    });
  });

  window.addEventListener('resize', () => {
    const active = btns.find((b) => b.classList.contains('is-active')) || btns[0];
    moveIndicator(active, true);
  }, { passive: true });
}

function initProjectCardEffects() {
  if (!isFinePointer || prefersReducedMotion) return;

  document.querySelectorAll('.project-card').forEach((card) => {
    const onMove = (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty('--mx', `${x}px`);
      card.style.setProperty('--my', `${y}px`);

      const rotateY = ((x / rect.width) - 0.5) * 12; // max ±6°
      const rotateX = ((y / rect.height) - 0.5) * -12;
      gsap.to(card, {
        rotateX,
        rotateY,
        transformPerspective: 900,
        duration: 0.35,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    };

    const onLeave = () => {
      gsap.to(card, {
        rotateX: 0,
        rotateY: 0,
        duration: 0.5,
        ease: 'expo.out',
        overwrite: 'auto',
      });
    };

    card.addEventListener('pointermove', onMove);
    card.addEventListener('pointerleave', onLeave);
  });
}

function renderExperiences(experiences) {
  const container = document.getElementById('timeline-list');
  if (!container) return;

  const list = experiences.length ? experiences : portfolioData.timeline;
  const sorted = [...list].sort((a, b) => (a.order || 1) - (b.order || 1));

  container.innerHTML = sorted
    .map(
      (exp) => `
        <article class="timeline-item">
          <div class="timeline-dot" aria-hidden="true"></div>
          <div class="timeline-card">
            <span class="timeline-period">${escapeHTML(exp.period || '2026')}</span>
            <h3>${escapeHTML(exp.title || '')}</h3>
            <p>${escapeHTML(exp.description || '')}</p>
          </div>
        </article>
      `
    )
    .join('');

  initTimelineScrollDraw();
}

function getCertIconSVG(icon) {
  if (icon === 'star') {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>`;
  }
  if (icon === 'layout') {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/><path d="M9 21V9"/></svg>`;
  }
  if (icon === 'book') {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/></svg>`;
}

function renderCertifications(certifications) {
  const layout = document.getElementById('experience-grid');
  const block = document.getElementById('achievements-block');
  const list = document.getElementById('achievement-list');
  if (!layout || !block || !list) return;

  if (!certifications || !certifications.length) {
    block.hidden = true;
    layout.classList.add('is-single');
    return;
  }

  block.hidden = false;
  layout.classList.remove('is-single');

  const sorted = [...certifications].sort((a, b) => (a.order || 1) - (b.order || 1));
  list.innerHTML = sorted
    .map(
      (cert) => `
        <button type="button" class="achievement-card" data-cert-id="${escapeHTML(cert._id || cert.title)}">
          <span class="achievement-icon" aria-hidden="true">${getCertIconSVG(cert.icon)}</span>
          <span class="achievement-copy">
            <h4>${escapeHTML(cert.title || 'Certificate')}</h4>
            <p>${escapeHTML(cert.subtitle || '')}</p>
          </span>
        </button>
      `
    )
    .join('');

  list.querySelectorAll('.achievement-card').forEach((card, idx) => {
    card.addEventListener('click', () => openCertificateModal(sorted[idx]));
  });
}

// Certificate Modal
function openCertificateModal(cert) {
  const modal = document.getElementById('certificate-modal');
  if (!modal) return;

  const titleEl = document.getElementById('cert-modal-title');
  const subEl = document.getElementById('cert-modal-subtitle');
  const dateEl = document.getElementById('cert-modal-date');
  const iconEl = document.getElementById('cert-modal-icon');
  const previewEl = document.getElementById('cert-modal-preview');
  const actionBtn = document.getElementById('cert-modal-action-btn');

  if (titleEl) titleEl.textContent = cert.title || 'Certificate';
  if (subEl) subEl.textContent = cert.subtitle || '';
  if (dateEl) dateEl.textContent = `Issued: ${cert.issueDate || '2026'}`;
  if (iconEl) iconEl.innerHTML = getCertIconSVG(cert.icon);

  const credUrl = safeUrl(cert.credentialUrl);
  if (previewEl) {
    if (credUrl && credUrl.toLowerCase().endsWith('.pdf')) {
      previewEl.innerHTML = `<p>PDF certificate attached.</p><a href="${escapeHTML(credUrl)}" target="_blank" rel="noreferrer" class="btn-solid" style="margin-top:16px">Open PDF ↗</a>`;
    } else if (credUrl) {
      previewEl.innerHTML = `<img src="${escapeHTML(credUrl)}" alt="${escapeHTML(cert.title || 'Certificate')}" class="cert-preview-img" />`;
    } else {
      previewEl.innerHTML = `
        <div style="padding:20px 0">
          <h4 style="font-size:1.15rem;margin-bottom:8px">Certificate of Achievement</h4>
          <p style="color:var(--text-muted)">Awarded to <strong>Abinash Kumar Chaudhary</strong></p>
        </div>
      `;
    }
  }

  if (actionBtn) {
    if (credUrl) {
      actionBtn.href = credUrl;
      actionBtn.classList.remove('hidden');
    } else {
      actionBtn.classList.add('hidden');
    }
  }

  modal.classList.remove('hidden');
  body.classList.add('modal-open');
}

function closeCertificateModal() {
  const modal = document.getElementById('certificate-modal');
  if (!modal || modal.classList.contains('hidden')) return;
  modal.classList.add('hidden');
  body.classList.remove('modal-open');
}

document.getElementById('cert-modal-close')?.addEventListener('click', closeCertificateModal);
document.getElementById('cert-modal-backdrop')?.addEventListener('click', closeCertificateModal);

// ==========================================================================
// DATA MERGING (LOCAL DEFAULTS + LIVE EXPRESS API)
// ==========================================================================
function mergeByKey(defaults, runtime, key) {
  const result = [];
  const seen = new Set();
  const norm = (v) => String(v || '').trim().toLowerCase();

  [...defaults, ...runtime].forEach((item) => {
    const k = norm(item?.[key]);
    if (!k) return;
    if (seen.has(k)) {
      const idx = result.findIndex((r) => norm(r[key]) === k);
      if (idx !== -1) result[idx] = { ...result[idx], ...item };
    } else {
      seen.add(k);
      result.push(item);
    }
  });
  return result;
}

function applySettings(settings) {
  if (!settings) return;
  const emailEl = document.querySelector('[data-email]');
  const locEl = document.querySelector('[data-location]');
  const linkedinLink = document.getElementById('linkedin-link');
  const footerLinkedinItem = document.querySelector('[data-linkedin-footer-item]');
  const footerLinkedin = document.querySelector('[data-linkedin-footer]');

  if (emailEl && settings.email) {
    emailEl.textContent = settings.email;
    if (emailEl.tagName === 'A') emailEl.href = `mailto:${settings.email}`;
  }
  if (locEl && settings.location) {
    locEl.textContent = settings.location;
  }

  // Never let an empty API value hide or wipe out a configured default LinkedIn URL.
  const defaultLinkedin = safeUrl(portfolioData.profile.linkedin);
  const linkedinUrl = safeUrl(settings.linkedin) || defaultLinkedin;
  if (linkedinUrl) {
    if (linkedinLink) {
      linkedinLink.href = linkedinUrl;
      linkedinLink.hidden = false;
    }
    if (footerLinkedin) footerLinkedin.href = linkedinUrl;
    if (footerLinkedinItem) footerLinkedinItem.hidden = false;
  } else {
    if (linkedinLink) linkedinLink.hidden = true;
    if (footerLinkedinItem) footerLinkedinItem.hidden = true;
  }

  document.querySelectorAll('.availability-label').forEach((el) => {
    el.textContent = settings.availability_status || settings.availability || portfolioData.profile.availability;
  });
}

function renderPassions(passions) {
  const gallery = document.getElementById('passions-gallery');
  if (!gallery || !Array.isArray(passions) || !passions.length) return;

  gallery.innerHTML = passions
    .map((item, idx) => {
      const isActive = idx === 0;
      const title = escapeHTML(item.title || '');
      const desc = escapeHTML(item.description || '');
      const imgUrl = safeUrl(item.image);
      const alt = escapeHTML(item.alt || item.title || '');

      return `
        <button
          type="button"
          class="passion-card${isActive ? ' is-active' : ''}"
          aria-expanded="${isActive ? 'true' : 'false'}"
          data-passion-index="${idx}"
        >
          ${imgUrl ? `<img class="passion-card-img" src="${escapeHTML(imgUrl)}" alt="${alt}" width="1200" height="800" loading="lazy" decoding="async" onerror="this.style.opacity='0'" />` : ''}
          <span class="passion-card-overlay" aria-hidden="true"></span>
          <span class="passion-card-content">
            <span class="passion-card-title">${title}</span>
            <span class="passion-card-desc">${desc}</span>
          </span>
        </button>
      `;
    })
    .join('');

  const cards = Array.from(gallery.querySelectorAll('.passion-card'));
  const activate = (targetCard) => {
    cards.forEach((card) => {
      const active = card === targetCard;
      card.classList.toggle('is-active', active);
      card.setAttribute('aria-expanded', String(active));
    });
  };

  const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  cards.forEach((card) => {
    if (canHover) {
      card.addEventListener('mouseenter', () => activate(card));
    }
    card.addEventListener('click', () => activate(card));
    card.addEventListener('focus', () => activate(card));
  });
}

async function loadPortfolioData() {
  // 1. Render immediately from verified local defaults (zero blank flash)
  renderAboutHighlights(portfolioData.aboutHighlights);
  renderSkills(portfolioData.skills);
  const initialVisibleProjects = renderProjects(portfolioData.projects) || [];
  renderExperiences(portfolioData.timeline);
  renderCertifications(portfolioData.certificates);
  renderPassions(portfolioData.passions);
  setStatCounts(getPortfolioStats({
    projects: initialVisibleProjects,
    skills: portfolioData.skills,
    timeline: portfolioData.timeline,
  }));
  initCounters();
  initSectionReveals();

  // 2. Hydrate gently from Express API if running
  try {
    const [settings, projects, skills, experiences, certs] = await Promise.all([
      apiRequest('/api/settings').catch(() => null),
      apiRequest('/api/projects').catch(() => []),
      apiRequest('/api/skills').catch(() => []),
      apiRequest('/api/experiences').catch(() => []),
      apiRequest('/api/certifications').catch(() => []),
    ]);

    if (settings) applySettings(settings);

    const mergedSkills = Array.isArray(skills) && skills.length
      ? mergeByKey(portfolioData.skills, skills, 'name')
      : portfolioData.skills;
    const mergedExperiences = Array.isArray(experiences) && experiences.length
      ? mergeByKey(portfolioData.timeline, experiences, 'title')
      : portfolioData.timeline;

    if (mergedSkills !== portfolioData.skills) renderSkills(mergedSkills);
    if (mergedExperiences !== portfolioData.timeline) renderExperiences(mergedExperiences);
    if (Array.isArray(certs) && certs.length) renderCertifications(certs);

    setStatCounts(getPortfolioStats({
      projects: initialVisibleProjects,
      skills: mergedSkills,
      timeline: mergedExperiences,
    }));

    ScrollTrigger.refresh();
  } catch (err) {
    console.warn('API hydration skipped:', err.message);
  }
}

// ==========================================================================
// LIVE KATHMANDU TIME & COPY EMAIL & YEAR
// ==========================================================================
function initKathmanduClock() {
  const els = document.querySelectorAll('#kathmandu-time, [data-kathmandu-time]');
  if (!els.length) return;
  const update = () => {
    let label = 'UTC+05:45';
    try {
      const now = new Intl.DateTimeFormat('en-US', {
        timeZone: 'Asia/Kathmandu',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      }).format(new Date());
      label = `${now} NPT`;
    } catch {
      label = 'UTC+05:45';
    }
    els.forEach((el) => {
      el.textContent = label;
    });
  };
  update();
  const id = setInterval(update, 60000);
  cleanupListeners.push(() => clearInterval(id));
}

function initCopyEmail() {
  const btn = document.querySelector('[data-copy-email]');
  const emailEl = document.querySelector('[data-email]');
  if (!btn || !emailEl) return;

  const originalHtml = btn.innerHTML;
  const checkHtml = '<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg><span>Copied!</span>';

  btn.addEventListener('click', async () => {
    const email = emailEl.textContent.trim();
    try {
      await navigator.clipboard.writeText(email);
      showToast('Email copied to clipboard');
      btn.classList.add('is-copied');
      btn.innerHTML = checkHtml;
      setTimeout(() => {
        btn.classList.remove('is-copied');
        btn.innerHTML = originalHtml;
      }, 1500);
    } catch {
      showToast(email);
    }
  });
}

// ==========================================================================
// CONTACT FORM (FLOATING LABELS + INLINE VALIDATION + API)
// ==========================================================================
function initContactForm() {
  const form = document.getElementById('contact-form');
  const submitBtn = document.getElementById('contact-submit');
  const submitLabel = submitBtn?.querySelector('.submit-label');
  const statusEl = document.getElementById('form-status');
  if (!form || !submitBtn) return;

  const setFieldError = (id, message) => {
    const input = form.querySelector(`#${id}`);
    const err = form.querySelector(`#err-${id}`);
    const wrap = input?.closest('.float-field');
    if (err) err.textContent = message;
    wrap?.classList.toggle('has-error', Boolean(message));
  };

  const showStatus = (message, type) => {
    if (!statusEl) return;
    statusEl.textContent = message;
    statusEl.className = `form-status ${type}`;
    clearTimeout(showStatus._t);
    showStatus._t = setTimeout(() => {
      statusEl.className = 'form-status';
      statusEl.textContent = '';
    }, 6000);
  };

  ['name', 'email', 'subject', 'message'].forEach((id) => {
    form.querySelector(`#${id}`)?.addEventListener('input', () => setFieldError(id, ''));
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = form.querySelector('#name').value.trim();
    const email = form.querySelector('#email').value.trim();
    const subject = form.querySelector('#subject').value.trim();
    const message = form.querySelector('#message').value.trim();
    const website = form.querySelector('#website').value.trim();

    let valid = true;
    if (!name) { setFieldError('name', 'Please enter your name.'); valid = false; }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setFieldError('email', 'Please enter a valid email address.');
      valid = false;
    }
    if (!subject) { setFieldError('subject', 'Please add a subject.'); valid = false; }
    if (message.length < 10) {
      setFieldError('message', 'Please write at least 10 characters.');
      valid = false;
    }
    if (!valid) {
      submitBtn.classList.remove('is-error');
      void submitBtn.offsetWidth;
      submitBtn.classList.add('is-error');
      setTimeout(() => submitBtn.classList.remove('is-error'), 450);
      return;
    }

    submitBtn.disabled = true;
    submitBtn.classList.add('is-loading');
    if (submitLabel) submitLabel.textContent = 'Sending...';

    try {
      await apiRequest('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, subject, message, website }),
      });
      showStatus("Message sent! I'll get back to you soon.", 'success');
      showToast('Message sent successfully');
      submitBtn.classList.remove('is-loading');
      submitBtn.classList.add('is-success');
      if (submitLabel) submitLabel.textContent = '✓ Sent!';
      form.reset();
      setTimeout(() => {
        submitBtn.classList.remove('is-success');
        if (submitLabel) submitLabel.textContent = 'Send Message';
      }, 2200);
    } catch (err) {
      showStatus(err.message || 'Unable to send message right now. Please email directly.', 'error');
      submitBtn.classList.remove('is-loading');
      submitBtn.classList.add('is-error');
      if (submitLabel) submitLabel.textContent = 'Send Message';
      setTimeout(() => submitBtn.classList.remove('is-error'), 450);
    } finally {
      submitBtn.disabled = false;
    }
  });
}

// ==========================================================================
// ANALYTICS & RESUME TRACKING
// ==========================================================================
const getSessionId = () => {
  try {
    let id = localStorage.getItem('visitor_session_id');
    if (!id) {
      id = `sess_${Math.random().toString(36).slice(2)}_${Date.now()}`;
      localStorage.setItem('visitor_session_id', id);
    }
    return id;
  } catch {
    return `sess_${Date.now()}`;
  }
};

const detectMetadata = () => {
  const ua = navigator.userAgent;
  let browser = 'Unknown';
  let os = 'Unknown';
  let device = 'Desktop';

  if (ua.includes('Firefox')) browser = 'Firefox';
  else if (ua.includes('Chrome') && !ua.includes('Chromium')) browser = 'Chrome';
  else if (ua.includes('Safari') && !ua.includes('Chrome')) browser = 'Safari';
  else if (ua.includes('Edge')) browser = 'Edge';

  if (ua.includes('Windows')) os = 'Windows';
  else if (ua.includes('Macintosh')) os = 'macOS';
  else if (ua.includes('Linux')) os = 'Linux';
  else if (ua.includes('Android')) { os = 'Android'; device = 'Mobile'; }
  else if (ua.includes('iPhone') || ua.includes('iPad')) { os = 'iOS'; device = 'Mobile'; }

  return {
    browser,
    operating_system: os,
    device,
    screen_resolution: `${window.screen.width}x${window.screen.height}`,
    language: navigator.language || 'en',
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
    referrer: document.referrer || '',
  };
};

function trackVisit(page) {
  try {
    const key = `logged_visit_${page}`;
    if (sessionStorage.getItem(key)) return;
    fetch('/api/analytics/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        session_id: getSessionId(),
        page,
        country: 'Local',
        city: 'Local',
        ...detectMetadata(),
      }),
    })
      .then(() => sessionStorage.setItem(key, 'true'))
      .catch(() => {});
  } catch {
    // Analytics non-critical
  }
}

function syncResumeLinks() {
  document.querySelectorAll('[data-resume-link]').forEach((link) => {
    link.setAttribute('href', RESUME_URL);
    if (link.dataset.resumeLink === 'download') {
      link.setAttribute('download', RESUME_FILENAME);
      link.removeAttribute('target');
    } else {
      link.setAttribute('target', '_blank');
      link.setAttribute('rel', 'noopener noreferrer');
    }
  });
}

function bindResumeTracking() {
  syncResumeLinks();
  document.querySelectorAll('[data-resume-link]').forEach((link) => {
    link.addEventListener('click', () => {
      fetch('/api/analytics/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          session_id: getSessionId(),
          page: 'resume_download',
          country: 'Local',
          city: 'Local',
          ...detectMetadata(),
        }),
      }).catch(() => {});
    });
  });
}

function initMobileChatVisibility() {
  const container = document.getElementById('ai-assistant-container');
  const hero = document.getElementById('hero');
  const contactForm = document.getElementById('contact-form');
  if (!container) return;

  let overHero = true;
  let typingInContact = false;

  const update = () => {
    container.classList.toggle('is-hidden-mobile', overHero || typingInContact);
  };

  if (hero) {
    const heroObserver = new IntersectionObserver(
      (entries) => {
        overHero = entries[0]?.isIntersecting ?? false;
        update();
      },
      { threshold: 0.2 }
    );
    heroObserver.observe(hero);
    cleanupListeners.push(() => heroObserver.disconnect());
  } else {
    overHero = false;
  }

  if (contactForm) {
    const onFocusIn = (e) => {
      if (e.target.matches('input, textarea')) {
        typingInContact = true;
        update();
      }
    };
    const onFocusOut = () => {
      setTimeout(() => {
        const active = document.activeElement;
        typingInContact = Boolean(active && contactForm.contains(active) && active.matches('input, textarea'));
        update();
      }, 60);
    };
    contactForm.addEventListener('focusin', onFocusIn);
    contactForm.addEventListener('focusout', onFocusOut);
    cleanupListeners.push(() => {
      contactForm.removeEventListener('focusin', onFocusIn);
      contactForm.removeEventListener('focusout', onFocusOut);
    });
  }

  update();
}

// ==========================================================================
// AI ASSISTANT CHATBOT
// ==========================================================================
async function initAIChatbot() {
  const container = document.getElementById('ai-assistant-container');
  const toggleBtn = document.getElementById('ai-assistant-toggle');
  const chatWindow = document.getElementById('ai-assistant-chat');
  const closeBtn = document.getElementById('chat-close-btn');
  const chatForm = document.getElementById('chat-input-form');
  const messageInput = document.getElementById('chat-input');
  const messagesList = document.getElementById('chat-messages');
  const suggestionsBox = document.getElementById('chat-suggestions');
  if (!container || !toggleBtn || !chatWindow || !chatForm || !messageInput || !messagesList) return;

  let aiSettings = {
    enabled: true,
    welcome_message: portfolioData.assistant.welcomeMessage,
    suggested_questions: portfolioData.assistant.suggestions,
    availability_status: portfolioData.assistant.availability,
  };

  try {
    const res = await fetch('/api/ai/settings');
    if (res.ok) {
      const remote = await res.json();
      aiSettings = { ...aiSettings, ...remote };
    }
  } catch {
    // Keep default assistant copy when API offline
  }

  if (aiSettings.enabled === false) {
    container.style.display = 'none';
    return;
  }

  const headerStatus = container.querySelector('.chat-status');
  if (headerStatus) headerStatus.textContent = aiSettings.availability_status || 'Available for work';

  messagesList.innerHTML = `<div class="chat-bubble bot"><div class="message-content">${escapeHTML(aiSettings.welcome_message)}</div></div>`;

  if (suggestionsBox && Array.isArray(aiSettings.suggested_questions)) {
    suggestionsBox.innerHTML = aiSettings.suggested_questions
      .slice(0, 4)
      .map((q) => `<button class="suggestion-pill" type="button">${escapeHTML(q)}</button>`)
      .join('');

    suggestionsBox.querySelectorAll('.suggestion-pill').forEach((pill) => {
      pill.addEventListener('click', () => {
        messageInput.value = pill.textContent;
        chatForm.dispatchEvent(new Event('submit'));
      });
    });
  }

  toggleBtn.addEventListener('click', () => {
    const isHidden = chatWindow.classList.toggle('hidden');
    toggleBtn.setAttribute('aria-expanded', String(!isHidden));
    if (!isHidden) messageInput.focus();
  });

  closeBtn?.addEventListener('click', () => {
    chatWindow.classList.add('hidden');
    toggleBtn.setAttribute('aria-expanded', 'false');
  });

  const conversationHistory = [];
  let waiting = false;

  const parseMarkdown = (text) => {
    let out = escapeHTML(text);
    out = out.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    out = out.replace(/\*(.*?)\*/g, '<em>$1</em>');
    out = out.replace(/`(.*?)`/g, '<code>$1</code>');
    out = out.replace(/\[(.*?)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
    out = out.replace(/\n/g, '<br>');
    return out;
  };

  const appendBubble = (text, sender, canCopy = false) => {
    const bubble = document.createElement('div');
    bubble.className = `chat-bubble ${sender}`;
    const content = document.createElement('div');
    content.className = 'message-content';
    content.innerHTML = parseMarkdown(text);
    bubble.appendChild(content);

    if (sender === 'bot' && canCopy) {
      const copyBtn = document.createElement('button');
      copyBtn.className = 'message-copy-btn';
      copyBtn.type = 'button';
      copyBtn.setAttribute('aria-label', 'Copy message');
      copyBtn.textContent = 'Copy';
      copyBtn.addEventListener('click', () => {
        navigator.clipboard?.writeText(text).then(() => showToast('Reply copied'));
      });
      bubble.appendChild(copyBtn);
    }
    messagesList.appendChild(bubble);
    messagesList.scrollTop = messagesList.scrollHeight;
  };

  const showTyping = () => {
    const el = document.createElement('div');
    el.id = 'ai-typing-indicator';
    el.className = 'chat-bubble bot';
    el.innerHTML = '<div class="typing-indicator"><span></span><span></span><span></span></div>';
    messagesList.appendChild(el);
    messagesList.scrollTop = messagesList.scrollHeight;
  };

  const hideTyping = () => document.getElementById('ai-typing-indicator')?.remove();

  chatForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (waiting) return;
    const msg = messageInput.value.trim();
    if (!msg) return;

    appendBubble(msg, 'user');
    messageInput.value = '';
    conversationHistory.push({ role: 'user', text: msg });
    waiting = true;
    showTyping();

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: msg, history: conversationHistory }),
      });
      const data = await res.json().catch(() => ({}));
      hideTyping();
      if (res.ok && data.reply) {
        appendBubble(data.reply, 'bot', true);
        conversationHistory.push({ role: 'model', text: data.reply });
      } else {
        const bubble = document.createElement('div');
        bubble.className = 'chat-bubble bot';
        bubble.innerHTML = `<div class="message-content">Assistant is offline right now — feel free to <a href="mailto:${escapeHTML(portfolioData.profile.email)}">email me instead</a>.</div>`;
        messagesList.appendChild(bubble);
      }
    } catch {
      hideTyping();
      const bubble = document.createElement('div');
      bubble.className = 'chat-bubble bot';
      bubble.innerHTML = `<div class="message-content">Assistant is offline right now — feel free to <a href="mailto:${escapeHTML(portfolioData.profile.email)}">email me instead</a>.</div>`;
      messagesList.appendChild(bubble);
    } finally {
      waiting = false;
      messageInput.focus();
    }
  });
}

// ==========================================================================
// BOOTSTRAP
// ==========================================================================
const yearEl = document.getElementById('current-year');
if (yearEl) yearEl.textContent = String(new Date().getFullYear());

initBackgroundOrbs();
initLenis();
initNavbar();
initMagneticButtons();
initCustomCursor();
initKathmanduClock();
initCopyEmail();
initContactForm();
bindResumeTracking();
loadPortfolioData();
trackVisit(window.location.pathname || '/');
initAIChatbot();
initMobileChatVisibility();
waitForFontsThenIntro();

window.addEventListener('beforeunload', () => {
  clearInterval(roleInterval);
  cleanupListeners.forEach((fn) => fn());
  ScrollTrigger.getAll().forEach((st) => st.kill());
});
