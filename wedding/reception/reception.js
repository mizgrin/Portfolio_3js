// ============================================================================
// Reception Invitation Page (`/reception`) — Pure ES Module
// Displays ONLY the reception date (Thursday, 4 February 2027 / २०८३ माघ २१ गते)
// ============================================================================

import './reception.scss';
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

function initReceptionPage() {
  const root = document.querySelector('.wedding-page.reception-page');
  if (!root) return;

  const opening = document.getElementById('opening');
  const envelopeCard = document.getElementById('receptionOpeningCard');
  const openPromptBtn = document.getElementById('openPromptBtn');
  const skipBtn = document.getElementById('skipOpeningBtn');
  const petalsLayer = document.getElementById('petalsLayer');
  const soundBtn = document.getElementById('soundToggle');
  const shareBtn = document.getElementById('shareBtn');
  const calendarBtn = document.getElementById('calendarBtn');
  const countdownEl = document.getElementById('countdown');

  const reduced = prefersReducedMotion();
  let hasOpened = false;
  let openingTl = null;

  // Festive floating marigold & gold petals
  const cleanupPetals = initFloatingPetals(petalsLayer, {
    mobileCount: 9,
    desktopCount: 16,
    colors: ['#EBA04D', '#D97724', '#C6A15B', '#E2C992'],
  });

  // Optional background sound (starts when visitor opens the invitation or clicks Music)
  const sound = initSoundToggle(soundBtn, {
    audioSrc: '/wedding-assets/audio/mangaldhun.mp3',
  });

  // Smooth navigation curtain back to /marriage
  initPageTransitions();

  // Live countdown targeting 4 February 2027 00:00:00 NPT (UTC+05:45)
  const cleanupCountdown = initCountdown({
    targetIso: '2027-02-04T00:00:00+05:45',
    containerEl: countdownEl,
    completedMessage: 'विवाह भोज समारोह — Let the celebration begin!',
  });

  // Share button
  initShareButton(shareBtn, {
    title: 'Mijan weds Punam | Wedding Reception Invitation',
    messagePrefix:
      "You're invited to celebrate the wedding reception of Mijan weds Punam. Open the invitation:",
  });

  // Google Calendar link (ONLY reception date, real venue, placeholder time)
  if (calendarBtn) {
    calendarBtn.href = buildGoogleCalendarUrl({
      title: 'Wedding Reception — Mijan Shrestha weds Punam Shrestha',
      details:
        'विवाह भोज समारोह — Wedding reception of Mijan Shrestha weds Punam Shrestha (२०८३ माघ २१ गते) at Vatika Banquet, Lampati, Near Kalanki Mandir. Starting time: [To be confirmed].',
      location: 'Vatika Banquet, Lampati, Near Kalanki Mandir, Kathmandu',
      startDate: '20270204',
      endDate: '20270205',
    });
  }

  let cleanupScroll = () => {};

  function finishOpening() {
    if (opening) {
      opening.classList.add('is-hidden');
      opening.setAttribute('aria-hidden', 'true');
    }
    root.classList.remove('is-locked');
    cleanupScroll = initScrollAnimations(root);

    const heroCard = document.querySelector('.r-hero-card');
    if (heroCard && !reduced) {
      gsap.fromTo(
        heroCard,
        { opacity: 0, y: 26, scale: 0.98 },
        { opacity: 1, y: 0, scale: 1, duration: 0.95, ease: 'power2.out' }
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

  // Distinct grand celebratory reveal for Reception
  function playReceptionOpening() {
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
      .to(openPromptBtn, {
        opacity: 0,
        y: 12,
        duration: 0.3,
        ease: 'power2.in',
      })
      .to(envelopeCard, {
        scale: 1.04,
        borderColor: '#e2c992',
        boxShadow: '0 32px 76px rgba(226, 201, 146, 0.28)',
        duration: 0.55,
        ease: 'power2.out',
      })
      .to(envelopeCard, {
        y: -28,
        opacity: 0,
        scale: 0.96,
        duration: 0.65,
        ease: 'power2.inOut',
      })
      .to(
        opening,
        {
          opacity: 0,
          duration: 0.65,
          ease: 'power2.inOut',
        },
        '-=0.35'
      );
  }

  // Gentle entrance of the reception opening card
  if (!reduced && envelopeCard) {
    gsap.fromTo(
      envelopeCard.querySelectorAll('[data-open-stagger]'),
      { opacity: 0, y: 14 },
      { opacity: 1, y: 0, duration: 0.7, stagger: 0.12, ease: 'power2.out', delay: 0.15 }
    );
  }

  // Password gate (default: `moonmoon` — change hash in wedding-common.js or pass `passwordHash`)
  initPasswordGate({
    rootEl: root,
    storageKey: 'wedding_unlocked_reception',
    title: 'Reception Invitation',
    subtitle: 'Please enter the password to view Mijan weds Punam’s reception invitation.',
  });

  if (envelopeCard) envelopeCard.addEventListener('click', playReceptionOpening);
  if (openPromptBtn) openPromptBtn.addEventListener('click', playReceptionOpening);
  if (skipBtn) skipBtn.addEventListener('click', skipOpening);

  window.addEventListener('pagehide', () => {
    if (openingTl) openingTl.kill();
    cleanupPetals();
    sound.cleanup();
    cleanupCountdown();
    cleanupScroll();
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initReceptionPage);
} else {
  initReceptionPage();
}
