import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const heroBeats = [
  [.15, 2.3], [.36, 3], [.58, 2.6], [.71, 1.8], [.86, 2.2], [.98, 2.3],
];

const pageBeats = [
  ['#lineup', 2.5], ['#build', 3.2], ['.build-preview', 2.7], ['#griddle', 3.3],
  ['.telemetry', 2.3], ['#sear', 2.6], ['.ingredient-cut', 3.1], ['.smash-story', 2.8],
  ['#reserve', 3], ['#about', 3],
];

function scrollTo(top) {
  window.scrollTo({ top, behavior: 'instant' });
}

function createTour(root, stage, status) {
  scrollTo(0);
  ScrollTrigger.refresh();
  const hero = ScrollTrigger.getAll().find((trigger) => trigger.trigger === stage);
  const header = root.querySelector('.site-header');
  const cursor = { top: 0 };
  const tour = gsap.timeline({ paused: true });

  function glide(target, duration) {
    tour.to(cursor, { top: target, duration: duration * .8, ease: 'sine.inOut', onUpdate: () => scrollTo(cursor.top) }, '+=.5');
  }

  for (const number of [3, 2, 1]) {
    tour.call(() => { status.textContent = `Showcase starts in ${number}…`; });
    tour.to({}, { duration: 1 });
  }
  tour.call(() => { status.hidden = true; });

  if (hero) {
    heroBeats.forEach(([progress, duration]) => glide(() => hero.start + (hero.end - hero.start) * progress, duration));
  }
  pageBeats.forEach(([selector, duration]) => {
    const element = root.querySelector(selector);
    if (selector === '.build-preview' && getComputedStyle(element).position === 'sticky') return;
    glide(() => gsap.utils.clamp(0, ScrollTrigger.maxScroll(window),
      window.scrollY + element.getBoundingClientRect().top - header.offsetHeight), duration);
  });

  return tour;
}

export function startShowcase(root) {
  const status = root.querySelector('.showcase-status');
  const stage = root.querySelector('.hero');
  const viewport = stage.querySelector('.hero-viewport');
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const events = new AbortController();
  const { signal } = events;
  let tour;
  let frame;
  let paused = false;
  let previousFrame;

  const observer = new MutationObserver(prepare);

  function stop() {
    events.abort();
    observer.disconnect();
    cancelAnimationFrame(frame);
    tour?.kill();
    status.hidden = true;
  }

  function advance(now) {
    if (!paused && !document.hidden && previousFrame !== undefined) {
      const time = tour.totalTime() + (now - previousFrame) / 1000;
      tour.totalTime(Math.min(time, tour.duration()), false);
      if (time >= tour.duration()) {
        stop();
        return;
      }
    }
    previousFrame = now;
    frame = requestAnimationFrame(advance);
  }

  async function prepare() {
    if (stage.classList.contains('hero-interactive') && !viewport.classList.contains('is-scene-ready')) return;
    observer.disconnect();
    await document.fonts.ready;
    if (signal.aborted) return;
    tour = createTour(root, stage, status);
    frame = requestAnimationFrame(advance);
  }

  if (preference.matches) {
    status.textContent = 'Showcase autoplay is off with reduced motion.';
    return stop;
  }

  window.addEventListener('keydown', (event) => {
    if (event.code === 'Escape') stop();
    if (event.code !== 'Space' || event.repeat || !tour || event.target !== document.body) return;
    event.preventDefault();
    paused = !paused;
    previousFrame = undefined;
  }, { signal });
  document.addEventListener('visibilitychange', () => { previousFrame = undefined; }, { signal });
  preference.addEventListener('change', stop, { signal });

  observer.observe(stage, { attributes: true, attributeFilter: ['class'], subtree: true });
  void prepare();
  return stop;
}
