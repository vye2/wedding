import { CONFIG } from '../../config'
import { DATE_LINE, FOOTER, NAMES } from '../content'
import s from './SiteFooter.module.css'

/* Where the thread ends. The footer deliberately does NOT carry
   `data-thread`: the line stops at its top edge, above the two names. */
export function SiteFooter() {
  return (
    <footer className={s.footer}>
      <div className={`wrap ${s.inner}`}>
        <p className={s.names}>
          {NAMES.first} <span className={s.amp}>&amp;</span> {NAMES.second}
        </p>

        <p className={s.date}>{DATE_LINE}</p>

        <p className={s.note}>{FOOTER.note}</p>

        <p className={s.tag}>{CONFIG.hashtag}</p>

        <a className={s.link} href={FOOTER.stdHref}>{FOOTER.stdLabel}</a>
      </div>
    </footer>
  )
}
