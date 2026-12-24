import ashley from '../names/ashley.svg?raw'
import amp from '../names/amp.svg?raw'
import victor from '../names/victor.svg?raw'
import s from './ScriptNames.module.css'

/** The names there is lettering for. Any other name is shown as text. */
const LETTERING: Record<string, string> = { Ashley: ashley, Victor: victor }

/* =====================================================================
   THE TWO NAMES, hand-lettered — traced from the couple's own artwork
   into outlines, so they stay sharp at any size and take the page's
   colours: the names in ink, the "&" in the thread's red.

   The two names were drawn at one scale, so they are framed alike: each
   SVG is the same height, with its baseline at the same point in the
   frame. Drawn at one height, they line up letter for letter.

   Used by the main page (Ashley first) and the save-the-date card
   (Victor first). The size comes from --names-h on whoever uses this
   (the height of one name's frame), and `stackOnPhones` sets them one
   above the other on a phone, where one line would make them tiny.
   Screen readers hear the plain text instead.
   ===================================================================== */
export interface ScriptNamesProps {
  /** The two names, in order. */
  order: readonly [string, string]
  /** Set the names one to a line on a phone (36rem and narrower). */
  stackOnPhones?: boolean
  className?: string | undefined
}

export function ScriptNames({ order, stackOnPhones = false, className }: ScriptNamesProps) {
  const [one, two] = order
  const first = LETTERING[one]
  const second = LETTERING[two]

  // A name with no lettering (the save-the-date's names are settings, and
  // could change): fall back to the plain text, in the page's script font.
  if (!first || !second) {
    return <span className={`${s.fallback} ${className ?? ''}`}>{`${one} & ${two}`}</span>
  }
  return (
    <span className={`${s.names} ${className ?? ''}`} data-stack={stackOnPhones || undefined}>
      <span className={s.text}>{`${one} & ${two}`}</span>
      <span className={`${s.name} ${s.first}`} data-name={one} aria-hidden="true" dangerouslySetInnerHTML={{ __html: first }} />
      <span className={s.amp} aria-hidden="true" dangerouslySetInnerHTML={{ __html: amp }} />
      <span className={`${s.name} ${s.second}`} data-name={two} aria-hidden="true" dangerouslySetInnerHTML={{ __html: second }} />
    </span>
  )
}
