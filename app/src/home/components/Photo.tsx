import type { Photo as PhotoData } from '../content'

/** Raise this when a photograph is replaced under the same name, so no
 *  browser goes on showing the old one. */
const VERSION = 1

const address = (file: string, width: number, type: 'webp' | 'jpg') =>
  `/assets/photos/${file}-${width}.${type}?v=${VERSION}`

export interface PhotoProps {
  photo: PhotoData
  /** How wide the picture is drawn, as a `sizes` attribute. It is what
   *  lets a phone fetch the small file and a large screen the large one. */
  sizes: string
  /** `undefined` is spelled out because exactOptionalPropertyTypes is on,
   *  and a CSS Module lookup is always `string | undefined`. */
  className?: string | undefined
}

/* One photograph. WebP at whichever of its widths fits, with a small
   JPEG for a browser that cannot show WebP. Its width and height are on
   the element, so the page holds its space before the file arrives and
   nothing jumps; and it is only fetched as a guest scrolls near it. */
export function Photo({ photo, sizes, className }: PhotoProps) {
  return (
    <picture>
      <source
        type="image/webp"
        srcSet={photo.widths.map((width) => `${address(photo.file, width, 'webp')} ${width}w`).join(', ')}
        sizes={sizes}
      />
      <img
        className={className}
        src={address(photo.file, photo.widths[0], 'jpg')}
        alt={photo.alt}
        width={photo.width}
        height={photo.height}
        loading="lazy"
        decoding="async"
      />
    </picture>
  )
}
