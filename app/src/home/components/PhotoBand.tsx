import type { CSSProperties } from 'react'
import { PHOTOS } from '../content'
import { Photo } from './Photo'
import s from './PhotoBand.module.css'

/* A breath between the schedule and the rest of the page: the two of
   them, three times.

   The pictures are different shapes — two upright, one wide — and they
   are shown whole, side by side, at ONE height. Each frame's share of
   the row is its own width ÷ height (`--ratio`), which is exactly what
   makes the heights come out equal; nothing is cropped to fit a grid.

   The band is allowed to be wider than the text column. Photographs
   want the room, and words do not. */
export function PhotoBand() {
  return (
    <section className={s.section} aria-label="Photographs of the two of us" data-thread>
      <ul className={s.band}>
        {PHOTOS.band.map((photo) => {
          const wide = photo.width > photo.height
          return (
            <li
              className={s.frame}
              key={photo.file}
              style={{ '--ratio': photo.width / photo.height } as CSSProperties}
              data-shape={wide ? 'wide' : 'tall'}
              data-reveal
            >
              <Photo
                photo={photo}
                className={s.img}
                sizes={wide ? '(max-width: 62rem) 90vw, 46vw' : '(max-width: 62rem) 45vw, 25vw'}
              />
            </li>
          )
        })}
      </ul>
    </section>
  )
}
