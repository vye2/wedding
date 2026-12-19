/* =====================================================================
   THE GUEST LIST — who is invited, and how many seats each invitation
   carries. The RSVP form searches this as a guest types their name, and
   the number beside the name they pick is the most people they can
   reply for.

   EVERY NAME BELOW IS A SAMPLE. Replace the whole table with the real
   list before this goes near a guest.

   THE NUMBER INCLUDES THE PERSON NAMED. 'Linh Tran': 2 is Linh and one
   other, not Linh and two others.

   THIS FILE SHIPS TO EVERY VISITOR. There is no server, so the table is
   compiled into the page's JavaScript and anyone who opens the bundle
   can read all of it. The search hides that a little — nothing is
   suggested until two letters are typed, and only a handful of matches
   show — but it is a courtesy, not a lock. Put nothing here that could
   not be read out at the reception.
   ===================================================================== */

export interface Invitation {
  /** The name as it appears in the dropdown and in the email. */
  name: string
  /** Seats saved for this invitation, including the person named. */
  seats: number
}

const SEATS_BY_NAME: Record<string, number> = {
  /* FOR TESTING THE LIVE FORM. Type "test" in the RSVP search to find
     it. A reply to it arrives like any other, with this name in the
     subject. Remove it before the invitations go out. */
  'Test Invitation': 3,
  'Linh Tran': 2,
  'Thảo Nguyễn': 1,
  'Minh Châu Đặng': 4,
  'Wei Zhang': 2,
  'Mei Lin Zhang': 1,
  'Daniel Okafor': 2,
  'Priya Raman': 1,
  'Sofia Marchetti': 3,
  'Tomás Rivera': 2,
  'Hannah Lindqvist': 1,
  'Kenji Watanabe': 4,
  'Amara Osei': 5,
}

/** Letters typed before anything is suggested. See the note above. */
export const MIN_QUERY = 2

/** How many matches the dropdown shows at once. */
const MAX_MATCHES = 6

/** Reduce a name to what a guest would plausibly type for it: lower
 *  case, no accents, no punctuation. "Nguyễn" has to be findable as
 *  "nguyen" — half of one family's names carry marks that most phone
 *  keyboards make a chore.
 *
 *  đ is handled by hand because it is a letter in its own right, not a
 *  d with a mark on it, so Unicode decomposition leaves it alone. */
function fold(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/đ/g, 'd')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
}

interface Entry {
  invitation: Invitation
  folded: string
  words: string[]
}

const ENTRIES: Entry[] = Object.entries(SEATS_BY_NAME)
  .map(([name, seats]) => {
    const folded = fold(name)
    return {
      // A hand-edited table will one day say 0 or 2.5. An invitation is
      // always at least the person it names.
      invitation: { name, seats: Math.max(1, Math.floor(seats)) },
      folded,
      words: folded.split(' '),
    }
  })
  .sort((a, b) => a.folded.localeCompare(b.folded))

const BY_FOLDED_NAME = new Map(ENTRIES.map((entry) => [entry.folded, entry.invitation]))

/** True once enough has been typed for the search to answer. */
export function isSearchable(query: string): boolean {
  return fold(query).replace(/ /g, '').length >= MIN_QUERY
}

/** The invitations a partly-typed name could mean.
 *
 *  Every word typed has to start some word of the name, in any order —
 *  so "tran", "li tr" and "tran linh" all find Linh Tran. Names that
 *  begin with what was typed come first. */
export function searchInvitations(query: string): Invitation[] {
  if (!isSearchable(query)) return []

  const folded = fold(query)
  const typed = folded.split(' ')
  const startsWithQuery = (entry: Entry) => (entry.folded.startsWith(folded) ? 0 : 1)

  return ENTRIES.filter((entry) =>
    typed.every((part) => entry.words.some((word) => word.startsWith(part))),
  )
    .sort((a, b) => startsWithQuery(a) - startsWithQuery(b))
    .slice(0, MAX_MATCHES)
    .map((entry) => entry.invitation)
}

/** The invitation for a name typed out in full, if there is one. */
export function findInvitation(name: string): Invitation | null {
  return BY_FOLDED_NAME.get(fold(name)) ?? null
}
