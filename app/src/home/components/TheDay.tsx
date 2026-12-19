import { DAY, mapLink } from '../content'
import { SectionHead } from './SectionHead'
import s from './TheDay.module.css'

/* =====================================================================
   THE DAY — organised by PLACE, not by a bare list of times.

   A guest's real question isn't "what happens at half past eleven", it's
   "where am I meant to be, and when". So the venue is the heading, its
   address sits directly under it, and the time is the label under that.
   Each card ends in a link that opens the venue in a map, because the
   two are in different cities and nobody should have to retype an
   address into a phone in a car park. The link is the whole of the map:
   there is no map drawn on the page.

   The two cards sit SIDE BY SIDE on a wide screen, the ceremony on the
   left of the thread and the reception on the right, each set towards
   the line — the morning and the evening of one day, read across. On a
   narrow screen they stack beside the thread, in order.
   ===================================================================== */
export function TheDay() {
  return (
    <section className={s.section} id="day" aria-labelledby="day-title" data-thread>
      <div className="wrap">
        <SectionHead eyebrow={DAY.eyebrow} title={DAY.title} titleId="day-title" intro={DAY.intro} />

        <ol className={s.list}>
          {DAY.movements.map((m) => (
            <li className={s.item} key={m.place} data-reveal>
              <span className={s.knot} aria-hidden="true" />

              <article className={s.card}>
                <p className={s.place}>{m.place}</p>
                <p className={s.address}>{m.address}</p>

                <p className={s.time}>
                  <span className={s.timeMain}>{m.time}</span>
                  {m.timeNote ? <span className={s.timeNote}>{m.timeNote}</span> : null}
                </p>

                <h3 className={s.title}>{m.title}</h3>
                <p className={s.body}>{m.body}</p>

                {/* Leaves the page, so it opens beside it: a guest midway
                    through the RSVP form shouldn't lose it to a map. The
                    name says where it goes and that it opens a new tab. */}
                <a
                  className={s.map}
                  href={mapLink(m.place, m.address)}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${DAY.mapLabel}: ${m.place} (opens in a new tab)`}
                >
                  {DAY.mapLabel}
                </a>
              </article>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
