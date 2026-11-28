import React, { useLayoutEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { setupMotion } from './motion';
import { startShowcase } from './showcase';
import { BurgerHero } from './hero-burger';
import { BuildSmash, ReservationPreview, SectionHeader, burgerPrice, formatPrice } from './smash-hud';
import classicPhoto from './assets/classic.webp';
import smokyPhoto from './assets/smoky.webp';
import doublePhoto from './assets/double.webp';
import griddlePhoto from './assets/griddle.webp';
import boxPhoto from './assets/burger-box.jpg';
import './styles.css';

const showcase = new URLSearchParams(window.location.search).get('showcase') === '1';

const burgers = [
  {
    name: 'The Classic',
    description: 'Smashed beef, American cheese, crisp lettuce and house pickles.',
    photo: classicPhoto,
    alt: 'Cheeseburger with ruffled lettuce and pickles on a dark griddle',
    egp: 185,
  },
  {
    name: 'The Smokehouse',
    description: 'Smokehouse cheddar, crispy onions and dark barbecue sauce.',
    photo: smokyPhoto,
    alt: 'Barbecue cheeseburger layered with crispy onion strings',
    egp: 225,
  },
  {
    name: 'The Pepper Double',
    description: 'Two smashed patties, melted cheddar, serrano and red pepper sauce.',
    photo: doublePhoto,
    alt: 'Double cheeseburger with melted cheddar and sliced serrano peppers',
    egp: 245,
  },
];

function Wordmark() {
  return (
    <a className="wordmark" href="#top" aria-label="Buffalo Burger concept, back to top">
      <span>BUFFALO</span>{' '}
      <span className="wordmark-accent">BURGER</span>
    </a>
  );
}

function SiteHeader({ hero, draftCount }) {
  return (
    <header className="site-header">
      <div className="wrap header-inner">
        <Wordmark />
        <nav className="site-nav" aria-label="Main navigation">
          <a href="#lineup">The lineup</a>
          <a href="#box" onClick={(event) => hero.current?.goToPacking(event)}>The box</a>
          <a href="#griddle">On the griddle</a>
          <a href="#reserve">Reserve</a>
        </nav>
        <a className="hud-button header-order" href="#build">
          Order now<span className="order-count" aria-hidden="true">{draftCount}</span>
          <span className="sr-only">, {draftCount} {draftCount === 1 ? 'item' : 'items'} in draft</span>
        </a>
      </div>
    </header>
  );
}

function Lineup({ addToOrder }) {
  return (
    <section className="lineup" id="lineup" aria-labelledby="lineup-title" tabIndex={-1}>
      <div className="wrap">
        <SectionHeader className="lineup-reveal" index="01" id="lineup-title" title="The line-up" />
        <div className="product-options">
          {burgers.map((burger) => (
            <article className="menu-card" key={burger.name}>
              <div className="product-frame">
                <img className="product-photo" src={burger.photo} alt={burger.alt} width="1536" height="1024" loading="lazy" decoding="async" />
              </div>
              <div className="product-details">
                <h3 className="product-name">{burger.name}</h3>
                <span className="hud-price">{formatPrice(burger.egp)}</span>
                <p>{burger.description}</p>
              </div>
              <button className="hud-button" type="button" aria-label={`Add ${burger.name} to order`}
                onClick={() => addToOrder(burger)}>Add to order</button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function BurgerBox() {
  return (
    <section className="box-showcase" id="box" aria-labelledby="box-title">
      <div className="box-visual">
        <img
          className="box-photo"
          src={boxPhoto}
          alt="An open Buffalo concept carton with a cheeseburger and fries"
          width="1536"
          height="1024"
          loading="lazy"
          decoding="async"
        />
      </div>
      <div className="wrap box-copy">
        <p className="eyebrow">The Buffalo box</p>
        <h2 className="display" id="box-title">Boxed<br /><em>to go.</em></h2>
        <a className="box-link" href="#lineup">See the lineup <span aria-hidden="true">↗</span></a>
      </div>
    </section>
  );
}

const searSpecs = [
  ['150G', 'Precision portion'],
  ['6S', 'Sear contact'],
  ['230°C', 'Surface temp'],
  ['100%', 'Pure beef'],
];

function Sear() {
  return (
    <>
      <section className="hud-section sear-overview" id="griddle" aria-labelledby="griddle-title" data-reveal-section>
        <div className="wrap">
          <div className="sear-split">
            <h2 className="display sear-title" id="griddle-title" data-reveal>
              <span>Smash</span>{' '}<span>The</span>{' '}<em>Sear</em>
            </h2>
            <div className="sear-frame" data-reveal>
              <img src={griddlePhoto} alt="Steam rising over smashed beef patties and melted cheddar on the flat-top" width="1536" height="1024" loading="lazy" decoding="async" />
            </div>
          </div>
          <dl className="telemetry">
            {searSpecs.map(([reading, label]) => (
              <div key={label} data-reveal><dt>{label}</dt><dd>{reading}</dd></div>
            ))}
          </dl>
        </div>
      </section>
      <section className="sear-fire" id="sear" aria-labelledby="sear-title" data-reveal-section>
        <img className="sear-fire-photo" src={griddlePhoto} alt="" width="1536" height="1024" loading="lazy" decoding="async" />
        <div className="wrap sear-fire-inner">
          <div className="sear-fire-copy" data-reveal>
            <p className="hud-index">// 04. The Sear</p>
            <h2 className="display" id="sear-title">The Beef<br /> Waits</h2>
          </div>
          <div className="sear-meter" aria-hidden="true">
            <span className="hud-label">Surface temp</span>
            <span className="sear-meter-track"><span /></span>
            <strong className="sear-meter-reading">230°C</strong>
          </div>
          <p className="sr-only">The flat-top heats from 0 to 230 degrees Celsius.</p>
        </div>
      </section>
    </>
  );
}

const ingredients = [
  { name: 'Fresh ground beef', note: 'Loosely packed for a ragged, crisp edge.', photo: griddlePhoto, focus: '45% 93%' },
  { name: 'Toasted sesame bun', note: 'A crisp cut face and a soft sesame crown.', photo: classicPhoto, focus: '83% 12%' },
  { name: 'Aged cheddar', note: 'Sharp enough to cut through the rich beef.', photo: griddlePhoto, focus: '74% 52%' },
  { name: 'House secret sauce', note: 'A tangy finish that ties the layers together.', photo: smokyPhoto, focus: '84% 45%' },
  { name: 'House pickles', note: 'Brine and crunch in every bite.', photo: classicPhoto, focus: '80% 48%' },
];

function IngredientCut() {
  return (
    <section className="hud-section ingredient-cut" aria-labelledby="cut-title" data-reveal-section>
      <div className="wrap">
        <SectionHeader index="06" id="cut-title" title="The cut" className="lower-reveal" />
        <ol className="cut-strip" aria-label="Burger ingredients" tabIndex={0}>
          {ingredients.map(({ name, note, photo, focus }, index) => (
            <li className="cut-card" key={name} data-reveal>
              <div className="cut-photo"><img src={photo} alt="" loading="lazy" decoding="async" style={{ transformOrigin: focus }} /></div>
              <div className="cut-copy">
                <span className="hud-index" aria-hidden="true">0{index + 1}</span>
                <h3 className="display">{name}</h3>
                <p>{note}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

const story = [
  ['Start loose', 'A loose ball of ground beef gives the edges room to spread against the steel.'],
  ['Press once', 'A firm first press puts the beef in contact with the flat-top and sets the shape of the crust.'],
  ['Scrape and flip', 'A thin spatula slides under the crust, lifting the browned edges with the patty. The cheddar goes on after the flip.'],
  ['Stack for contrast', 'Toasted sesame, cool pickles and tangy sauce balance the hot beef and melted cheese.'],
];

function SmashStory() {
  return (
    <section className="hud-section smash-story" aria-labelledby="story-title" data-reveal-section>
      <div className="wrap">
        <SectionHeader index="07" id="story-title" title="The story" className="lower-reveal" />
        <ol className="story-grid">
          {story.map(([title, description], index) => (
            <li className="story-card" key={title} data-reveal>
              <span className="story-index" aria-hidden="true">0{index + 1}</span>
              <div>
                <h3 className="display">{title}</h3>
                <p>{description}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function App() {
  const root = useRef(null);
  const hero = useRef(null);
  const nextItem = useRef(0);
  const [draft, setDraft] = useState([]);

  useLayoutEffect(() => {
    const cleanupMotion = setupMotion(root);
    const cleanupShowcase = showcase ? startShowcase(root.current) : undefined;
    return () => {
      cleanupShowcase?.();
      cleanupMotion();
    };
  }, []);

  function addToOrder(burger, extras = []) {
    const id = nextItem.current++;
    const total = burgerPrice(burger, extras);
    setDraft((items) => [...items, { id, burger, extras, total }]);
  }

  function removeFromOrder(id) {
    setDraft((items) => items.filter((item) => item.id !== id));
  }

  return (
    <div className="site" ref={root}>
      {showcase && <p className="showcase-status" role="status">Preparing showcase…</p>}
      <a className="skip-link" href="#lineup">Skip to the concept menu</a>
      <SiteHeader hero={hero} draftCount={draft.length} />
      <main>
        <div className="opening" id="top">
          <BurgerHero ref={hero} showcase={showcase} />

          <Lineup addToOrder={addToOrder} />
        </div>

        <BuildSmash draft={draft} addToOrder={addToOrder} removeFromOrder={removeFromOrder} />
        <BurgerBox />
        <Sear />
        <IngredientCut />
        <SmashStory />
        <ReservationPreview />
      </main>

      <footer className="site-footer" id="about" data-reveal-section>
        <div className="wrap footer-inner">
          <Wordmark />
          <p data-reveal>Unofficial Buffalo Burger portfolio concept. Independent and unaffiliated.</p>
          <a className="back-top" href="#top">Back to top</a>
        </div>
      </footer>
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App />);
