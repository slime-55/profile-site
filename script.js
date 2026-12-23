const menuButton = document.querySelector('.menu-toggle');
const navLinks = [...document.querySelectorAll('.sidebar__link')];
const mobileLayout = window.matchMedia('(max-width: 800px)');

function syncMenuButton() {
  const expanded = mobileLayout.matches
    ? document.body.classList.contains('menu-open')
    : !document.body.classList.contains('nav-collapsed');

  menuButton.setAttribute('aria-expanded', String(expanded));
  menuButton.setAttribute('aria-label', expanded ? 'メニューを閉じる' : 'メニューを開く');
}

menuButton.addEventListener('click', () => {
  document.body.classList.toggle(mobileLayout.matches ? 'menu-open' : 'nav-collapsed');
  syncMenuButton();
});

mobileLayout.addEventListener('change', () => {
  document.body.classList.remove('menu-open', 'nav-collapsed');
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

if (intro && (reducedMotion.matches || window.location.hash)) {
  intro.remove();
} else if (intro) {
  const sprinkleLayer = intro.querySelector('.site-intro__sprinkles');
  const colors = ['#f4a9bf', '#efc665', '#65c4a4', '#b49bd5', '#fffdf0', '#6a463b'];
  const count = Math.min(80, Math.max(32, Math.round(sprinkleLayer.clientWidth / 18)));
  const random = (min, max) => min + Math.random() * (max - min);
  const pieces = document.createDocumentFragment();

  for (let i = 0; i < count; i += 1) {
    const sprinkle = document.createElement('span');
    let left;
    let top;
    do {
      left = random(1, 99);
      top = random(-5, 95);
    } while (left > 29 && left < 71 && top > 27 && top < 72);
    const startAngle = random(-80, 80);
    sprinkle.className = 'site-intro__sprinkle';
    sprinkle.style.setProperty('--left', `${left}%`);
    sprinkle.style.setProperty('--top', `${top}%`);
    sprinkle.style.setProperty('--width', `${random(5, 8)}px`);
    sprinkle.style.setProperty('--length', `${random(17, 26)}px`);
    sprinkle.style.setProperty('--sprinkle-color', colors[Math.floor(Math.random() * colors.length)]);
    sprinkle.style.setProperty('--duration', `${random(3.2, 5.2)}s`);
    sprinkle.style.setProperty('--delay', `${random(-3, 0)}s`);
    sprinkle.style.setProperty('--drift', `${random(-18, 18)}px`);
    sprinkle.style.setProperty('--start-angle', `${startAngle}deg`);
    sprinkle.style.setProperty('--end-angle', `${startAngle + random(-60, 60)}deg`);
    pieces.appendChild(sprinkle);
  }

  sprinkleLayer.appendChild(pieces);
  document.body.classList.add('intro-active');
  const finishIntro = () => {
    window.clearTimeout(timer);
    reducedMotion.removeEventListener('change', handleMotionChange);
    document.body.classList.remove('intro-active');
    intro.remove();
  };
  const handleMotionChange = () => {
    if (reducedMotion.matches) finishIntro();
  };
  const timer = window.setTimeout(finishIntro, 4200);
  reducedMotion.addEventListener('change', handleMotionChange);
}
