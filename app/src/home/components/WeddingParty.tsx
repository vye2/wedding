import { PARTY, type PartyMember } from '../content'
import { Photo } from './Photo'
import { SectionHead } from './SectionHead'
import s from './WeddingParty.module.css'

/* =====================================================================
   THE WEDDING PARTY — a polaroid for each friend standing up with us,
   their name written under the photo like the save-the-date's. The bridal party first, then the groom's, each
   under its own label on the thread.

   Four across on a wide screen, so the thread runs down the gap in the
   middle of each row; two across on a phone, beside the thread at the
   left. Someone without a photo yet gets a placeholder from
   PARTY.placeholders: an emoji on a tinted square, with an excuse.
   ===================================================================== */
export function WeddingParty() {
  // Numbered across both sides, so the two halves don't repeat the same
  // jokes in the same order.
  let next = 0

  return (
    <section className={s.section} id="party" aria-labelledby="party-title" data-thread>
      <div className="wrap">
        <SectionHead eyebrow={PARTY.eyebrow} title={PARTY.title} titleId="party-title" intro={PARTY.intro} />

        {PARTY.sides.map((side) => (
          <div className={s.side} key={side.label}>
            <h3 className={s.label}>{side.label}</h3>
            <ul className={s.grid}>
              {side.members.map((member) => (
                <Person key={member.name} member={member} placeholder={next++} />
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}

function Person({ member, placeholder }: { member: PartyMember; placeholder: number }) {
  const stand = PARTY.placeholders[placeholder % PARTY.placeholders.length]

  return (
    <li className={s.person} data-reveal>
      {/* A polaroid, like the save-the-date's: the photo in an even band
          of card stock, and the name written in the deeper band below. */}
      <figure className={s.polaroid}>
        {member.photo ? (
          <Photo
            photo={member.photo}
            className={s.photo}
            sizes="(max-width: 40rem) 40vw, (max-width: 62rem) 26vw, 12rem"
          />
        ) : (
          <div
            className={s.placeholder}
            data-tint={placeholder % 4}
            role="img"
            aria-label={PARTY.placeholderLabel(member.name)}
            title={PARTY.placeholderLabel(member.name)}
          >
            <span className={s.emoji} aria-hidden="true">{stand?.emoji}</span>
            <span className={s.excuse} aria-hidden="true">{stand?.caption}</span>
          </div>
        )}
        <figcaption className={s.name}>{member.name}</figcaption>
      </figure>
      {member.role ? <p className={s.role}>{member.role}</p> : null}
    </li>
  )
}
