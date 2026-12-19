import { PHOTOS } from '../content'
import { Photo } from './Photo'
import s from './PhotoLead.module.css'

/* One photograph, directly above the RSVP form. She is looking back over
   her shoulder and leading him on by the hand — which is, more or less,
   the question the form is about to ask. It also breaks up the two most
   wordy stretches of the page, the practical answers and the form. */
export function PhotoLead() {
  return (
    <section className={s.section} aria-label="A photograph of the two of us" data-thread>
      <div className="wrap">
        <div className={s.plate} data-reveal>
          <Photo photo={PHOTOS.invite} className={s.img} sizes="(max-width: 62rem) 90vw, 58rem" />
        </div>
      </div>
    </section>
  )
}
