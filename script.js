const langDropdown = document.querySelector(".lang-dropdown");
const langCurrent = document.querySelector(".lang-current");

if (langDropdown && langCurrent) {
  langCurrent.addEventListener("click", () => {
    langDropdown.classList.toggle("active");
  });

  document.addEventListener("click", (e) => {
    if (!langDropdown.contains(e.target)) {
      langDropdown.classList.remove("active");
    }
  });
}


(function () {
  'use strict';

  if (window.__cabsGlobalInitDone) return;
  window.__cabsGlobalInitDone = true;

  function enableSafeMode() {
    try {
      document.body && document.body.classList.add('fx-safe');
      document.querySelectorAll('.is-pressed').forEach(function (el) {
        el.classList.remove('is-pressed');
      });
    } catch (_) {
    }
  }

  window.addEventListener('error', function () {
    enableSafeMode();
  });

  window.addEventListener('unhandledrejection', function () {
    enableSafeMode();
  });

  const STORAGE_FX = 'site-fx';

  function setEffectsEnabled(enabled) {
    try {
      document.body.classList.toggle('fx-effects-off', !enabled);
      localStorage.setItem(STORAGE_FX, enabled ? 'on' : 'off');
      document.querySelectorAll('.effects-toggle').forEach(function (b) {
        b.setAttribute('aria-pressed', enabled ? 'true' : 'false');
        b.textContent = enabled ? 'Effects: ON' : 'Effects: OFF';
      });
    } catch (_) {
    }
  }

  function initEffectsToggle() {
    try {
      const saved = localStorage.getItem(STORAGE_FX);
      if (saved === 'off') setEffectsEnabled(false);
      else setEffectsEnabled(true);

      document.querySelectorAll('.effects-toggle').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const enabled = !document.body.classList.contains('fx-effects-off');
          setEffectsEnabled(!enabled);
        });
      });
    } catch (_) {
    }
  }

  function initCopyButtons() {
    function fallbackCopy(text) {
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.top = '-1000px';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        return true;
      } catch (_) {
        return false;
      }
    }

    function showCopied(btn, ok) {
      if (!btn) return;
      const prev = btn.textContent;
      btn.textContent = ok ? 'Copied!' : 'Copy failed';
      setTimeout(function () { btn.textContent = prev; }, 1200);
    }

    document.addEventListener('click', async function (e) {
      const btn = e.target && e.target.closest && e.target.closest('.copy-btn');
      if (!btn) return;
      const text = btn.getAttribute('data-copy') || '';
      if (!text) return;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(text);
          showCopied(btn, true);
        } else {
          showCopied(btn, fallbackCopy(text));
        }
      } catch (_) {
        showCopied(btn, fallbackCopy(text));
      }
    }, { passive: true });
  }

  function initFaqAccordion() {
    document.querySelectorAll('.faq-item').forEach(function (item) {
      const q = item.querySelector('.faq-q');
      const a = item.querySelector('.faq-a');
      if (!q || !a) return;
      if (q.getAttribute('aria-expanded') !== 'true') a.hidden = true;
      q.addEventListener('click', function () {
        const isOpen = q.getAttribute('aria-expanded') === 'true';
        q.setAttribute('aria-expanded', isOpen ? 'false' : 'true');
        a.hidden = isOpen;
      });
    });
  }

  function initLightbox() {
    const lb = document.getElementById('lightbox');
    const img = document.getElementById('lightbox-img');
    if (!lb || !img) return;

    function open(src, alt) {
      lb.classList.add('is-open');
      lb.setAttribute('aria-hidden', 'false');
      img.src = src;
      img.alt = alt || '';
    }

    function close() {
      lb.classList.remove('is-open');
      lb.setAttribute('aria-hidden', 'true');
      img.removeAttribute('src');
      img.alt = '';
    }

    document.addEventListener('click', function (e) {
      const t = e.target && e.target.closest && e.target.closest('.lightbox-trigger');
      if (!t) return;
      const src = t.getAttribute('data-lightbox-src') || t.getAttribute('src');
      if (!src) return;
      open(src, t.getAttribute('alt') || '');
    }, { passive: true });

    lb.querySelectorAll('[data-lightbox-close]').forEach(function (c) {
      c.addEventListener('click', close);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && lb.classList.contains('is-open')) close();
    });
  }

  function initServiceWorker() {
    try {
      if (!('serviceWorker' in navigator)) return;
      window.addEventListener('load', function () {
        navigator.serviceWorker.register('sw.js').catch(function () {
        });
      });
    } catch (_) {
    }
  }

  let clickAudioCtx = null;
  let lastUiSoundAt = 0;
  function playUiClickSound() {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;

      const nowMs = Date.now();
      if (nowMs - lastUiSoundAt < 180) return;
      lastUiSoundAt = nowMs;

      if (!clickAudioCtx) clickAudioCtx = new Ctx();
      if (clickAudioCtx.state === 'suspended') clickAudioCtx.resume();

      const now = clickAudioCtx.currentTime;
      const osc = clickAudioCtx.createOscillator();
      const gain = clickAudioCtx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(280, now + 0.04);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.02, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);

      osc.connect(gain);
      gain.connect(clickAudioCtx.destination);

      osc.start(now);
      osc.stop(now + 0.065);
    } catch (_) {
    }
  }

  function isUiInteractiveTarget(target) {
    if (!target) return false;
    if (target.closest('input, textarea, select, [contenteditable="true"]')) return false;
    return !!target.closest('button, a, .btn, .btn-futro, .btn-discord, .lang-current, .lang-btn, .menu-toggle, .star');
  }

  function uiSoundHandler(e) {
    if (!isUiInteractiveTarget(e.target)) return;
    playUiClickSound();
  }

  function getInteractiveEl(target) {
    if (!target) return null;
    return target.closest('button, a, .btn, .btn-futro, .btn-discord, .lang-current, .lang-btn, .menu-toggle, .star');
  }

  function pressStart(e) {
    const el = getInteractiveEl(e.target);
    if (!el) return;
    if (el.closest('input, textarea, select, [contenteditable="true"]')) return;
    el.classList.add('is-pressed');
  }

  function pressEnd(e) {
    const el = getInteractiveEl(e.target);
    if (!el) return;
    el.classList.remove('is-pressed');
  }

  if (window.PointerEvent) {
    document.addEventListener('pointerdown', uiSoundHandler, { capture: true, passive: true });
    document.addEventListener('pointerdown', pressStart, { capture: true, passive: true });
    document.addEventListener('pointerup', pressEnd, { capture: true, passive: true });
    document.addEventListener('pointercancel', pressEnd, { capture: true, passive: true });
  } else {
    document.addEventListener('touchstart', uiSoundHandler, { capture: true, passive: true });
    document.addEventListener('mousedown', uiSoundHandler, { capture: true, passive: true });
    document.addEventListener('touchstart', pressStart, { capture: true, passive: true });
    document.addEventListener('touchend', pressEnd, { capture: true, passive: true });
    document.addEventListener('touchcancel', pressEnd, { capture: true, passive: true });
    document.addEventListener('mousedown', pressStart, { capture: true, passive: true });
    document.addEventListener('mouseup', pressEnd, { capture: true, passive: true });
  }

  document.addEventListener('scroll', function () {
    document.querySelectorAll('.is-pressed').forEach(function (el) {
      el.classList.remove('is-pressed');
    });
  }, { capture: true, passive: true });

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    if (!isUiInteractiveTarget(e.target)) return;
    playUiClickSound();
  }, true);

  document.addEventListener('keyup', function (e) {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const el = getInteractiveEl(e.target);
    if (!el) return;
    el.classList.remove('is-pressed');
  }, true);

  const STORAGE_FEEDBACK = 'player-feedback';

  const langButtons = document.querySelectorAll('.lang-btn');
  const langSwitcherMobile = document.querySelector('.lang-switcher-mobile');
  const menuToggle = document.querySelector('.menu-toggle');
  const navOverlay = document.querySelector('.nav-overlay');
  const navMobile = document.querySelector('.nav-mobile');
  const feedbackForm = document.getElementById('feedback-form');
  const feedbackListEl = document.getElementById('feedback-list');
  const feedbackRatingInput = document.getElementById('feedback-rating');
  const stars = document.querySelectorAll('.star');

  function initLowPowerMode() {
    try {
      const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
      const saveData = !!(conn && conn.saveData);
      const dm = typeof navigator.deviceMemory === 'number' ? navigator.deviceMemory : 0;
      const hc = typeof navigator.hardwareConcurrency === 'number' ? navigator.hardwareConcurrency : 0;
      const lowPower = saveData || (dm && dm <= 4) || (hc && hc <= 4);
      document.body.classList.toggle('fx-lowpower', !!lowPower);
    } catch (_) {
    }
  }

  function syncGlitchText() {
    document.querySelectorAll('.fx-glitch').forEach(function (el) {
      const t = (el.textContent || '').trim();
      if (!t) return;
      el.setAttribute('data-fx-text', t);
    });
  }

  function initFuturistic3D() {
    if (document.body && (document.body.classList.contains('fx-safe') || document.body.classList.contains('fx-lowpower'))) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const tiltTargets = document.querySelectorAll('.hero-media, .about-media, .cash-card, .feature-card, .feedback-form, .faq-list');
    tiltTargets.forEach(function (el) {
      el.classList.add('fx-3d');
    });

    const supportsHover = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    if (!supportsHover) {
      tiltTargets.forEach(function (el) {
        el.classList.add('fx-float');
      });
      return;
    }

    const state = new WeakMap();
    function clamp(n, min, max) { return Math.max(min, Math.min(max, n)); }
    function lerp(a, b, t) { return a + (b - a) * t; }

    function getState(el) {
      let s = state.get(el);
      if (s) return s;
      s = { rx: 0, ry: 0, trx: 0, try: 0, mx: 50, my: 50, raf: 0 };
      state.set(el, s);
      return s;
    }

    function schedule(el) {
      const s = getState(el);
      if (s.raf) return;
      s.raf = requestAnimationFrame(function tick() {
        s.raf = 0;
        s.rx = lerp(s.rx, s.trx, 0.14);
        s.ry = lerp(s.ry, s.try, 0.14);

        el.style.setProperty('--rx', s.rx.toFixed(2) + 'deg');
        el.style.setProperty('--ry', s.ry.toFixed(2) + 'deg');
        el.style.setProperty('--mx', s.mx.toFixed(1) + '%');
        el.style.setProperty('--my', s.my.toFixed(1) + '%');

        if (Math.abs(s.rx - s.trx) > 0.02 || Math.abs(s.ry - s.try) > 0.02) {
          schedule(el);
        }
      });
    }

    function setTiltTarget(el, e) {
      const r = el.getBoundingClientRect();
      const x = clamp((e.clientX - r.left) / r.width, 0, 1);
      const y = clamp((e.clientY - r.top) / r.height, 0, 1);

      const s = getState(el);
      const rx = (0.5 - y) * 7;
      const ry = (x - 0.5) * 10;

      s.trx = clamp(rx, -8, 8);
      s.try = clamp(ry, -12, 12);
      s.mx = x * 100;
      s.my = y * 100;
      schedule(el);
    }

    function resetTilt(el) {
      const s = getState(el);
      s.trx = 0;
      s.try = 0;
      s.mx = 50;
      s.my = 50;
      el.classList.remove('is-tilting');
      schedule(el);
    }

    tiltTargets.forEach(function (el) {
      el.addEventListener('pointerenter', function () {
        el.classList.add('is-tilting');
      });

      el.addEventListener('pointermove', function (e) {
        setTiltTarget(el, e);
      });

      el.addEventListener('pointerleave', function () {
        resetTilt(el);
      });

      el.addEventListener('pointercancel', function () {
        resetTilt(el);
      });
    });
  }

  function initScrollReveal() {
    if (document.body && document.body.classList.contains('fx-safe')) {
      document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('is-revealed'); });
      return;
    }
    const els = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
    if (els.length === 0) return;

    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      els.forEach(function (el) { el.classList.add('is-revealed'); });
      return;
    }

    if (!('IntersectionObserver' in window)) {
      els.forEach(function (el) { el.classList.add('is-revealed'); });
      return;
    }

    const io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-revealed');
        io.unobserve(entry.target);
      });
    }, { root: null, rootMargin: '0px 0px -10% 0px', threshold: 0.12 });

    els.forEach(function (el) {
      io.observe(el);
    });
  }

  function getLang() {
    return localStorage.getItem('lang') || 'en';
  }

  initLowPowerMode();
  initEffectsToggle();
  initScrollReveal();
  syncGlitchText();
  initFuturistic3D();
  initCopyButtons();
  initFaqAccordion();
  initLightbox();
  initServiceWorker();

  function openMenu() {
    if (navOverlay) navOverlay.classList.add('open');
    if (navMobile) navMobile.classList.add('open');
  }

  function closeMenu() {
    if (navOverlay) navOverlay.classList.remove('open');
    if (navMobile) navMobile.classList.remove('open');
  }

  langButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (langDropdown) langDropdown.classList.remove('active');
      setTimeout(function () {
        syncGlitchText();
        renderFeedbackList();
      }, 0);
    });
  });

  if (menuToggle) menuToggle.addEventListener('click', openMenu);
  if (navOverlay) navOverlay.addEventListener('click', closeMenu);

  document.querySelectorAll('.nav-list a, .nav-list-mobile a').forEach(function (a) {
    a.addEventListener('click', function () {
      if (window.matchMedia('(max-width: 768px)').matches) closeMenu();
    });
  });

  stars.forEach(function (star) {
    star.addEventListener('click', function () {
      const v = parseInt(star.getAttribute('data-value'), 10);
      feedbackRatingInput.value = v;
      stars.forEach(function (s) {
        s.classList.toggle('active', parseInt(s.getAttribute('data-value'), 10) <= v);
      });
    });
  });

  function getFeedbacks() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_FEEDBACK) || '[]');
    } catch (_) {
      return [];
    }
  }

  function saveFeedbacks(list) {
    localStorage.setItem(STORAGE_FEEDBACK, JSON.stringify(list));
  }

  function renderFeedbackList() {
    const list = getFeedbacks();
    const lang = getLang();
    const t = translations[lang] || translations.en;

    if (!feedbackListEl) return;

    if (list.length === 0) {
      feedbackListEl.innerHTML = '<p class="feedback-empty">' + (t.feedbackEmpty || 'No feedback yet.') + '</p>';
      return;
    }

    let html = '<h3>' + (t.feedbackListTitle || 'What players say') + '</h3>';
    list.slice().reverse().forEach(function (item) {
      const name = (item.name && item.name.trim()) ? item.name.trim() : (t.feedbackAnonymous || 'Anonymous');
      const starsStr = '★'.repeat(item.rating || 0) + '☆'.repeat(5 - (item.rating || 0));
      html += '<div class="feedback-item">';
      html += '<div class="feedback-item-header"><span class="feedback-item-name">' + escapeHtml(name) + '</span><span class="feedback-item-rating">' + starsStr + '</span></div>';
      html += '<div class="feedback-item-text">' + escapeHtml(item.message || '') + '</div>';
      html += '</div>';
    });
    feedbackListEl.innerHTML = html;
  }

  function escapeHtml(s) {
    const div = document.createElement('div');
    div.textContent = s;
    return div.innerHTML;
  }

  if (feedbackForm) {
    feedbackForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const lang = getLang();
      const t = translations[lang] || translations.en;
      const name = (document.getElementById('feedback-name') && document.getElementById('feedback-name').value) || '';
      const message = (document.getElementById('feedback-message') && document.getElementById('feedback-message').value) || '';
      const rating = parseInt(feedbackRatingInput.value, 10) || 0;

      if (!message.trim()) {
        alert(t.feedbackError || 'Please write your feedback.');
        return;
      }

      const list = getFeedbacks();
      list.push({
        name: name.trim(),
        message: message.trim(),
        rating: rating,
        date: new Date().toISOString()
      });
      saveFeedbacks(list);

      feedbackForm.reset();
      feedbackRatingInput.value = '0';
      stars.forEach(function (s) { s.classList.remove('active'); });

      renderFeedbackList();
      alert(t.feedbackThankYou || 'Thank you! Your feedback was added.');
    });
  }

  renderFeedbackList();
})();
