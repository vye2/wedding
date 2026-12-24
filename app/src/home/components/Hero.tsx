import { DATE_LINE, HERO, NAME_ORDER } from '../content'
import { ScriptNames } from '../../components/ScriptNames'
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

        {/* The names, hand-lettered (see ScriptNames). One line on a
            wide screen, one to a line on a phone. The heading still
            reads "Ashley & Victor" to a screen reader. */}
        <h1 className={s.names}>
          <ScriptNames order={NAME_ORDER} stackOnPhones />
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

