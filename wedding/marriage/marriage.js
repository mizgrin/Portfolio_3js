// ============================================================================
// Marriage Invitation Page (`/marriage`) — Pure ES Module
// ============================================================================

import './marriage.scss';
import {
  gsap,
  prefersReducedMotion,
  initPasswordGate,
  initCountdown,
  initShareButton,
  buildGoogleCalendarUrl,
  initPageTransitions,
  initFloatingPetals,
  initSoundToggle,
  initScrollAnimations,
} from '../shared/wedding-common.js';

function initMarriagePage() {
  const root = document.querySelector('.wedding-page.marriage-page');
  if (!root) return;

  const opening = document.getElementById('opening');
  const envelopeBtn = document.getElementById('envelopeTrigger');
  const openPromptBtn = document.getElementById('openPromptBtn');
  const skipBtn = document.getElementById('skipOpeningBtn');
  const flap = document.getElementById('envelopeFlap');
  const seal = document.getElementById('envelopeSeal');
  const revealCard = document.getElementById('envelopeCard');
  const petalsLayer = document.getElementById('petalsLayer');
  const soundBtn = document.getElementById('soundToggle');
  const shareBtn = document.getElementById('shareBtn');
  const calendarBtn = document.getElementById('calendarBtn');
  const countdownEl = document.getElementById('countdown');

  const reduced = prefersReducedMotion();
  let hasOpened = false;
  let openingTl = null;

  // Floating marigold petals
  const cleanupPetals = initFloatingPetals(petalsLayer, {
    mobileCount: 8,
    desktopCount: 14,
  });

  // Optional background sound (starts when visitor opens the invitation or clicks Music)
  const sound = initSoundToggle(soundBtn, {
    audioSrc: '/wedding-assets/audio/mangaldhun.mp3',
  });

  // Smooth navigation curtain to /reception
  initPageTransitions();

  // Live countdown targeting 3 February 2027 00:00:00 NPT (UTC+05:45)
  const cleanupCountdown = initCountdown({
    targetIso: '2027-02-03T00:00:00+05:45',
    containerEl: countdownEl,
    completedMessage: 'शुभ विवाह — Today is our wedding day!',
  });

  // Share button
  initShareButton(shareBtn, {
    title: 'Mijan weds Punam | शुभ विवाह | Wedding Invitation',
    messagePrefix: "You're invited to celebrate the wedding of Mijan weds Punam. Open the invitation:",
  });

  // Google Calendar link (placeholder times & venue until confirmed)
  if (calendarBtn) {
    calendarBtn.href = buildGoogleCalendarUrl({
      title: 'Wedding Ceremony — Mijan Shrestha weds Punam Shrestha',
      details:
        'शुभ विवाह — Wedding ceremony of Mijan Shrestha weds Punam Shrestha (२०८३ माघ २० गते). Ceremony time & venue address: [To be updated].',
      location: '[Wedding Venue & Full Address — To be updated]',
      startDate: '20270203',
      endDate: '20270204',
    });
  }

  // Scroll-triggered animations & gentle mandala rotation
  let cleanupScroll = () => {};

  function finishOpening() {
    if (opening) {
      opening.classList.add('is-hidden');
      opening.setAttribute('aria-hidden', 'true');
    }
    root.classList.remove('is-locked');
    cleanupScroll = initScrollAnimations(root);

    // Gentle reveal for main hero card
    const heroCard = document.querySelector('.m-hero-card');
    if (heroCard && !reduced) {
      gsap.fromTo(
        heroCard,
        { opacity: 0, y: 24, scale: 0.985 },
        { opacity: 1, y: 0, scale: 1, duration: 0.9, ease: 'power2.out' }
      );
    }
  }

  function skipOpening() {
    if (openingTl) {
      openingTl.kill();
      openingTl = null;
    }
    hasOpened = true;
    finishOpening();
  }

  function playEnvelopeOpening() {
    if (hasOpened) return;
    hasOpened = true;

    // Start Mangal Dhun on the visitor's click to open the invitation
    sound.start();

    if (reduced) {
      finishOpening();
      return;
    }

    openingTl = gsap.timeline({
      onComplete: finishOpening,
    });

    openingTl
      // 1. Hide prompt subtly
      .to([openPromptBtn, '.w-opening__header'], {
        opacity: 0,
        y: -12,
        duration: 0.35,
        ease: 'power2.in',
      })
      // 2. Lift the embossed gold seal
      .to(
        seal,
        {
          scale: 0.85,
          opacity: 0,
          duration: 0.32,
          ease: 'power2.in',
        },
        '-=0.15'
      )
      // 3. Open the traditional red envelope flap upward in 3D
      .to(flap, {
        rotateX: -175,
        duration: 0.85,
        ease: 'power2.inOut',
      })
      // 4. Bring card forward above the front pocket & rise out smoothly
      .set(revealCard, { zIndex: 7 })
      .to(revealCard, {
        y: '-46%',
        scale: 1.06,
        duration: 1.0,
        ease: 'power3.out',
      })
      // 5. Reveal Devanagari title & couple names on emerging card
      .fromTo(
        revealCard.querySelectorAll('.w-envelope__card-ne, .w-envelope__card-names, .w-envelope__card-sub'),
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, stagger: 0.14, duration: 0.55, ease: 'power2.out' },
        '-=0.55'
      )
      // 6. Pause briefly so guest reads the card
      .to({}, { duration: 0.65 })
      // 7. Crossfade opening stage away to reveal the full invitation
      .to(opening, {
        opacity: 0,
        duration: 0.65,
        ease: 'power2.inOut',
      });
  }

  // Gentle breathing motion on the envelope prompt before interaction
  if (!reduced && seal) {
    gsap.to(seal, {
      boxShadow: '0 8px 26px rgba(226, 201, 146, 0.52), inset 0 0 0 4px rgba(100, 30, 43, 0.22)',
      duration: 1.8,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut',
    });
  }

  // Password gate (default: `moonmoon` — change hash in wedding-common.js or pass `passwordHash`)
  initPasswordGate({
    rootEl: root,
    storageKey: 'wedding_unlocked_marriage',
    title: 'Wedding Invitation',
    subtitle: 'Please enter the password to view Mijan weds Punam’s wedding invitation.',
  });

  // Wire opening triggers
  if (envelopeBtn) envelopeBtn.addEventListener('click', playEnvelopeOpening);
  if (openPromptBtn) openPromptBtn.addEventListener('click', playEnvelopeOpening);
  if (skipBtn) skipBtn.addEventListener('click', skipOpening);

  // Clean up on page exit
  window.addEventListener('pagehide', () => {
    if (openingTl) openingTl.kill();
    cleanupPetals();
    sound.cleanup();
    cleanupCountdown();
    cleanupScroll();
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initMarriagePage);
} else {
  initMarriagePage();
}
