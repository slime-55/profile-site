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

const hero = document.querySelector('.hero');
const sprinkleLayer = hero?.querySelector('.hero__sprinkles');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

if (hero && sprinkleLayer && !reducedMotion.matches) {
  const colors = ['#edb5c0', '#f3d78b', '#94d9c3', '#c8b8df', '#ab7869'];
  const count = Math.min(42, Math.max(20, Math.round(hero.clientWidth / 24)));
  const random = (min, max) => min + Math.random() * (max - min);
  const pieces = document.createDocumentFragment();

  for (let i = 0; i < count; i += 1) {
    const sprinkle = document.createElement('span');
    const startAngle = random(-70, 70);
    const spin = random(180, 460) * (Math.random() < .5 ? -1 : 1);
    sprinkle.className = 'hero__sprinkle';
    sprinkle.style.setProperty('--left', `${random(2, 98)}%`);
    sprinkle.style.setProperty('--width', `${random(5, 8)}px`);
    sprinkle.style.setProperty('--length', `${random(16, 27)}px`);
    sprinkle.style.setProperty('--sprinkle-color', colors[Math.floor(Math.random() * colors.length)]);
    sprinkle.style.setProperty('--duration', `${random(3.6, 4.2)}s`);
    sprinkle.style.setProperty('--delay', `${random(0, .7)}s`);
    sprinkle.style.setProperty('--drift', `${random(-42, 42)}px`);
    sprinkle.style.setProperty('--travel', `${hero.clientHeight + 70}px`);
    sprinkle.style.setProperty('--start-angle', `${startAngle}deg`);
    sprinkle.style.setProperty('--end-angle', `${startAngle + spin}deg`);
    pieces.appendChild(sprinkle);
  }

  sprinkleLayer.appendChild(pieces);
  const stopSprinkles = () => {
    window.clearTimeout(timer);
    reducedMotion.removeEventListener('change', handleMotionChange);
    sprinkleLayer.remove();
  };
  const handleMotionChange = () => {
    if (reducedMotion.matches) stopSprinkles();
  };
  const timer = window.setTimeout(stopSprinkles, 5000);
  reducedMotion.addEventListener('change', handleMotionChange);
}
