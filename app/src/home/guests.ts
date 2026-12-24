/* =====================================================================
   THE GUEST LIST — who is invited, and how many seats each invitation
   carries. The RSVP form searches this as a guest types their name, and
   the number beside the name they pick is the most people they can
   reply for.

   EACH NAME IS AS WRITTEN ON THE ENVELOPE, so a guest finds the name
   they are holding. Immediate family are not listed: they don't RSVP.

   THE NUMBER IS EVERYONE THE INVITATION COVERS. 'Ong Ba Linh': 2 is the
   two of them; 'Annie Do and Family': 4 is Annie and three others.

   EVERY NAME MUST BE DIFFERENT. Two invitations with the same name
   can't be told apart in the search, and the second would replace the
   first. Two families who share a name need something extra on one.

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
  'Ong Hai and Family': 3,
  'Ba Ha': 1,
  'Bac Tri': 1,
  'Bac Phuong and Mandy Nguyen': 2,
  'Khani Choi': 1,
  'Karly Nguyen and Teela Huff': 2,
  'Ong Ba Linh': 2,
  'Annie Do and Family': 4,
  'Amy Do': 1,
  'Michelle Do and Family': 4,
  'Nicole Do and Mark Lewis': 2,
  'Ong Ba Nguyet': 2,
  'Nancy Nguyen and Family': 5,
  'Kathy Nguyen and Family': 5,
  'Jenny Nguyen and Family': 4,
  'Ong Ba Ly and Family': 5,
  'Ong Trung': 1,
  'Co Thuy and Family': 4,
  'Jennifer Le and Jimmy Le': 3,
  'Bac Thai': 2,
  'Tien and Dennis Dillard': 2,
  'Chu Nghia': 1,
  'Ong Ba Huong': 2,
  'Ong Ba Huan': 2,
  'Kendrick Do, Nicole Masuoka and Emmett': 3,
  'Jeffrey Do, Samantha Ho and Abigail': 3,
  'Ong Ba Hieu': 2,
  'Phu Le and Family': 4,
  'Ngau Doan': 2,
  'Ong Ba My and Family': 4,
  'Chu Trong and Family': 3,
  'Kyle and Amy Nguyen': 2,
  'Chu Hieu': 2,
  'Ong Bo & Family': 5,
  'Ong Kai': 2,
  'Ong Ba Triem': 2,
  'Ba Trang': 1,
  'Toan Nguyen & Family': 3,
  'Thien Nguyen & Family': 4,
  'Thuan Nguyen & Family': 3,
  'Truong Nguyen': 4,
  'Ba Hai': 1,
  'John Cooney & Family': 4,
  'Ong Sa & Family': 5,
  'Ba Lien': 1,
  'Hung Lu': 2,
  'Vinh Lu': 2,
  'Tan Lu': 2,
  'Ba Ba, Ba Ut': 2,
  'Ba Tre & Family': 4,
  'Caitlin & Derek': 2,
  'Vivian & Lara': 2,
  'Mai Huynh & Nam Tran': 2,
  'Tony Huynh & Family': 4,
  'Ba Noi & Stephanie': 2,
  'Bac Cong & Family': 6,
  'Anh Bi & Family': 3,
  'Bac Trang & Family': 3,
  'Ty & Family': 4,
  'Be & Family': 3,
  'Chi Giang & Family': 4,
  'Giang & Hanthi & Family': 4,
  'Bac Thu': 1,
  'Bac Minh, Bac Cuc': 2,
  'Ba Ngoai & Cau Thuc': 2,
  'Tiffany': 1,
  'Brina, Kevin': 2,
  'Sarah Zhou': 1,
  'Andy Tsoi': 1,
  'Leon Ngo': 1,
  'Raymond Cheung & Jade': 2,
  'Yeji, Owen Gio': 3,
  'Sonia Kris': 2,
  'Andrew Huang': 1,
  'Jacky & Kiki': 2,
  'Henry Li & Ivy': 2,
  'Kelvin Lee': 1,
  'Creon & Tamy': 2,
  'Alex Ye': 1,
  'Justin Lee': 1,
  'Ong Ba Ha': 2,
  'Bác Lan, Tước': 3,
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
