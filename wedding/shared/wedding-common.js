// ============================================================================
// Shared Nepali Wedding Invitation Utilities (Pure ES Module)
// Zero global pollution, full prefers-reduced-motion & cleanup support.
// ============================================================================

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export { gsap, ScrollTrigger };

export function prefersReducedMotion() {
  return typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function isMobileViewport() {
  return typeof window !== 'undefined' && window.innerWidth < 640;
}

// ----------------------------------------------------------------------------
// Toast feedback helper
// ----------------------------------------------------------------------------
export function showToast(message) {
  let toast = document.querySelector('.w-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'w-toast';
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add('is-visible');
  window.clearTimeout(toast._hideTimer);
  toast._hideTimer = window.setTimeout(() => {
    toast.classList.remove('is-visible');
  }, 2800);
}

// ----------------------------------------------------------------------------
// Live Countdown with smooth number transitions & Nepal Timezone handling
// Assumption: Event date targets 00:00:00 NPT (UTC+05:45), clearly displayed.
// ----------------------------------------------------------------------------
export function initCountdown({ targetIso, containerEl, completedMessage }) {
  if (!containerEl) return () => {};

  const targetTime = new Date(targetIso).getTime();
  const els = {
    days: containerEl.querySelector('[data-unit="days"]'),
    hours: containerEl.querySelector('[data-unit="hours"]'),
    minutes: containerEl.querySelector('[data-unit="minutes"]'),
    seconds: containerEl.querySelector('[data-unit="seconds"]'),
    grid: containerEl.querySelector('.w-countdown-grid'),
    complete: containerEl.querySelector('.w-countdown-complete'),
  };

  const prev = { days: null, hours: null, minutes: null, seconds: null };
  const reduced = prefersReducedMotion();

  function pad(n) {
    return String(n).padStart(2, '0');
  }

  function updateUnit(key, value) {
    const el = els[key];
    if (!el) return;
    const formatted = key === 'days' ? String(value) : pad(value);
    if (prev[key] === formatted) return;

    const isFirst = prev[key] === null;
    prev[key] = formatted;
    el.textContent = formatted;

    if (!isFirst && !reduced) {
      gsap.fromTo(
        el,
        { y: -6, opacity: 0.45 },
        { y: 0, opacity: 1, duration: 0.35, ease: 'power2.out', overwrite: true }
      );
    }
  }

  function tick() {
    const now = Date.now();
    const diff = targetTime - now;

    if (diff <= 0) {
      if (els.grid) els.grid.style.display = 'none';
      if (els.complete) {
        els.complete.textContent = completedMessage;
        els.complete.hidden = false;
      }
      return false;
    }

    const totalSeconds = Math.floor(diff / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    updateUnit('days', days);
    updateUnit('hours', hours);
    updateUnit('minutes', minutes);
    updateUnit('seconds', seconds);
    return true;
  }

  let timerId = null;
  if (tick()) {
    timerId = window.setInterval(() => {
      if (!tick()) {
        window.clearInterval(timerId);
        timerId = null;
      }
    }, 1000);
  }

  return () => {
    if (timerId !== null) window.clearInterval(timerId);
  };
}

// ----------------------------------------------------------------------------
// Share Invitation (Web Share API with Clipboard Fallback)
// ----------------------------------------------------------------------------
export function initShareButton(buttonEl, { title, messagePrefix }) {
  if (!buttonEl) return;

  buttonEl.addEventListener('click', async () => {
    const url = window.location.href;
    const text = `${messagePrefix} ${url}`;

    if (navigator.share) {
      try {
        await navigator.share({ title, text, url });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(text);
        showToast('Invitation link copied to clipboard.');
        return;
      } catch {
        // Fallback below
      }
    }

    // Legacy fallback
    const input = document.createElement('textarea');
    input.value = text;
    input.setAttribute('readonly', '');
    input.style.position = 'fixed';
    input.style.opacity = '0';
    document.body.appendChild(input);
    input.select();
    try {
      document.execCommand('copy');
      showToast('Invitation link copied to clipboard.');
    } catch {
      showToast('Please copy the page URL from your browser.');
    }
    document.body.removeChild(input);
  });
}

// ----------------------------------------------------------------------------
// Google Calendar Link Generator (Uses placeholders until venue/time finalized)
// ----------------------------------------------------------------------------
export function buildGoogleCalendarUrl({ title, details, location, startDate, endDate }) {
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: title,
    dates: `${startDate}/${endDate}`,
    details,
    location,
    ctz: 'Asia/Kathmandu',
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

// ----------------------------------------------------------------------------
// Smooth Page Navigation Curtain between /marriage and /reception
// ----------------------------------------------------------------------------
export function initPageTransitions() {
  const curtain = document.querySelector('.w-transition-curtain');
  if (!curtain) return;

  document.querySelectorAll('a[data-wedding-nav]').forEach((link) => {
    link.addEventListener('click', (event) => {
      const href = link.getAttribute('href');
      if (!href || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();

      if (prefersReducedMotion()) {
        window.location.href = href;
        return;
      }

      curtain.classList.add('is-active');
      window.setTimeout(() => {
        window.location.href = href;
      }, 420);
    });
  });

  // Reset curtain if visitor returns via back/forward cache
  window.addEventListener('pageshow', () => {
    curtain.classList.remove('is-active');
  });
}

// ----------------------------------------------------------------------------
// Floating Marigold (Sayapatri) Petals Animation
// Lightweight SVG petals optimized for mobile performance.
// ----------------------------------------------------------------------------
export function initFloatingPetals(layerEl, options = {}) {
  if (!layerEl || prefersReducedMotion()) return () => {};

  const count = isMobileViewport() ? (options.mobileCount || 8) : (options.desktopCount || 15);
  const colors = options.colors || ['#D97724', '#EBA04D', '#C6A15B', '#B83344'];
  const tweens = [];

  for (let i = 0; i < count; i += 1) {
    const petal = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    petal.setAttribute('viewBox', '0 0 20 26');
    petal.setAttribute('aria-hidden', 'true');
    petal.classList.add('w-petal');

    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    const color = colors[i % colors.length];
    path.setAttribute(
      'd',
      'M10 1C15 5 18 11 16.5 18C15 22.5 12.2 25 10 25C7.8 25 5 22.5 3.5 18C2 11 5 5 10 1Z'
    );
    path.setAttribute('fill', color);
    path.setAttribute('opacity', '0.78');
    petal.appendChild(path);

    const startX = Math.random() * 100;
    const scale = 0.65 + Math.random() * 0.65;
    petal.style.left = `${startX}%`;
    petal.style.transform = `scale(${scale})`;

    layerEl.appendChild(petal);

    const duration = 11 + Math.random() * 9;
    const drift = (Math.random() - 0.5) * 90;
    const delay = -Math.random() * duration;

    const fallTween = gsap.fromTo(
      petal,
      {
        y: -40,
        x: 0,
        rotation: Math.random() * 360,
        opacity: 0,
      },
      {
        y: window.innerHeight + 60,
        x: drift,
        rotation: `+=${180 + Math.random() * 220}`,
        opacity: 0.72,
        duration,
        delay,
        ease: 'none',
        repeat: -1,
        modifiers: {
          opacity: (val) => {
            const num = parseFloat(val);
            return String(Math.min(num, 0.72));
          },
        },
      }
    );

    tweens.push(fallTween);
  }

  return () => {
    tweens.forEach((t) => t.kill());
    layerEl.innerHTML = '';
  };
}

// ----------------------------------------------------------------------------
// Optional Traditional Instrumental Background Audio (No Autoplay!)
// Synthesizes a soft, warm Nepali bansuri-inspired pentatonic drone & gentle
// bells using the Web Audio API so it works without external MP3 dependencies
// or copyright issues. To use a custom licensed MP3 instead, set `audioSrc`.
// ----------------------------------------------------------------------------
export function initSoundToggle(buttonEl, { audioSrc = null } = {}) {
  if (!buttonEl) return () => {};

  const labelEl = buttonEl.querySelector('[data-sound-label]');
  let isPlaying = false;
  let audioEl = null;
  let audioCtx = null;
  let masterGain = null;
  let melodyTimer = null;

  function setButtonUI(playing) {
    buttonEl.classList.toggle('is-playing', playing);
    buttonEl.setAttribute('aria-pressed', String(playing));
    if (labelEl) {
      labelEl.textContent = playing ? 'Sound On' : 'Music';
    }
  }

  function startSynth() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) {
      showToast('Audio playback is not supported on this browser.');
      return false;
    }

    if (!audioCtx) {
      audioCtx = new AudioCtx();
      masterGain = audioCtx.createGain();
      masterGain.gain.value = 0.001;
      masterGain.connect(audioCtx.destination);

      // Gentle warm tanpura-like drone (Sa - Pa)
      [146.83, 220.0].forEach((freq) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        const filter = audioCtx.createBiquadFilter();
        osc.type = 'triangle';
        osc.frequency.value = freq;
        filter.type = 'lowpass';
        filter.frequency.value = 380;
        gain.gain.value = freq === 146.83 ? 0.14 : 0.08;
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(masterGain);
        osc.start();
      });
    }

    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }

    masterGain.gain.cancelScheduledValues(audioCtx.currentTime);
    masterGain.gain.linearRampToValueAtTime(0.18, audioCtx.currentTime + 1.2);

    // Subtle Nepali pentatonic (Raag Bhupali-inspired) chime notes
    const notes = [293.66, 329.63, 369.99, 440.0, 493.88, 587.33];
    let step = 0;

    function playNote() {
      if (!isPlaying || !audioCtx) return;
      const now = audioCtx.currentTime;
      const freq = notes[(step * 2 + (step % 3)) % notes.length];
      step += 1;

      const osc = audioCtx.createOscillator();
      const env = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      env.gain.setValueAtTime(0.001, now);
      env.gain.linearRampToValueAtTime(0.09, now + 0.18);
      env.gain.exponentialRampToValueAtTime(0.0008, now + 2.8);

      osc.connect(env);
      env.connect(masterGain);
      osc.start(now);
      osc.stop(now + 2.9);
    }

    playNote();
    melodyTimer = window.setInterval(playNote, 3200);
    return true;
  }

  function stopSynth() {
    if (melodyTimer) {
      window.clearInterval(melodyTimer);
      melodyTimer = null;
    }
    if (audioCtx && masterGain) {
      masterGain.gain.cancelScheduledValues(audioCtx.currentTime);
      masterGain.gain.linearRampToValueAtTime(0.0001, audioCtx.currentTime + 0.45);
    }
  }

  async function start() {
    if (isPlaying) return true;
    if (audioSrc) {
      if (!audioEl) {
        audioEl = new Audio(audioSrc);
        audioEl.loop = true;
        audioEl.volume = 0.35;
      }
      try {
        await audioEl.play();
        isPlaying = true;
        setButtonUI(true);
        return true;
      } catch {
        return false;
      }
    }

    isPlaying = true;
    const started = startSynth();
    if (!started) isPlaying = false;
    setButtonUI(isPlaying);
    return isPlaying;
  }

  function stop() {
    if (audioSrc) {
      if (audioEl) audioEl.pause();
      isPlaying = false;
      setButtonUI(false);
      return;
    }
    isPlaying = false;
    stopSynth();
    setButtonUI(false);
  }

  buttonEl.addEventListener('click', async () => {
    if (!isPlaying) {
      const ok = await start();
      if (!ok && audioSrc) {
        showToast('Unable to start audio playback.');
      }
    } else {
      stop();
    }
  });

  function cleanup() {
    isPlaying = false;
    stopSynth();
    if (audioEl) {
      audioEl.pause();
      audioEl = null;
    }
    if (audioCtx) {
      audioCtx.close().catch(() => {});
      audioCtx = null;
    }
  }

  return { start, stop, cleanup };
}

// ----------------------------------------------------------------------------
// Password Gate (Client-side gate for static hosting / GitHub Pages)
// Note: This keeps casual visitors out, but static hosting cannot provide true
// server-side cryptographic secrecy.
//
// Default password: `moonmoon` (case-insensitive, trimmed).
// To change it, replace the SHA-256 hex hash below or pass `passwordHash`.
// Generate a hash in terminal:
//   node -e "import('crypto').then(c => console.log(c.createHash('sha256').update('YOUR_PASSWORD'.trim().toLowerCase()).digest('hex')))"
// ----------------------------------------------------------------------------
export const DEFAULT_INVITATION_PASSWORD_HASH =
  '2f1e5ac101b8cf7ca36002b56a4a482fd388714ad1165ba82ccd63a1735beb54';

async function sha256Hex(text) {
  const data = new TextEncoder().encode(text);
  const hashBuffer = await window.crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function initPasswordGate({
  rootEl,
  storageKey,
  passwordHash = DEFAULT_INVITATION_PASSWORD_HASH,
  title = 'Private Invitation',
  subtitle = 'Please enter the invitation password to continue.',
  onUnlock = () => {},
}) {
  if (!rootEl) return;

  try {
    if (window.sessionStorage.getItem(storageKey) === '1') {
      rootEl.classList.remove('is-gate-locked');
      onUnlock();
      return;
    }
  } catch {
    // Ignore storage errors (e.g., strict private browsing)
  }

  rootEl.classList.add('is-gate-locked');

  const gate = document.createElement('div');
  gate.className = 'w-gate';
  gate.setAttribute('role', 'dialog');
  gate.setAttribute('aria-modal', 'true');
  gate.setAttribute('aria-labelledby', 'wGateTitle');

  gate.innerHTML = `
    <svg class="w-gate__mandala w-rotate-slow" aria-hidden="true">
      <use href="#icon-mandala" />
    </svg>
    <div class="w-gate__card">
      <img
        class="w-gate__ganesh"
        src="/wedding-assets/decorations/shree-ganesh.svg"
        alt="Shree Ganesh auspicious emblem"
      />
      <p class="w-gate__mantra">श्री गणेशाय नमः</p>
      <h2 class="w-gate__title" id="wGateTitle">${title}</h2>
      <p class="w-gate__subtitle">${subtitle}</p>
      <form class="w-gate__form" novalidate>
        <div class="w-gate__input-wrap">
          <label class="w-sr-only" for="wGatePassword">Invitation password</label>
          <input
            class="w-gate__input"
            id="wGatePassword"
            type="password"
            placeholder="Enter password"
            autocomplete="current-password"
            required
          />
          <button
            type="button"
            class="w-gate__toggle"
            aria-label="Show password"
            aria-pressed="false"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
              <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12Z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
          </button>
        </div>
        <p class="w-gate__error" role="alert" aria-live="polite"></p>
        <button type="submit" class="w-btn w-btn--primary w-gate__submit">
          <span>Unlock Invitation</span>
        </button>
      </form>
      <p class="w-gate__note">Shared privately with family and invited guests.</p>
    </div>
  `;

  rootEl.appendChild(gate);

  const form = gate.querySelector('.w-gate__form');
  const card = gate.querySelector('.w-gate__card');
  const input = gate.querySelector('#wGatePassword');
  const toggleBtn = gate.querySelector('.w-gate__toggle');
  const errorEl = gate.querySelector('.w-gate__error');
  const reduced = prefersReducedMotion();

  window.setTimeout(() => {
    input.focus({ preventScroll: true });
  }, 120);

  toggleBtn.addEventListener('click', () => {
    const showing = input.type === 'text';
    input.type = showing ? 'password' : 'text';
    toggleBtn.setAttribute('aria-pressed', String(!showing));
    toggleBtn.setAttribute('aria-label', showing ? 'Show password' : 'Hide password');
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const raw = (input.value || '').trim().toLowerCase();

    if (!raw) {
      errorEl.textContent = 'Please enter the invitation password.';
      input.setAttribute('aria-invalid', 'true');
      input.focus();
      return;
    }

    let enteredHash = '';
    try {
      enteredHash = await sha256Hex(raw);
    } catch {
      errorEl.textContent = 'Password check is unavailable in this browser.';
      return;
    }

    if (enteredHash === passwordHash) {
      errorEl.textContent = '';
      input.setAttribute('aria-invalid', 'false');
      try {
        window.sessionStorage.setItem(storageKey, '1');
      } catch {
        // Ignore storage errors
      }

      if (reduced) {
        gate.remove();
        rootEl.classList.remove('is-gate-locked');
        onUnlock();
        return;
      }

      gsap.to(gate, {
        opacity: 0,
        duration: 0.45,
        ease: 'power2.inOut',
        onComplete: () => {
          gate.remove();
          rootEl.classList.remove('is-gate-locked');
          onUnlock();
        },
      });
      return;
    }

    errorEl.textContent = 'Incorrect password. Please try again.';
    input.setAttribute('aria-invalid', 'true');
    input.select();

    if (!reduced) {
      gsap.fromTo(
        card,
        { x: -8 },
        { x: 0, duration: 0.35, ease: 'elastic.out(1, 0.35)' }
      );
    }
  });
}

// ----------------------------------------------------------------------------
// Shared Scroll-Triggered Reveals & Gentle Mandala Rotation
// ----------------------------------------------------------------------------
export function initScrollAnimations(scopeEl) {
  const ctx = gsap.context(() => {
    const reduced = prefersReducedMotion();

    // Gentle continuous mandala rotation
    if (!reduced) {
      gsap.utils.toArray('.w-rotate-slow').forEach((el) => {
        gsap.to(el, {
          rotation: 360,
          duration: 72,
          repeat: -1,
          ease: 'none',
          transformOrigin: 'center center',
        });
      });

      // Subtle parallax on card watermark mandalas
      gsap.utils.toArray('.w-card-mandala').forEach((el) => {
        gsap.to(el, {
          yPercent: -10,
          ease: 'none',
          scrollTrigger: {
            trigger: el.parentElement,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.8,
          },
        });
      });
    }

    // Section card reveals
    gsap.utils.toArray('[data-reveal]').forEach((el) => {
      if (reduced) {
        gsap.set(el, { opacity: 1, y: 0 });
        return;
      }
      gsap.fromTo(
        el,
        { opacity: 0, y: 28 },
        {
          opacity: 1,
          y: 0,
          duration: 0.85,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 86%',
            once: true,
          },
        }
      );
    });

    // Staggered inner elements
    gsap.utils.toArray('[data-stagger-group]').forEach((group) => {
      const items = group.querySelectorAll('[data-stagger-item]');
      if (!items.length) return;
      if (reduced) {
        gsap.set(items, { opacity: 1, y: 0 });
        return;
      }
      gsap.fromTo(
        items,
        { opacity: 0, y: 18 },
        {
          opacity: 1,
          y: 0,
          duration: 0.65,
          stagger: 0.09,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: group,
            start: 'top 84%',
            once: true,
          },
        }
      );
    });
  }, scopeEl);

  return () => ctx.revert();
}
