import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

function revealHero() {
  gsap.timeline({ defaults: { ease: 'power3.out' } })
    .from('.hero-kicker', { y: 12, opacity: 0, duration: 0.55 }, 0.15)
    .from('.title-line > span', { yPercent: 110, duration: 1.05, stagger: 0.14 }, 0.2)
    .from('.hero-action', {
      y: 14, opacity: 0, duration: 0.55,
    }, 0.65);
}

function animateLineup() {
  gsap.timeline({
    scrollTrigger: { trigger: '.lineup', start: 'top 74%', once: true },
    defaults: { ease: 'power3.out' },
  })
    .from('.lineup-reveal', { y: 28, opacity: 0, duration: 0.75, stagger: 0.1 })
    .from('.menu-card', { y: 24, opacity: 0, duration: 0.72, stagger: 0.09 }, 0.18);
}

function revealBox() {
  gsap.timeline({
    scrollTrigger: { trigger: '.box-showcase', start: 'top 78%', once: true },
    defaults: { ease: 'power3.out' },
  })
    .from('.box-photo', { scale: 1.12, opacity: .28, duration: 1.18 })
    .from('.box-copy > *', { y: 20, opacity: 0, stagger: .1, duration: .64 }, .15);
}

function revealLowerSections(root) {
  root.querySelectorAll('[data-reveal-section]').forEach((section) => {
    gsap.from(section.querySelectorAll('[data-reveal], .lower-reveal'), {
      y: 22, opacity: 0, duration: .65, stagger: .085, ease: 'power3.out',
      scrollTrigger: { trigger: section, start: 'clamp(top 82%)', once: true },
    });
  });
}

function animateSear(stage) {
  const reading = stage.querySelector('.sear-meter-reading');
  const heat = { value: 0 };
  function paint(value) {
    stage.style.setProperty('--sear-heat', value / 230);
    reading.textContent = `${Math.round(value)}°C`;
  }

  paint(0);
  gsap.timeline({ scrollTrigger: { trigger: stage, start: 'top 86%', end: 'center 48%', scrub: .35 } })
    .to(heat, { value: 230, ease: 'none', onUpdate: () => paint(heat.value) }, 0)
    .to(stage.querySelector('.sear-fire-photo'), { scale: 1.08, ease: 'none' }, 0);

  return () => paint(230);
}

export function setupMotion(scope) {
  const motion = gsap.matchMedia(scope);

  motion.add('(prefers-reduced-motion: no-preference)', () => {
    revealHero();
    revealBox();
    animateLineup();
    revealLowerSections(scope.current);
    return animateSear(scope.current.querySelector('.sear-fire'));
  });

  return () => motion.revert();
}
