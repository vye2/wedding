/* =====================================================================
   Every word on the main page, in one file.

   WHAT IS REAL AND WHAT ISN'T YET. The schedule and the two venues are
   real — given by the couple — and so are the Q&A (their own questions
   and answers, tightened) and the photographs. Where to stay is a live
   map of hotels inside the practical questions, not a list of ours (see
   STAY22). There is no registry: GIFTS asks
   anyone who wants to contribute to get in touch with the couple.

   There is no dress-code section and no "getting around" card: the
   couple took both out. Parking, rides and the drive between the venues
   are covered in the schedule and in KNOW.

   The tea ceremony is NOT on this page, on purpose: it is for the two
   families only, and the couple asked for it to be left out.

   The date is NOT repeated here. It comes from config.ts, the same
   source the save-the-date's countdown uses, and is formatted for
   display — so the two pages can't disagree about when the wedding is.
   ===================================================================== */

import { CONFIG, weddingDateParts } from '../config'

/* NOTE ON NAME ORDER: this page reads "Ashley & Victor" and the
   save-the-date reads "Victor & Ashley". That mismatch predates the
   rewrite — it was already the difference between index.html's <title>
   and the card's. Kept as found rather than silently picked; set both
   from here and config.ts when you decide which way round it goes. */
export const NAMES = { first: 'Ashley', second: 'Victor' } as const
/** The hand-lettered names, in this page's order (see ScriptNames). */
export const NAME_ORDER = [NAMES.first, NAMES.second] as const

const parts = weddingDateParts(CONFIG.weddingDate)

/** "Saturday · May 15 · 2027" — the hero's eyebrow. */
export const DATE_LINE = parts
  ? `${parts.weekday} · ${parts.month} ${parts.day} · ${parts.year}`
  : 'Date to be confirmed'

export interface NavItem {
  id: string
  label: string
}

export const NAV: NavItem[] = [
  { id: 'day', label: 'The day' },
  { id: 'qa', label: 'Q&A' },
  /* "Party", not "Wedding party": five links must fit across a phone. */
  { id: 'party', label: 'Party' },
  { id: 'know', label: 'Good to know' },
  { id: 'rsvp', label: 'RSVP' },
]

export const HERO = {
  /* A welcome under the names. The where and when are in the date line
     above it and in the schedule just below. */
  line: 'We can’t wait to celebrate with you.',
  sub: 'Scroll down for all the details.',
  /* The one thing the page asks of a guest, offered before the scroll.
     Same word as the nav link and the section it lands on. */
  cta: 'RSVP',
}

/** A link that opens a place in Google Maps, on whatever device the
 *  guest is holding. Name and address together, so it lands on the
 *  venue itself rather than on a pin in the road. */
export function mapLink(name: string, address: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${name}, ${address}`)}`
}

export interface Movement {
  /** The venue is the heading, because where to be is what a guest needs. */
  place: string
  address: string
  time: string
  timeNote?: string
  title: string
  body: string
}

export const DAY = {
  eyebrow: 'The day',
  title: 'Our wedding day',
  mapLabel: 'Open in Maps',
  movements: [
    {
      place: 'St. Francis of Assisi Parish',
      address: '5111 San Felipe Road, San Jose, CA 95135',
      time: '11:30 AM',
      timeNote: 'please arrive by 11:00',
      title: 'Ceremony',
      body:
        'The ceremony begins at 11:30 sharp, so please arrive 30 minutes early. The church has its own parking lot, with plenty of room.',
    },
    {
      place: 'Grand Harbor Restaurant',
      address: '1492 Old Bayshore Highway, Burlingame, CA 94010',
      time: '5:30 PM',
      timeNote: 'dinner at 6:30',
      title: 'Reception',
      body:
        'Guests arrive from 5:30 PM, and dinner is served at 6:30 PM, with dancing afterwards. If you plan to drink, please plan to rideshare or carpool.',
    },
  ] satisfies Movement[],
}

/* =====================================================================
   THE PHOTOGRAPHS — the couple's own.

   Each is a set of files in /assets/photos: `<file>-<width>.webp` at
   each width listed (smallest first), and `<file>-<smallest>.jpg` for a
   browser that cannot show WebP. They are web copies: resized, and with
   the camera's metadata (date, device, any location) removed. Keep that
   true of any photograph added here.

   `width` and `height` are the picture's shape. The page uses them to
   hold its space before the file arrives, and to set pictures of
   different shapes side by side at one height.

   WHERE EACH ONE GOES, AND WHY:
   - `band`     after the schedule — the two of them, before the page
                goes back to logistics.
   - (the proposal pair lives with its question, in QA below)
   - `invite`   directly above the RSVP form: she is looking back and
                leading him on, which is the question the form asks.
   ===================================================================== */
export interface Photo {
  file: string
  widths: [number, ...number[]]
  width: number
  height: number
  alt: string
}

export const PHOTOS = {
  band: [
    {
      file: 'garden-hands',
      widths: [600, 1200],
      width: 1200,
      height: 1500,
      alt: 'Ashley leading Victor by the hand across a garden lawn, looking back at him',
    },
    {
      file: 'garden-wall',
      widths: [800, 1600],
      width: 1600,
      height: 1067,
      alt: 'Ashley and Victor on a staircase beside an ivy-covered brick wall, looking at each other',
    },
    {
      file: 'garden-kiss',
      widths: [600, 1200],
      width: 1200,
      height: 1500,
      alt: 'Victor kissing Ashley’s forehead between two brick pillars, in sepia',
    },
  ] satisfies Photo[],

  invite: {
    file: 'garden-path',
    widths: [900, 1800],
    width: 1800,
    height: 1201,
    alt: 'Ashley smiling back over her shoulder as she leads Victor through a garden',
  } satisfies Photo,
}

/* WHERE TO STAY is one of the practical questions in KNOW: its answer
   is a few words and then the live map of hotels (see STAY22 below).
   There is no hotel block and no list of our own. The map itself is
   Stay22's: each hotel's photo and price are theirs. These are the
   words that go with the map. */
export const TRAVEL = {
  /* Says whose it is, because it is not ours and it leaves the page. */
  note:
    'The map, photos and prices come from Stay22, a hotel search service. Choosing a hotel there takes you to a booking site.',
  frameTitle: 'Map of hotels near Grand Harbor Restaurant, with photos and prices',
}

/* =====================================================================
   THE LIVE HOTEL MAP — Stay22 (stay22.com), a free embedded map that
   shows each nearby hotel's photo and its price for the wedding night.

   `aid` is the account's affiliate ID (hub.stay22.com). With it empty,
   the built site has no "Where should I stay?" question at all.

   A Stay22 ID is an affiliate ID: bookings made through the map can pay
   its owner a commission. If you take it, say so on the page.
   ===================================================================== */
export const STAY22 = {
  aid: 'victoryeme',
  /** What the map is centred on. Stay22's search does not recognise the
   *  restaurant's own address, nor its coordinates (tried December 2026,
   *  with this ID and with their demo one), so this is the hotel two
   *  blocks down the same street. The star below still marks the
   *  restaurant itself. */
  centre: '1333 Old Bayshore Hwy, Burlingame, CA 94010',
  /** The star: the reception, 1492 Old Bayshore Highway. */
  pin: { lat: 37.5982445, lng: -122.3642964, name: 'Grand Harbor Restaurant', desc: 'The reception' },
  /** Check-in is the wedding day; this many nights later is check-out. */
  nights: 1,
}

/** A question is answered either by each of them, or by both together.
 *  Either kind can carry photographs, shown under its answers. */
export type Question = (
  | { q: string; first: string; second: string }
  | { q: string; both: string }
) & { photos?: Photo[]; photosCaption?: string }

/* THE COUPLE'S OWN QUESTIONS AND ANSWERS (given December 2026), reworded
   to be short and quick: the facts and the jokes are theirs, the
   trimming is editorial. `first` is Ashley and `second` is Victor, as in
   NAMES; `both` is one answer from the two of them.

   Kept short on purpose — two or three sentences at most. The one long
   answer is Victor's account of the proposal, which is the story a
   guest came for. */
export const QA = {
  eyebrow: 'Q&A',
  title: 'A little about us',
  /** The label over an answer they gave together. */
  bothLabel: `${NAMES.first} & ${NAMES.second}`,
  questions: [
    {
      q: 'How did you two meet?',
      both:
        'It started with some messages online. We had a few mutuals, started messaging, and found out we had a lot in common. Eventually we met up, and the rest is history.',
    },
    {
      q: 'What was your best date?',
      both:
        'Year three. We rented the yellow GoCars and gave ourselves a tour of San Francisco. Pretty spontaneous, and a fun way to play tourist in a city we have been around our whole lives.',
    },
    {
      q: 'What was your favorite trip together?',
      both:
        'Asia, hands down. In 2025 we visited the villages in China where Victor’s parents grew up, then Shanghai, Hangzhou and Japan. Hangzhou is where Victor proposed.',
    },
    {
      q: 'How did the proposal go?',
      first: 'I was so nervous I said “sure.”',
      second:
        'Couldn’t have gone better. Just kidding. I proposed at West Lake in Hangzhou on October 26, 2025. It is the city’s most famous lake: beautiful, and very Instagram-worthy. Probably hundreds of strangers were watching with their phones out. Ashley was so nervous she said “sure.”',
      /* The moment itself, where the story is told, with the ring in the
         middle. */
      photos: [
        {
          file: 'proposal-ring',
          widths: [800, 1600],
          width: 1600,
          height: 1200,
          alt: 'Victor on one knee with the ring on a stone walkway at West Lake, Ashley smiling down at him, a pavilion on the water behind them',
        },
        /* The save-the-date's portrait, showing off the ring.
           Web copies of assets/portrait, metadata removed like the rest. */
        {
          file: 'ring-hands',
          widths: [600, 1200],
          width: 1200,
          height: 1200,
          alt: 'Ashley and Victor, arms wrapped together, her engagement ring on show',
        },
        {
          file: 'proposal-hand',
          widths: [600, 1200],
          width: 1200,
          height: 1600,
          alt: 'Victor on one knee holding Ashley’s hand in front of the pavilion at West Lake',
        },
      ],
      photosCaption: 'West Lake, Hangzhou · October 26, 2025',
    },
    {
      q: 'Describe your other half in three words.',
      first: 'Hardworking, patient, ADHD.',
      second: 'Caring, open-minded, silly.',
    },
    {
      q: 'What do you argue about most?',
      first: 'Listening ears not listening.',
      second: 'Attention paying not attentioning.',
    },
    {
      q: 'What’s your other half’s most useless talent?',
      first: 'He can clap obnoxiously loud.',
      second: 'She knows every lyric after a few listens.',
    },
  ] satisfies Question[],
}

export interface Faq {
  q: string
  /** An answer can link to a place on this page, written the way a
   *  note would be: [the words](#section-id). */
  a: string
  /** Shows the live map of hotels under the answer. The question is
   *  left out altogether when there is no map to show (see STAY22). */
  hotels?: true
}

/* =====================================================================
   THE WEDDING PARTY — the friends standing up with us. Bridesmaids
   first, then groomsmen, each in alphabetical order.

   A SQUARE PHOTO EACH. Until one is added, a person shows a placeholder:
   one of PARTY.placeholders, handed out in order, so the jokes don't
   repeat until there are more people than jokes. To add a photo:
   put a square picture in assets/photos/ as party-<name>-400.webp,
   -800.webp and -400.jpg (or -600.webp for a smaller original, passing
   600 as partyPhoto's third argument) (metadata removed, like the others), and give
   that person a `photo`:

     { name: 'Caitlin', photo: partyPhoto('caitlin', 'Caitlin, smiling') }

   `role` is optional, for "Maid of honor" or "Best man".
   ===================================================================== */
export interface PartyMember {
  name: string
  role?: string
  photo?: Photo
}

/** A square photo of one person in the wedding party: a 400 copy and a
 *  larger one, 800 unless the original was too small for that. */
export function partyPhoto(slug: string, alt: string, largest = 800): Photo {
  return { file: `party-${slug}`, widths: [400, largest], width: largest, height: largest, alt }
}

export const PARTY = {
  eyebrow: 'Wedding party',
  title: 'Meet the wedding party',
  intro: 'The friends standing beside us on the day.',
  sides: [
    {
      label: 'Bridesmaids',
      members: [
        { name: 'Caitlin', photo: partyPhoto('caitlin', 'Caitlin in a flowing cream top, standing in a narrow stone stairway') },
        { name: 'Kiki', photo: partyPhoto('kiki', 'Kiki holding a big bouquet at a flower market') },
        { name: 'Sabrina', photo: partyPhoto('sabrina', 'Sabrina smiling by a red railing in front of ferns') },
        { name: 'Sonia', photo: partyPhoto('sonia', 'Sonia smiling under a black umbrella on the Brooklyn Bridge') },
        { name: 'Tamy', photo: partyPhoto('tamy', 'Tamy in a pink áo dài, smiling and holding up a bottle', 780) },
        { name: 'Tiffany', photo: partyPhoto('tiffany', 'Tiffany smiling in the street under red lanterns at night') },
        { name: 'Vivian', photo: partyPhoto('vivian', 'Vivian looking back over her shoulder in a 49ers jacket on a city street at night') },
        { name: 'Yeji' },
      ],
    },
    {
      label: 'Groomsmen',
      members: [
        { name: 'Andrew' },
        { name: 'Creon', photo: partyPhoto('creon', 'Creon in a white jacket under pink blossoms and paper lanterns at night', 600) },
        { name: 'Henry', photo: partyPhoto('henry', 'Henry in a blue shirt, standing on a cobblestone city street', 760) },
        { name: 'Jacky', photo: partyPhoto('jacky', 'Jacky smiling on a riverboat deck with the city lit up behind him at night') },
        { name: 'Jin' },
        { name: 'Kelvin', photo: partyPhoto('kelvin', 'Kelvin leaning on a stone post in a garden') },
        { name: 'Kris', photo: partyPhoto('kris', 'Kris smiling in a grey suit') },
        { name: 'Owen', photo: partyPhoto('owen', 'Owen in a dark suit by a stone wall overlooking a golf course', 760) },
      ],
    },
  ] satisfies { label: string; members: PartyMember[] }[],
  /* Stand-ins until the real photos arrive. Each is an emoji drawn big
     on a tinted square, with a line of excuse under it. */
  placeholders: [
    { emoji: '🦩', caption: 'Still choosing a filter' },
    { emoji: '🦖', caption: 'Photo lost in 2014' },
    { emoji: '🐸', caption: 'It’s in the group chat somewhere' },
    { emoji: '🥔', caption: 'Camera shy' },
    { emoji: '🦦', caption: 'Taking a selfie any minute now' },
    { emoji: '🦆', caption: 'Still ironing the outfit' },
    { emoji: '🐧', caption: 'Practicing their good side' },
    { emoji: '🍕', caption: 'Out getting snacks' },
    { emoji: '🦄', caption: 'Refuses to be photographed' },
    { emoji: '🦥', caption: 'Uploading on dial-up' },
    { emoji: '🐝', caption: 'Too busy planning' },
    { emoji: '🐢', caption: 'On the way' },
    { emoji: '🥟', caption: 'Will send it tomorrow, probably' },
    { emoji: '🐻', caption: 'Hibernating' },
    { emoji: '🌮', caption: 'Photo pending approval' },
    { emoji: '🦍', caption: 'Rehearsing dance moves' },
  ],
  /** Read aloud in place of a placeholder, and its hover text. */
  placeholderLabel: (name: string) => `Photo of ${name} coming soon`,
}

export const KNOW = {
  eyebrow: 'Good to know',
  title: 'Questions you might have',
  items: [
    {
      q: 'How do I RSVP?',
      a: 'Use the [RSVP](#rsvp) form on this page. Find your name, tell us who is coming, and press send. One reply covers everyone on your invitation. The reply-by date is on your invitation.',
    },
    {
      q: 'Can I bring a guest?',
      a: 'Your invitation lists everyone we have reserved a seat for, and the RSVP form shows the same number. We are not able to add seats beyond that.',
    },
    {
      q: 'Are children welcome?',
      a: 'We love your little ones! Any children named on your invitation are warmly invited, and they will show up in the RSVP form too. Our space is limited, so we are only able to welcome the guests named on each invitation. Thank you so much for understanding.',
    },
    {
      q: 'What time should I arrive?',
      a: 'For the ceremony, please arrive at the church by 11:00 AM. It starts at 11:30 AM sharp. For the reception, guests arrive at the restaurant from 5:30 PM, and dinner is served at 6:30 PM.',
    },
    /* The distance is an estimate from the two addresses (San Jose to
       Burlingame, mostly on US-101). Check it against a map. */
    {
      q: 'How far apart are the two venues?',
      a: 'About 45 miles. The church is in San Jose and the restaurant is in Burlingame, so allow about an hour to drive.',
    },
    {
      q: 'Where should I stay?',
      a: 'Near the reception is easiest. The map shows hotels around Grand Harbor Restaurant, each with a photo and its price for Saturday night; the star marks the restaurant, and you can change the dates if you are staying longer. Please use it as a reference only, and book online yourself.',
      hotels: true,
    },
    {
      q: 'Where do I park?',
      a: 'There is plenty of parking at both the church and the restaurant. If you plan to drink at the reception, please use a rideshare or carpool.',
    },
    {
      q: 'What if I have a dietary restriction?',
      a: 'Please let us know in your RSVP. We will do our best to make sure there is something delicious for you, too.',
    },
    {
      q: 'What will the weather be like?',
      a: 'Warm in the afternoon and cold after sunset. Bring a jacket.',
    },
  ] satisfies Faq[],
}

/** Small numbers in words, the way the rest of the page writes them. */
function inWords(count: number): string {
  const words = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten']
  return words[count - 1] ?? String(count)
}

/** "Linh" / "Linh and Sam" / "Linh, Sam and Jo". */
function listed(names: string[]): string {
  if (names.length <= 1) return names[0] ?? ''
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`
}

/* THE FORM'S WORDS ARE PLAIN ON PURPOSE. Everywhere else on this page
   the copy can afford a turn of phrase, because nobody has to act on
   it. Here a guest is being asked to do something, in order, and every
   label is an instruction: say what to type, say what happens next. */
export const RSVP = {
  eyebrow: 'RSVP',
  title: 'Will you be joining us?',
  intro:
    'We would love to know if you can make it. It takes about a minute, and one reply covers everyone on your invitation.',

  done: 'Done',

  find: {
    title: 'Find your invitation',
    label: 'Your first or last name',
    placeholder: 'Start typing your name',
    hint: 'Type at least two letters, then choose your name from the list that appears.',
    listLabel: 'Matching invitations',
    notFound: (typed: string) => `No invitation found for “${typed}”.`,
    notFoundHelp:
      'Check the spelling, or try the name written on your envelope. Still stuck? Tell one of us and we will sort it out.',
    saved: (count: number) =>
      count === 1 ? 'We have saved a seat for you.' : `We have saved ${inWords(count)} seats for you.`,
    change: 'Not you? Change',
  },

  /* "I" for an invitation of one, "we" for more. A guest invited alone
     shouldn't have to answer for a "we" that isn't coming. */
  attendance: {
    title: 'Can you make it?',
    yes: (saved: number) => (saved === 1 ? 'Yes, I’ll be there' : 'Yes, we’ll be there'),
    no: (saved: number) => (saved === 1 ? 'No, I can’t make it' : 'No, we can’t make it'),
  },

  guests: {
    title: 'Who is coming?',
    count: 'How many of you are coming?',
    countHint: (saved: number) => `Choose up to ${inWords(saved)}.`,
    countMissing: 'Choose how many of you are coming.',
    name: (position: number) => `Guest ${position}`,
    namePlaceholder: 'Full name',
    namesMissing: 'Add a name for each guest, or choose a smaller number above.',
  },

  note: {
    title: 'Anything we should know?',
    hint: 'Optional. Dietary needs, children coming along, anything else.',
  },

  send: 'Send RSVP',
  sending: 'Sending…',

  /* Says what happened AND what didn't. A guest who sees a vague error
     can't tell whether their reply half-arrived; this one can. */
  failed: {
    text: 'That did not send, and nothing has reached us. Please try again in a moment, or email your reply to us directly at',
    /* Shown as links that open a new email, already titled. These are
       public: anyone reading the page can see them. */
    emails: ['898victory@gmail.com', 'ashleyhuynh14@gmail.com'],
    or: 'or',
    subject: 'Wedding RSVP',
  },

  thanks: {
    accepted: {
      title: 'Thank you. You are on the list.',
      body: (names: string[]) =>
        `We have ${listed(names)} down for ${parts ? `${parts.month} ${parts.day}` : 'the day'}.`,
    },
    declined: {
      title: 'Thank you for telling us.',
      body: 'We are sorry you can’t be there. You will be missed.',
    },
    change: 'If plans change, send it again — we go by your latest reply.',
    again: 'Change your reply',
  },
}

export const GIFTS = {
  eyebrow: 'Gifts',
  title: 'Your presence is the best gift',
  body:
    'Many of you are traveling a long way to be with us, and that truly is the gift. We don’t have a registry, but if you would like to make a contribution, please feel free to reach out to Ashley or Victor.',
}

export const FOOTER = {
  note: 'A few more details are on the way — check back here for updates.',
  stdLabel: 'See the save-the-date',
  stdHref: '/save-the-date.html',
}
