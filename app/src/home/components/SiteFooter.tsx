import { DATE_LINE, FOOTER, NAME_ORDER } from '../content'
import { ScriptNames } from '../../components/ScriptNames'
import s from './SiteFooter.module.css'

/* Where the thread ends. The footer deliberately does NOT carry
   `data-thread`: the line stops at its top edge, above the two names. */
export function SiteFooter() {
  return (
    <footer className={s.footer}>
      <div className={`wrap ${s.inner}`}>
        <p className={s.names}>
          <ScriptNames order={NAME_ORDER} />
        </p>

        <p className={s.date}>{DATE_LINE}</p>

        <p className={s.note}>{FOOTER.note}</p>

        <a className={s.link} href={FOOTER.stdHref}>{FOOTER.stdLabel}</a>
      </div>
    </footer>
  )
}
