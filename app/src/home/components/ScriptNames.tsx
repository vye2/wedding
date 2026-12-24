import ashley from '../names/ashley.svg?raw'
import amp from '../names/amp.svg?raw'
import victor from '../names/victor.svg?raw'
import { NAMES } from '../content'
import s from './ScriptNames.module.css'

/* =====================================================================
   THE TWO NAMES, hand-lettered — traced from the couple's own artwork
   into outlines, so they stay sharp at any size and take the page's
   colours: the names in ink, the "&" in the thread's red.

   The two names were drawn at one scale, so they are framed alike: each
   SVG is the same height, with its baseline at the same point in the
   frame. Drawn at one height, they line up letter for letter.

   The size comes from --names-h on whoever uses this (the height of one
   name's frame), and `stackOnPhones` sets them one above the other on
   a phone, where one line would make them tiny. Screen readers hear the
   plain text instead.
   ===================================================================== */
export interface ScriptNamesProps {
  /** Set the names one to a line on a phone (36rem and narrower). */
  stackOnPhones?: boolean
  className?: string | undefined
}

export function ScriptNames({ stackOnPhones = false, className }: ScriptNamesProps) {
  return (
    <span className={`${s.names} ${className ?? ''}`} data-stack={stackOnPhones || undefined}>
      <span className={s.text}>{`${NAMES.first} & ${NAMES.second}`}</span>
      <span className={`${s.name} ${s.first}`} aria-hidden="true" dangerouslySetInnerHTML={{ __html: ashley }} />
      <span className={s.amp} aria-hidden="true" dangerouslySetInnerHTML={{ __html: amp }} />
      <span className={`${s.name} ${s.second}`} aria-hidden="true" dangerouslySetInnerHTML={{ __html: victor }} />
    </span>
  )
}
