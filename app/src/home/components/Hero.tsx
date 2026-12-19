import { DATE_LINE, HERO, NAMES } from '../content'
import s from './Hero.module.css'

/* =====================================================================
   THE HERO — typographic, not photographic.

   The save-the-date already delivers the photograph and the countdown;
   repeating either here would be a rerun. What this page opens with
   instead is the two names, large, and the shape of the day in one
   sentence under them. A guest who reads nothing else knows there are
   two parts to the Saturday.
   ===================================================================== */
export function Hero() {
  return (
    <header className={s.hero} data-thread>
      <div className={`wrap ${s.inner}`}>
        <p className={s.date}>{DATE_LINE}</p>

        {/* Each name is its own piece so a phone can set them on separate
            lines (see the stylesheet). The spaces are real ones, so the
            heading reads "Ashley & Victor" to a screen reader and when
            copied, whatever the layout does. */}
        <h1 className={s.names}>
          <span className={s.name}>{NAMES.first}</span>{' '}
          <span className={s.amp}>&amp;</span>{' '}
          <span className={s.name}>{NAMES.second}</span>
        </h1>

        <p className={s.line}>{HERO.line}</p>
        <p className={s.sub}>{HERO.sub}</p>

        {/* A guest who arrives already knowing the details — the
            invitation is on the fridge — has come here to do one thing.
            This is that thing, before the scroll. A link, not a button:
            it goes somewhere, and it should work as an address too. */}
        <a className={s.cta} href="#rsvp">{HERO.cta}</a>
      </div>
    </header>
  )
}

