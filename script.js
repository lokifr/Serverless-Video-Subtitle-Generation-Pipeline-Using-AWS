// Tailwind CSS Configuration
if (window.tailwind) {
  window.tailwind.config = {
    darkMode: "class",
    theme: {
      extend: {
        colors: {
          "primary": "#0f6df0",
          "electric-blue": "#00f2ff",
          "deep-navy": "#050A14",
          "surface-dark": "#0F1116",
          "surface-glass": "rgba(15, 23, 42, 0.6)",
        },
        fontFamily: {
          "sans": ["Inter", "sans-serif"],
        },
        backgroundImage: {
          'hero-glow': 'radial-gradient(circle at 50% 0%, rgba(56, 189, 248, 0.15) 0%, rgba(0, 0, 0, 0) 60%)',
          'card-gradient': 'linear-gradient(180deg, rgba(255, 255, 255, 0.05) 0%, rgba(255, 255, 255, 0.01) 100%)',
        },
        boxShadow: {
          'neon-blue': '0 0 20px -5px rgba(14, 165, 233, 0.5)',
          'neon-purple': '0 0 20px -5px rgba(139, 92, 246, 0.5)',
          'neon-green': '0 0 20px -5px rgba(34, 197, 94, 0.5)',
          'glass': '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
        }
      },
    },
  };
}

// Motion and pointer capability helpers keep heavy effects optional.
const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isCoarsePointer = () => window.matchMedia('(pointer: coarse)').matches || window.matchMedia('(hover: none)').matches;

document.addEventListener('DOMContentLoaded', function () {
  console.log('LinguaFlow Landing Page Loaded');
  setupThemeToggle();
  setupScrollNavBlend();
  setupCursorGlow();
  setupTiltCards();
  setupMagneticButtons();
  setupSectionReveal();

  // Example: Add click handlers for buttons if needed
  // const ctaButtons = document.querySelectorAll('button');
  // ctaButtons.forEach(button => {
  //     button.addEventListener('click', function() {
  //         console.log('Button clicked:', this.textContent);
  //     });
  // });
  setupVoiceMorph();
});

function setupScrollNavBlend() {
  const threshold = 10;
  const stageCount = 64;
  const clamp01 = (n) => Math.max(0, Math.min(1, n));
  const smoothStep = (t) => t * t * (3 - 2 * t);

  const buildStageCurve = (count, fn) => {
    return Array.from({ length: count }, (_, i) => fn(i / Math.max(1, count - 1)));
  };

  const sampleCurve = (curve, t) => {
    const p = clamp01(t) * Math.max(1, curve.length - 1);
    const i = Math.floor(p);
    const frac = p - i;
    const a = curve[i];
    const b = curve[Math.min(i + 1, curve.length - 1)];
    return a + (b - a) * smoothStep(frac);
  };

  // Light glass rises early, fades later. Dark glass stays low until deeper scroll.
  const lightCurve = buildStageCurve(stageCount, (p) => Math.pow(Math.sin(Math.PI * p), 1.1));
  const darkCurve = buildStageCurve(stageCount, (p) => Math.pow(p, 3.2));

  const apply = () => {
    const y = window.scrollY;
    const maxScrollable = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const progress = clamp01(y / maxScrollable);
    const lightStage = sampleCurve(lightCurve, progress);
    const darkStage = sampleCurve(darkCurve, progress);

    document.documentElement.style.setProperty('--nav-scroll-progress', progress.toFixed(3));
    document.documentElement.style.setProperty('--nav-light-stage', lightStage.toFixed(3));
    document.documentElement.style.setProperty('--nav-dark-stage', darkStage.toFixed(3));
    document.body.classList.toggle('nav-scrolled', y > threshold);
    document.body.classList.toggle('nav-contrast-dark', darkStage > 0.62);
  };
  apply();
  window.addEventListener('scroll', apply, { passive: true });
  window.addEventListener('resize', apply);
}

function setupThemeToggle() {
  // Dark mode only — always apply dark classes
  document.body.classList.add('theme-dark');
  document.documentElement.classList.add('dark');
}

function setupCursorGlow() {
  const glow = document.querySelector('.cursor-glow');
  if (!glow) return;

  if (prefersReducedMotion() || isCoarsePointer()) {
    glow.remove();
    return;
  }

  let mouseX = 0, mouseY = 0;
  let glowX = 0, glowY = 0;
  let active = false;

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    if (!active) {
      active = true;
      glow.classList.add('active');
    }
  }, { passive: true });

  // Click ripple effect
  document.addEventListener('click', (e) => {
    const ripple = document.createElement('div');
    ripple.className = 'click-ripple';
    ripple.style.left = e.clientX + 'px';
    ripple.style.top = e.clientY + 'px';
    document.body.appendChild(ripple);
    setTimeout(() => ripple.remove(), 700);
  });

  document.addEventListener('mouseleave', () => {
    active = false;
    glow.classList.remove('active');
  });

  const lerp = (a, b, t) => a + (b - a) * t;

  function animate() {
    glowX = lerp(glowX, mouseX, 0.12);
    glowY = lerp(glowY, mouseY, 0.12);
    glow.style.left = glowX + 'px';
    glow.style.top = glowY + 'px';
    requestAnimationFrame(animate);
  }
  animate();
}

function setupTiltCards() {
  if (prefersReducedMotion() || isCoarsePointer()) return;

  document.querySelectorAll('.tilt-card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const rotateX = ((y - centerY) / centerY) * -8;
      const rotateY = ((x - centerX) / centerX) * 8;

      card.style.transform = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.02)`;

      // Update spotlight position
      const spotX = ((x / rect.width) * 100).toFixed(1);
      const spotY = ((y / rect.height) * 100).toFixed(1);
      card.style.setProperty('--spot-x', spotX + '%');
      card.style.setProperty('--spot-y', spotY + '%');
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(800px) rotateX(0) rotateY(0) scale(1)';
    });
  });
}

function setupMagneticButtons() {
  if (prefersReducedMotion() || isCoarsePointer()) return;

  document.querySelectorAll('.magnetic-btn').forEach(btn => {
    const strength = 0.3;

    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      btn.style.transform = `translate(${x * strength}px, ${y * strength}px) scale(1.05)`;
    });

    btn.addEventListener('mouseleave', () => {
      btn.style.transform = 'translate(0, 0) scale(1)';
    });
  });
}

function setupSectionReveal() {
  if (prefersReducedMotion()) return;

  const sections = Array.from(document.querySelectorAll('main section'));
  if (!sections.length || typeof IntersectionObserver === 'undefined') return;

  sections.forEach((section, index) => {
    if (index === 0) {
      section.classList.add('reveal-visible');
      return;
    }
    section.classList.add('reveal-ready');
  });

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('reveal-visible');
      obs.unobserve(entry.target);
    });
  }, {
    threshold: 0.12,
    rootMargin: '0px 0px -8% 0px'
  });

  sections.slice(1).forEach((section) => observer.observe(section));
}

function setupVoiceMorph() {
  const stages = document.querySelectorAll('.voice-stage');
  if (!stages.length) return;

  const defaultPhrases = [
    'Hey, I just sent the latest cut. Can you quickly check whether the captions still match the speaker pace?',
    'நான் புதிய எடிட் அனுப்பிட்டேன், வேகமாக பேசும் இடங்களிலும் சப்டைட்டில் டைமிங் சரியாக இருக்கிறதா பார்த்து சொல்லு.',
    'मैंने नया एडिट भेज दिया है, एक बार देखो कि तेज बोलने वाले हिस्सों में भी सबटाइटल सही समय पर आ रहे हैं या नहीं।',
    'నేను కొత్త ఎడిట్ పంపించాను, ఫాస్ట్ డైలాగ్ ఉన్న భాగాల్లో కూడా సబ్‌టైటిల్స్ టైమింగ్ కరెక్ట్‌గా ఉందో చూడు.',
    'പുതിയ എഡിറ്റ് അയച്ചു; വേഗത്തിലുള്ള ഭാഗങ്ങളിലും സബ്ടൈറ്റിൽ ശരിയാണോ നോക്കൂ.',
    'ನಾನು ಹೊಸ ಎಡಿಟ್ ಕಳಿಸಿದ್ದೇನೆ, ವೇಗವಾಗಿ ಮಾತನಾಡುವ ಭಾಗಗಳಲ್ಲಿಯೂ ಸಬ್‌ಟೈಟಲ್ ಟೈಮಿಂಗ್ ಸರಿಯಿದೆಯೇ ನೋಡಿರಿ.',
    'Acabo de enviar la ultima version, revisa si los subtitulos siguen bien el ritmo cuando la conversacion acelera.',
    'Je viens d envoyer la derniere version, verifie si les sous-titres restent synchronises meme dans les passages rapides.',
  ];

  stages.forEach((stage, stageIndex) => {
    const barsWrap = stage.querySelector('.voice-bars');
    const text = stage.querySelector('.voice-text');
    if (!barsWrap || !text) return;

    const custom = stage.dataset.phrases
      ? stage.dataset.phrases.split('|').map((x) => x.trim()).filter(Boolean)
      : defaultPhrases;

    const phrases = custom.map((t, i) => ({
      text: t,
      seed: 0.3 + stageIndex * 0.35 + i * 0.9,
      pace: 108 + ((i + stageIndex) % 4) * 10,
    }));

    initVoiceStage(stage, barsWrap, text, phrases);
  });
}

function initVoiceStage(stage, barsWrap, text, phrases) {

  const profile = [0.35, 0.5, 0.68, 0.82, 0.92, 1, 0.96, 0.84, 0.66, 0.5, 0.38];
  let phraseIndex = 0;
  let frame = 0;
  let phaseStart = performance.now();
  const cycleDuration = 2300;
  let lastProgress = 0;
  let bars = [];

  const rebuildBars = () => {
    const width = stage.clientWidth || 800;
    const count = Math.max(42, Math.min(140, Math.floor(width / 9)));
    barsWrap.innerHTML = '';
    const frag = document.createDocumentFragment();
    for (let i = 0; i < count; i += 1) {
      frag.appendChild(document.createElement('span'));
    }
    barsWrap.appendChild(frag);
    bars = Array.from(barsWrap.querySelectorAll('span'));
  };

  rebuildBars();

  const applyBars = (seed, t, reveal) => {
    bars.forEach((bar, i) => {
      const profileFactor = profile[i % profile.length];
      const waveA = Math.sin(t / 180 + i * 0.55 + seed);
      const waveB = Math.sin(t / 120 + i * 0.19 + seed * 2.2) * 0.35;
      const envelope = 0.18 + profileFactor * 0.72;
      const value = Math.max(0.12, (waveA * 0.5 + 0.5 + waveB) * envelope);
      bar.style.transform = `scaleY(${value.toFixed(3)})`;
      const fade = 0.18 + Math.pow(1 - reveal, 1.2) * 0.92;
      bar.style.opacity = String(Math.min(1, (0.45 + value * 0.9) * fade));
    });
  };

  text.textContent = phrases[phraseIndex].text;
  stage.style.setProperty('--reveal', '0%');

  const tick = () => {
    const phrase = phrases[phraseIndex];
    const now = performance.now();
    const elapsed = now - phaseStart;
    const progress = (elapsed % cycleDuration) / cycleDuration; // 0..1
    const wrapped = progress < lastProgress;

    if (wrapped) {
      stage.classList.add('reset-jump');
      phraseIndex = (phraseIndex + 1) % phrases.length;
      text.textContent = phrases[phraseIndex].text;
      frame = 0;
      phaseStart = now - (elapsed % cycleDuration);
    }

    // One-direction loop: 0 -> 1, then wrap back to 0.
    const reveal = progress;
    stage.style.setProperty('--reveal', `${(reveal * 100).toFixed(2)}%`);
    const activePhrase = phrases[phraseIndex];
    applyBars(activePhrase.seed, frame * activePhrase.pace, reveal);
    frame += 1;

    if (wrapped) {
      requestAnimationFrame(() => {
        stage.classList.remove('reset-jump');
      });
    }
    lastProgress = progress;
  };

  const interval = window.setInterval(tick, 90);
  tick();

  let resizeTimer = null;
  window.addEventListener('resize', () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      rebuildBars();
    }, 120);
  });

  // Guard in case of hot reloads.
  window.addEventListener('beforeunload', () => {
    window.clearInterval(interval);
  });
}

