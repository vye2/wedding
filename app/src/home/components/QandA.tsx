import type { CSSProperties } from 'react'
import { NAMES, QA } from '../content'
import { Photo } from './Photo'
import { SectionHead } from './SectionHead'
import s from './QandA.module.css'

/* =====================================================================
   THE Q&A — the page's signature, and the reason the thread exists.

   Each question is asked once, down the middle. Then the answer comes
   in one of two shapes:

   - ONE EACH. The two answers hang off the thread on opposite sides:
     Ashley always left, Victor always right, so after the first such
     question you stop reading the labels and just know whose voice
     you're in. The second answer is nudged down the page rather than
     set level with the first. Two blocks at the same height read as a
     comparison table; staggered, they read as a reply.

   - TOGETHER. One answer from both of them, centred ON the thread under
     its question — the two voices as one.

   A question can also carry photographs, shown under its answers: the
   proposal has the two that were taken of it. Like the band higher up
   the page, they keep their own shapes and share one height.

   NOT an accordion. These are meant to be read straight through, and
   hiding seven of them behind a click would be hiding the one part of
   the page that isn't logistics.
   ===================================================================== */
export function QandA() {
  return (
    <section className={s.section} id="qa" aria-labelledby="qa-title" data-thread="strong">
      <div className="wrap">
        <SectionHead eyebrow={QA.eyebrow} title={QA.title} titleId="qa-title" />

        <ol className={s.list}>
          {QA.questions.map((item) => (
            <li className={s.item} key={item.q} data-reveal>
              <h3 className={s.q}>{item.q}</h3>

              <div className={s.answers}>
                {'both' in item ? (
                  <Answer who={QA.bothLabel} side="both" text={item.both} />
                ) : (
                  <>
                    <Answer who={NAMES.first} side="first" text={item.first} />
                    <Answer who={NAMES.second} side="second" text={item.second} />
                  </>
                )}
              </div>

              {item.photos ? (
                <figure className={s.photos}>
                  <div className={s.shots}>
                    {item.photos.map((photo) => (
                      <div
                        className={s.shot}
                        key={photo.file}
                        style={{ '--ratio': photo.width / photo.height } as CSSProperties}
                      >
                        <Photo
                          photo={photo}
                          className={s.img}
                          sizes={
                            photo.width > photo.height
                              ? '(max-width: 36rem) 90vw, (max-width: 62rem) 45vw, 26rem'
                              : '(max-width: 36rem) 90vw, (max-width: 62rem) 34vw, 20rem'
                          }
                        />
                      </div>
                    ))}
                  </div>
                  {item.photosCaption ? (
                    <figcaption className={s.caption}>{item.photosCaption}</figcaption>
                  ) : null}
                </figure>
              ) : null}
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

function Answer({ who, side, text }: { who: string; side: 'first' | 'second' | 'both'; text: string }) {
  return (
    <div className={s.answer} data-side={side}>
      <span className={s.knot} aria-hidden="true" />
      {/* The name is the label, so it's the utility face; the answer is a
          voice, so it's the serif. */}
      <p className={s.who}>{who}</p>
      <p className={s.text}>{text}</p>
    </div>
  )
}
