import React, { Component, lazy, Suspense, useCallback, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { ArrowDown, Pause, Play } from 'lucide-react';
import { gsap } from 'gsap';
import { PACKING_PREVIEW, packingAmount, studioWipe } from './burger-choreography.mjs';
import heroPhoto from './assets/classic.webp';

const BurgerScene = lazy(() => import('./burger-scene'));
const smallScreen = window.matchMedia('(max-width: 700px), (pointer: coarse)');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function useMediaQuery(query) {
  const subscribe = useCallback((notify) => {
    query.addEventListener('change', notify);
    return () => query.removeEventListener('change', notify);
  }, [query]);
  return useSyncExternalStore(subscribe, () => query.matches);
}

class SceneBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onFailure();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function SearHud({ temperature }) {
  return (
    <div className="hero-copy">
      <p className="eyebrow hero-kicker">Unofficial concept</p>
      <div className="hero-intro">
        <h1 className="display hero-title" id="hero-title">
          <span className="title-line"><span>Smash</span></span>{' '}
          <span className="title-line hero-title-sear"><span><b>//</b> The Sear</span></span>
        </h1>
        <div className="hero-action"><a className="action" href="#lineup">Explore Menu</a></div>
      </div>
      <div className="hero-cut">
        <p className="hero-hud-label">Specifications</p>
        <h2 className="display">// 02. The Cut</h2>
        <p className="hero-patty">Patty <strong>90G // 45S</strong></p>
      </div>
      <div className="hero-thermal">
        <span className="hero-hud-label">Sear temperature</span>
        <strong ref={temperature}>100°C</strong>
        <span className="hero-thermal-track" aria-hidden="true" />
      </div>
    </div>
  );
}

export function BurgerHero({ ref, showcase }) {
  const section = useRef(null);
  const viewport = useRef(null);
  const progress = useRef(0);
  const scrollTrigger = useRef(null);
  const temperature = useRef(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [mobile3D, setMobile3D] = useState(showcase);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(true);
  const mobile = useMediaQuery(smallScreen);
  const reduce = useMediaQuery(reducedMotion);
  const interactive = !reduce && !failed && (!mobile || mobile3D);
  const showScene = interactive && ready;
  const markReady = useCallback(() => setReady(true), []);
  const useFallback = useCallback(() => setFailed(true), []);

  useEffect(() => {
    if (!interactive) {
      setReady(false);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(viewport.current);
    return () => observer.disconnect();
  }, [interactive]);

  useLayoutEffect(() => {
    if (!interactive) return;
    const panel = viewport.current;
    const display = temperature.current;
    const updateProgress = (scrollProgress) => {
      const wipe = studioWipe(scrollProgress);
      const heat = Math.min(1, scrollProgress / .355);
      progress.current = scrollProgress;
      panel.style.setProperty('--packing-amount', packingAmount(scrollProgress));
      panel.style.setProperty('--wipe-amount', wipe);
      panel.style.setProperty('--heat-amount', heat);
      panel.style.setProperty('--scroll-progress', scrollProgress);
      panel.toggleAttribute('data-after-intro', wipe >= .52);
      panel.toggleAttribute('data-show-cut', wipe > 0);
      const reading = `${Math.round(100 + 130 * heat)}°C`;
      if (display.textContent !== reading) display.textContent = reading;
    };
    const playhead = { position: 0 };
    const tween = gsap.to(playhead, {
      position: 1,
      ease: 'none',
      onUpdate: () => updateProgress(playhead.position),
      scrollTrigger: {
        trigger: section.current,
        start: () => `top top+=${parseFloat(getComputedStyle(viewport.current).top) || 0}`,
        end: 'bottom bottom',
        scrub: .25,
      },
    });
    scrollTrigger.current = tween.scrollTrigger;
    updateProgress(playhead.position);
    return () => {
      scrollTrigger.current = null;
      tween.scrollTrigger.kill();
      tween.kill();
      updateProgress(0);
    };
  }, [interactive]);

  function toggleMobileScene() {
    if (mobile3D) section.current.scrollIntoView({ behavior: 'instant' });
    setMobile3D(!mobile3D);
  }

  const goToPacking = useCallback((event) => {
    const trigger = scrollTrigger.current;
    if (!showScene || !trigger || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    window.scrollTo({
      top: trigger.start + (trigger.end - trigger.start) * PACKING_PREVIEW,
      behavior: 'smooth',
    });
  }, [showScene]);

  useImperativeHandle(ref, () => ({ goToPacking }), [goToPacking]);

  return (
    <section className={interactive ? 'hero hero-interactive' : 'hero'} ref={section} aria-labelledby="hero-title">
      <div className={showScene ? 'hero-viewport is-scene-ready' : 'hero-viewport'} ref={viewport}>
        <div className="hero-shell wrap">
          <SearHud temperature={temperature} />
          <p className="hero-pack-copy display" aria-hidden="true">Full<br />Combo</p>
          <div className="burger-stage" role="img" aria-label={showScene
            ? 'A cheeseburger floats above the griddle, separates into sesame bun, leaf lettuce, tomato, melted cheese, smashed beef and toasted bun, then reassembles and packs into a carton with sides'
            : 'A sesame cheeseburger on a dark griddle'}>
            {!showScene && <img className="hero-photo" src={heroPhoto} alt="" fetchPriority="high" />}
            {interactive && (
              <SceneBoundary onFailure={useFallback}>
                <Suspense fallback={null}>
                  <BurgerScene
                    progress={progress}
                    playing={!paused}
                    visible={visible}
                    onReady={markReady}
                    onFailure={useFallback}
                  />
                </Suspense>
              </SceneBoundary>
            )}
          </div>
        </div>
        <div className="hero-controls wrap">
          {showScene && (
            <p className="burger-scroll">
              <ArrowDown size={15} aria-hidden="true" />
              Scroll to explore
            </p>
          )}
          {mobile && !reduce && !failed && (
            <button className="burger-control burger-mode" type="button" onClick={toggleMobileScene}>
              {mobile3D ? 'Use photo' : 'View in 3D'}
            </button>
          )}
          {showScene && (
            <button className="burger-control" type="button" onClick={() => setPaused(!paused)}
              aria-label={paused ? 'Resume burger rotation' : 'Pause burger rotation'} title={paused ? 'Resume rotation' : 'Pause rotation'}>
              {paused ? <Play size={16} aria-hidden="true" /> : <Pause size={16} aria-hidden="true" />}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
