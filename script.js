const menuButton = document.querySelector('.menu-toggle');
const navLinks = [...document.querySelectorAll('.sidebar__link')];
const mobileLayout = window.matchMedia('(max-width: 800px)');

function syncMenuButton() {
  const expanded = mobileLayout.matches && document.body.classList.contains('menu-open');

  menuButton.setAttribute('aria-expanded', String(expanded));
  menuButton.setAttribute('aria-label', expanded ? 'メニューを閉じる' : 'メニューを開く');
}

menuButton.addEventListener('click', () => {
  document.body.classList.toggle('menu-open');
  syncMenuButton();
});

mobileLayout.addEventListener('change', () => {
  document.body.classList.remove('menu-open');
  syncMenuButton();
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && document.body.classList.contains('menu-open')) {
    document.body.classList.remove('menu-open');
    syncMenuButton();
    menuButton.focus();
  }
});

navLinks.forEach((link) => {
  link.addEventListener('click', () => {
    if (mobileLayout.matches) {
      document.body.classList.remove('menu-open');
      syncMenuButton();
    }
  });
});

const sections = ['home', 'works', 'about', 'contact']
  .map((id) => document.getElementById(id))
  .filter(Boolean);

const sectionObserver = new IntersectionObserver((entries) => {
  const visible = entries
    .filter((entry) => entry.isIntersecting)
    .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

  if (!visible) return;
  navLinks.forEach((link) => {
    const active = link.hash === `#${visible.target.id}`;
    link.classList.toggle('is-active', active);
    if (active) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
}, { rootMargin: '-20% 0px -55% 0px', threshold: [0, 0.2, 0.5] });

sections.forEach((section) => sectionObserver.observe(section));
syncMenuButton();

const intro = document.querySelector('.site-intro');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const isScreenPreview = new URLSearchParams(window.location.search).get('preview') === '1';

if (intro && (isScreenPreview || reducedMotion.matches || (window.location.hash && window.location.hash !== '#home') || window.scrollY > 4)) {
  intro.remove();
  document.querySelector('.site-intro__clip-defs')?.remove();
} else if (intro) {
  const chipLayer = intro.querySelector('.site-intro__chips');
  const introContent = intro.querySelector('.site-intro__content');
  const meltPath = document.getElementById('intro-melt-path');
  const colors = ['var(--color-chip-1)', 'var(--color-chip-2)', 'var(--color-chip-3)', 'var(--color-chip-4)'];
  const count = Math.min(58, Math.max(20, Math.round(chipLayer.clientWidth / 25)));
  const random = (min, max) => min + Math.random() * (max - min);
  const pieces = document.createDocumentFragment();

  for (let i = 0; i < count; i += 1) {
    const chip = document.createElement('span');
    let left;
    let top;
    do {
      left = random(1, 99);
      top = random(-5, 95);
    } while (left > 29 && left < 71 && top > 27 && top < 72);
    chip.className = 'site-intro__chip';
    chip.style.setProperty('--left', `${left}%`);
    chip.style.setProperty('--top', `${top}%`);
    chip.style.setProperty('--width', `${random(8, 17)}px`);
    chip.style.setProperty('--height', `${random(5, 11)}px`);
    chip.style.setProperty('--chip-color', colors[Math.floor(Math.random() * colors.length)]);
    chip.style.setProperty('--angle', `${random(-80, 80)}deg`);
    chip.style.clipPath = `polygon(${random(0, 15)}% ${random(0, 15)}%, ${random(55, 75)}% 0%, 100% ${random(18, 36)}%, ${random(78, 96)}% ${random(73, 92)}%, ${random(25, 45)}% 100%, 0% ${random(60, 82)}%)`;
    pieces.appendChild(chip);
  }

  chipLayer.appendChild(pieces);
  let frameId = 0;
  let melting = false;
  let previousScrollY = window.scrollY;
  const sectionLinks = [...document.querySelectorAll('a[href^="#"]')]
    .filter((link) => link.hash && link.hash !== '#home');

  const finishIntro = () => {
    window.cancelAnimationFrame(frameId);
    window.removeEventListener('scroll', onScroll);
    reducedMotion.removeEventListener('change', handleMotionChange);
    sectionLinks.forEach((link) => link.removeEventListener('click', finishIntro));
    intro.remove();
    document.querySelector('.site-intro__clip-defs')?.remove();
  };

  const handleMotionChange = () => {
    if (reducedMotion.matches) finishIntro();
  };

  const meltShape = (width, height, progress) => {
    const ease = progress * progress * (3 - 2 * progress);
    const maxDrip = Math.min(170, Math.max(90, height * .2));
    const baseY = -maxDrip - 25 + (height + maxDrip + 50) * ease;
    const segments = Math.max(4, Math.min(7, Math.round(width / 180)));
    const segmentWidth = width / segments;
    const lengths = [.7, 1.05, .55, 1.15, .8, 1, .65];
    const delays = [0, .07, .13, .03, .16, .09, .2];
    let path = `M 0 ${baseY.toFixed(1)}`;

    for (let i = 0; i < segments; i += 1) {
      const x = i * segmentWidth;
      const local = Math.max(0, Math.min(1, (progress - delays[i]) / (1 - delays[i])));
      const drip = maxDrip * lengths[i] * Math.sin(Math.PI * local);
      const wobble = 8 * Math.sin(progress * 8 + i * 1.7) * Math.sin(Math.PI * progress);
      const y = baseY + wobble;
      const point = (fraction, offset = 0) => `${(x + segmentWidth * fraction).toFixed(1)} ${(y + offset).toFixed(1)}`;
      path += ` C ${point(.14, -5)} ${point(.24, 4)} ${point(.33, 4)}`;
      path += ` C ${point(.37, 5)} ${point(.36, drip)} ${point(.47, drip)}`;
      path += ` C ${point(.57, drip)} ${point(.6, 5)} ${point(.66, 3)}`;
      path += ` C ${point(.78, -4)} ${point(.91, 6)} ${((i + 1) * segmentWidth).toFixed(1)} ${baseY.toFixed(1)}`;
    }

    return `${path} L ${width} ${height + maxDrip + 100} L 0 ${height + maxDrip + 100} Z`;
  };

  const startMelt = () => {
    if (melting) return;
    melting = true;
    window.removeEventListener('scroll', onScroll);
    intro.classList.add('is-melting');
    const width = intro.clientWidth;
    const height = intro.clientHeight;
    meltPath.setAttribute('d', meltShape(width, height, 0));
    intro.style.clipPath = 'url(#intro-melt-clip)';
    const start = performance.now();

    const animate = (now) => {
      const progress = Math.min(1, (now - start) / 1300);
      const ease = progress * progress * (3 - 2 * progress);
      meltPath.setAttribute('d', meltShape(width, height, progress));
      chipLayer.style.transform = `translate3d(0, ${ease * height * .38}px, 0)`;
      introContent.style.transform = `translate3d(0, ${ease * height * .38}px, 0)`;
      if (progress < 1) frameId = window.requestAnimationFrame(animate);
      else finishIntro();
    };

    frameId = window.requestAnimationFrame(animate);
  };

  const onScroll = () => {
    const currentScrollY = window.scrollY;
    if (currentScrollY > previousScrollY + 1 && currentScrollY > 4) startMelt();
    previousScrollY = currentScrollY;
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  reducedMotion.addEventListener('change', handleMotionChange);
  sectionLinks.forEach((link) => link.addEventListener('click', finishIntro));
}


/* Keep actual site screens proportional inside the portfolio gallery. */
const screenPreviews = document.querySelectorAll('.profile-screen-preview');
if (screenPreviews.length) {
  const resizePreview = (preview) => {
    preview.style.setProperty('--preview-scale', preview.clientWidth / 1200);
  };
  const previewObserver = new ResizeObserver((entries) => {
    entries.forEach(({ target }) => resizePreview(target));
  });
  screenPreviews.forEach((preview) => {
    resizePreview(preview);
    previewObserver.observe(preview);
  });
}
