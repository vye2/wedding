import { KNOW, TRAVEL } from '../content'
import { stayMap } from '../stay22'
import { SectionHead } from './SectionHead'
import s from './GoodToKnow.module.css'

/* =====================================================================
   THE PRACTICAL FAQ — deliberately the opposite of the Q&A above it.

   Native <details>/<summary>, so it works before the JavaScript loads,
   opens with a keyboard for free, and is findable by the browser's own
   find-in-page in supporting engines. Answers are set in the utility
   face: this is the section people scan for a fact, not one they read.

   "Where should I stay?" is answered with the live map of hotels under
   its words. A closed <details> doesn't load what's inside it, so the
   map is only fetched when a guest opens the question. With no Stay22
   ID there is no map, and the question is left out.
   ===================================================================== */
export function GoodToKnow() {
  const map = stayMap()
  const items = KNOW.items.filter((item) => !item.hotels || map)

  return (
    <section className={s.section} id="know" aria-labelledby="know-title" data-thread>
      <div className="wrap">
        <SectionHead eyebrow={KNOW.eyebrow} title={KNOW.title} titleId="know-title" />

        <div className={s.list} data-reveal>
          {items.map((item) => (
            <details className={s.item} key={item.q}>
              <summary className={s.q}>
                <span className={s.qText}>{item.q}</span>
                <span className={s.mark} aria-hidden="true" />
              </summary>
              <p className={s.a}>{item.a}</p>

              {item.hotels && map ? (
                <div className={s.hotels}>
                  {/* Never built: the demo ID is only ever used under `npm run dev`. */}
                  {import.meta.env.DEV && map.preview ? (
                    <p className={s.preview}>
                      Preview only. This map is using Stay22’s demo ID. It will not appear on the
                      live site until your own free ID is set as STAY22.aid in content.ts.
                    </p>
                  ) : null}

                  {/* Sandboxed so it can open a booking site in a new tab
                      but can never take this page somewhere else. */}
                  <iframe
                    className={s.frame}
                    src={map.src}
                    title={TRAVEL.frameTitle}
                    loading="lazy"
                    sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-forms"
                  />
                  <p className={s.note}>{TRAVEL.note}</p>
                </div>
              ) : null}
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
