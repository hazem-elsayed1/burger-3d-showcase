import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Minus, Plus } from 'lucide-react';
import classicPhoto from './assets/classic.webp';
import smokyPhoto from './assets/smoky.webp';
import doublePhoto from './assets/double.webp';
import detailsPhoto from './assets/food-surface-details.jpg';

const wholeNumber = new Intl.NumberFormat('en-EG');
export const formatPrice = (egp) => `${wholeNumber.format(egp)} EGP`;
export const burgerPrice = (burger, extras) => burger.egp + extras.reduce((sum, topping) => sum + topping.egp, 0);

const bases = [
  { name: 'Single', grams: 150, kcal: 375, egp: 185, photo: smokyPhoto },
  { name: 'Double', grams: 300, kcal: 750, egp: 245, photo: classicPhoto },
  { name: 'Triple', grams: 450, kcal: 1125, egp: 305, photo: doublePhoto },
];

const bun = { grams: 70, kcal: 205 };

const toppings = [
  { name: 'Smoked Bacon', egp: 35, grams: 20, kcal: 90, photo: smokyPhoto, focus: '82% 55%', zoom: 4.9 },
  { name: 'Caramelized Onions', egp: 20, grams: 30, kcal: 45, photo: smokyPhoto, focus: '100% 49%', zoom: 4.5 },
  { name: 'House Pickles', egp: 15, grams: 20, kcal: 5, photo: classicPhoto, focus: '82% 46%', zoom: 5.5 },
  { name: 'Jalapeños', egp: 15, grams: 15, kcal: 5, photo: doublePhoto, focus: '73% 38%', zoom: 4.7 },
  { name: 'Extra Aged Cheddar', egp: 25, grams: 25, kcal: 100, photo: doublePhoto, focus: '74% 51%', zoom: 4.5 },
  { name: 'Truffle Mayo', egp: 25, grams: 20, kcal: 135, photo: detailsPhoto, focus: '15% 56%', zoom: 3.2 },
];

export function SectionHeader({ index, id, title, className = '' }) {
  return (
    <div className={`hud-heading ${className}`}>
      <span className="hud-index" aria-hidden="true">// {index}.</span>
      <h2 className="display" id={id}>{title}</h2>
    </div>
  );
}

function BuildPreview({ base, selected, addToOrder }) {
  const grams = base.grams + bun.grams + selected.reduce((sum, topping) => sum + topping.grams, 0);
  const kcal = base.kcal + bun.kcal + selected.reduce((sum, topping) => sum + topping.kcal, 0);

  return (
    <div className="hud-panel build-preview">
      <div className="preview-frame">
        <img src={base.photo} alt="" width="1536" height="1024" loading="lazy" decoding="async" />
      </div>
      <div className="preview-details" aria-live="polite" aria-atomic="true">
        <div className="preview-heading">
          <h3 className="preview-name">{base.name} Smash</h3>
          <p className="preview-total">{formatPrice(burgerPrice(base, selected))}</p>
        </div>
        {selected.length ? (
          <ul className="preview-toppings" aria-label="Selected toppings">
            {selected.map(({ name }) => <li key={name}>{name}</li>)}
          </ul>
        ) : <p className="preview-note">No toppings selected</p>}
        <dl className="preview-stats">
          <div><dt>Total weight</dt><dd>{grams} g</dd></div>
          <div><dt>Calories</dt><dd>{wholeNumber.format(kcal)} kcal</dd></div>
        </dl>
      </div>
      <p className="preview-note">Illustrative photos. Weight and calories are estimates.</p>
      <button className="hud-button custom-order" type="button" onClick={() => addToOrder(base, selected)}>
        Add custom burger to order
      </button>
    </div>
  );
}

function OrderDraft({ draft, removeFromOrder }) {
  const total = draft.reduce((sum, item) => sum + item.total, 0);
  return (
    <div className="hud-panel draft-panel">
      <p className="draft-heading" role="status">
        <span>Order draft · {draft.length} {draft.length === 1 ? 'item' : 'items'}</span>
        <span className="hud-price">{formatPrice(total)}</span>
      </p>
      {draft.length > 0 && (
        <ul className="draft-items">
          {draft.map(({ id, burger, extras, total: itemTotal }) => (
            <li key={id}>
              <span>{burger.name}{extras.length > 0 && <small>{extras.map(({ name }) => name).join(', ')}</small>}</span>
              <span className="hud-price">{formatPrice(itemTotal)}</span>
              <button type="button" className="draft-remove" aria-label={`Remove ${burger.name}`} onClick={() => removeFromOrder(id)}>×</button>
            </li>
          ))}
        </ul>
      )}
      <p className="preview-note">Concept prices. This draft is local to this page.</p>
    </div>
  );
}

export function BuildSmash({ draft, addToOrder, removeFromOrder }) {
  const [base, setBase] = useState(bases[0]);
  const [selected, setSelected] = useState([]);

  function toggleTopping(topping) {
    setSelected((current) => current.includes(topping)
      ? current.filter((entry) => entry !== topping)
      : [...current, topping]);
  }

  return (
    <section className="hud-section" id="build" aria-labelledby="builder-title">
      <div className="wrap">
        <SectionHeader index="02" id="builder-title" title="Build your smash" />
        <div className="hud-split">
          <div className="hud-panel builder-options">
            <fieldset>
              <legend><span>Step 01 //</span> Pick your base</legend>
              <div className="base-options">
                {bases.map((burger) => (
                  <label className="hud-choice" key={burger.name}>
                    <input type="radio" name="smash-base" checked={burger === base} onChange={() => setBase(burger)} />
                    <strong>{burger.name}</strong>
                    <span className="base-weight">{burger.grams}g</span>
                    <span className="hud-price">{formatPrice(burger.egp)}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend><span>Step 02 //</span> Pick your toppings</legend>
              <div className="topping-grid">
                {toppings.map((topping) => (
                  <button type="button" className="hud-choice topping-tile" key={topping.name}
                    aria-pressed={selected.includes(topping)} onClick={() => toggleTopping(topping)}>
                    <span className="topping-photo">
                      <img src={topping.photo} alt="" loading="lazy" decoding="async"
                        style={{ transform: `scale(${topping.zoom})`, transformOrigin: topping.focus }} />
                    </span>
                    <span>{topping.name}</span>
                    <span className="hud-price">+{formatPrice(topping.egp)}</span>
                  </button>
                ))}
              </div>
            </fieldset>
          </div>
          <BuildPreview base={base} selected={selected} addToOrder={addToOrder} />
        </div>
        <OrderDraft draft={draft} removeFromOrder={removeFromOrder} />
      </div>
    </section>
  );
}

const monthLabel = new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric' });
const dateLabel = new Intl.DateTimeFormat('en', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const slots = Array.from({ length: 12 }, (_, index) => `${18 + Math.floor(index / 2)}:${index % 2 ? '30' : '00'}`);
const cairoCalendar = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Africa/Cairo', year: 'numeric', month: 'numeric', day: 'numeric',
});

function cairoToday() {
  const parts = Object.fromEntries(cairoCalendar.formatToParts().map(({ type, value }) => [type, value]));
  return new Date(Number(parts.year), Number(parts.month) - 1, Number(parts.day));
}

function calendarDays(month) {
  const year = month.getFullYear();
  const index = month.getMonth();
  const start = (month.getDay() + 6) % 7;
  const count = new Date(year, index + 1, 0).getDate();
  return Array.from({ length: start + count }, (_, cell) => cell < start ? null : new Date(year, index, cell - start + 1));
}

export function ReservationPreview() {
  const [today] = useState(cairoToday);
  const [month, setMonth] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));
  const [selection, setSelection] = useState({ date: today, time: '', guests: 2, confirmed: false });
  const { date, time, guests, confirmed } = selection;
  const firstMonth = month.getFullYear() === today.getFullYear() && month.getMonth() === today.getMonth();

  function stepMonth(offset) {
    setMonth((value) => new Date(value.getFullYear(), value.getMonth() + offset, 1));
  }

  function selectReservation(change) {
    setSelection((current) => ({ ...current, ...change, confirmed: false }));
  }

  function confirmReservation(event) {
    event.preventDefault();
    if (time) setSelection((current) => ({ ...current, confirmed: true }));
  }

  return (
    <section className="hud-section reservation" id="reserve" aria-labelledby="reservation-title" data-reveal-section>
      <div className="wrap">
        <div className="reservation-heading" data-reveal>
          <h2 className="display" id="reservation-title">Reserve your smash</h2>
        </div>
        <form className="hud-split" onSubmit={confirmReservation}>
          <div className="hud-panel calendar">
            <div className="calendar-nav">
              <button type="button" aria-label="Previous month" disabled={firstMonth} onClick={() => stepMonth(-1)}><ChevronLeft size={18} aria-hidden="true" /></button>
              <p className="hud-label" aria-live="polite">{monthLabel.format(month)}</p>
              <button type="button" aria-label="Next month" onClick={() => stepMonth(1)}><ChevronRight size={18} aria-hidden="true" /></button>
            </div>
            <div className="calendar-grid" role="group" aria-label="Choose a date">
              {weekdays.map((day) => <span className="calendar-weekday" key={day} aria-hidden="true">{day}</span>)}
              {calendarDays(month).map((day, index) => day
                ? <button type="button" className="hud-choice calendar-day" key={day.getTime()} disabled={day < today}
                    aria-label={dateLabel.format(day)} aria-pressed={day.getTime() === date.getTime()}
                    onClick={() => selectReservation({ date: day, time: '' })}>{day.getDate()}</button>
                : <span key={`gap-${index}`} aria-hidden="true" />)}
            </div>
          </div>
          <div className="hud-panel reservation-options">
            <div className="reservation-label"><p className="hud-label">Choose a time</p><span className="hud-label">Cairo time</span></div>
            <div className="time-slots" role="group" aria-label="Choose a time">
              {slots.map((slot) => (
                <button type="button" className="hud-choice" key={slot} aria-pressed={time === slot} onClick={() => selectReservation({ time: slot })}>{slot}</button>
              ))}
            </div>
            <div className="reservation-label guest-picker" role="group" aria-label="Party size">
              <p className="hud-label">Guests</p>
              <div className="guest-counter">
                <button className="hud-choice" type="button" aria-label="Remove a guest" disabled={guests === 1}
                  onClick={() => selectReservation({ guests: guests - 1 })}><Minus size={16} aria-hidden="true" /></button>
                <span aria-live="polite">{guests}</span>
                <button className="hud-choice" type="button" aria-label="Add a guest"
                  onClick={() => selectReservation({ guests: guests + 1 })}><Plus size={16} aria-hidden="true" /></button>
              </div>
            </div>
            <p className="reservation-selection" role="status">
              {confirmed && <strong>Confirmed for this demo</strong>}
              {dateLabel.format(date)}{time && ` · ${time}`} · {guests} {guests === 1 ? 'guest' : 'guests'}
            </p>
            <button className="hud-button" type="submit" disabled={!time || confirmed}>
              {confirmed ? 'Reservation confirmed' : 'Confirm reservation'}
            </button>
            <p className="preview-note">Demo reservation. Your selection stays on this page.</p>
          </div>
        </form>
      </div>
    </section>
  );
}
