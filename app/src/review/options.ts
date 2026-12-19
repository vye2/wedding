/* =====================================================================
   REVIEW ONLY — alternative wording for the main page, section by
   section.

   The complaint this answers: the page's copy is too cryptic. It leans
   on a dry, literary voice ("It moves three times", "Genuinely, you
   being there is the thing") that makes a guest decode a heading before
   they know what the section is. So every piece of text a guest reads
   gets the version that ships now, plus:

     clear — says exactly what the thing is. A heading names its section;
             a sentence gives the fact.
     warm  — as plain as "clear", but spoken to a guest rather than
             posted on a noticeboard.

   Headings get a few extra, because a heading is where the choice shows.

   NOTHING HERE CHANGES A FACT. Every time, place and rule is the one in
   content.ts, reworded: the ceremony at 11:30 sharp in San Jose, the
   reception from 5:30 in Burlingame, no shuttle. Venue names, addresses
   and times are not offered as options at all — there is only one right
   version of those. Nor are the Q&A's questions and answers, which are
   the couple's own words. And the tea ceremony appears nowhere, because
   the couple asked for that.

   Spelling is American throughout, in the options and in the shipped
   copy.

   HOW IT WORKS: content.ts exports plain objects, and the components
   read them when they render. So a choice is applied by writing the new
   words straight onto those objects and re-rendering — no component
   knows it is being reviewed. This file is not part of the built site.
   ===================================================================== */

import { CONFIG, weddingDateParts } from '../config'
import { DAY, FOOTER, GIFTS, HERO, KNOW, NAV, QA, RSVP, TRAVEL } from '../home/content'

export type Voice = 'current' | 'clear' | 'warm'

export interface Choice {
  voice?: Voice
  /** What the panel shows for this choice. */
  text: string
  apply: () => void
}

export interface Slot {
  id: string
  /** What this piece of text is, in the reviewer's words. */
  name: string
  /** Index 0 is always the wording that ships now. */
  choices: Choice[]
}

export interface Section {
  id: string
  title: string
  /** CSS selector for the part of the page these slots belong to. */
  target: string
  slots: Slot[]
}

const date = weddingDateParts(CONFIG.weddingDate)
const onTheDay = date ? `${date.weekday}, ${date.month} ${date.day}` : 'the wedding day'

/** A slot whose value is one string. The first value is read off the
 *  page, so "current" can never drift from what actually ships. */
function text(
  id: string,
  name: string,
  read: () => string,
  write: (value: string) => void,
  alternatives: (string | { voice: Voice; text: string })[],
): Slot {
  const current = read()
  return {
    id,
    name,
    choices: [
      { voice: 'current', text: current, apply: () => write(current) },
      ...alternatives.map((alternative): Choice => {
        const value = typeof alternative === 'string' ? alternative : alternative.text
        const choice: Choice = { text: value, apply: () => write(value) }
        if (typeof alternative !== 'string') choice.voice = alternative.voice
        return choice
      }),
    ],
  }
}

/** A slot whose value is a whole list — the three events, the nine FAQ
 *  answers. Reviewed as a set, because a list in three voices at once is
 *  not something anyone would ship. */
function set<T>(
  id: string,
  name: string,
  read: () => T,
  write: (value: T) => void,
  summarise: (value: T) => string,
  alternatives: { voice: Voice; value: T }[],
): Slot {
  const current = structuredClone(read())
  return {
    id,
    name,
    choices: [
      { voice: 'current', text: summarise(current), apply: () => write(structuredClone(current)) },
      ...alternatives.map(
        ({ voice, value }): Choice => ({
          voice,
          text: summarise(value),
          apply: () => write(structuredClone(value)),
        }),
      ),
    ],
  }
}

/** The nav link and the section's eyebrow are the same word on purpose —
 *  click "Schedule", land on "Schedule" — so they change together. */
function label(navId: string, section: { eyebrow: string }, alternatives: string[]): Slot {
  return text(
    `${navId}.label`,
    'Section name (in the menu and above the heading)',
    () => section.eyebrow,
    (value) => {
      section.eyebrow = value
      const link = NAV.find((item) => item.id === navId)
      if (link) link.label = value
    },
    alternatives,
  )
}

const excerpt = (words: string) => (words.length > 96 ? `${words.slice(0, 94).trimEnd()}…` : words)

/* ---------------------------------------------------------------- */

/** What can be reworded about an event. Its venue, address and time are
 *  facts and stay as they are; the small note beside the time is wording
 *  ("please arrive by 11:00"), so it is here. */
interface EventWords {
  title: string
  timeNote: string
  body: string
}

export const SECTIONS: Section[] = [
  {
    id: 'hero',
    title: 'Top of the page',
    target: '#top header',
    slots: [
      text('hero.line', 'The line under your names', () => HERO.line, (v) => { HERO.line = v }, [
        { voice: 'clear', text: 'We’re getting married, and we would love for you to be there.' },
        { voice: 'warm', text: 'We can’t wait to celebrate with you.' },
        `Please join us for our wedding in the ${CONFIG.region}.`,
        'Together with our families, we invite you to celebrate our wedding.',
        'Our ceremony is at 11:30 AM in San Jose, with the reception that evening in Burlingame.',
      ]),
      text('hero.sub', 'The small line below it', () => HERO.sub, (v) => { HERO.sub = v }, [
        { voice: 'clear', text: 'Schedule, hotels and RSVP — all on this page.' },
        { voice: 'warm', text: 'Scroll down for all the details.' },
        CONFIG.region,
      ]),
    ],
  },

  {
    id: 'day',
    title: 'The day',
    target: '#day',
    slots: [
      label('day', DAY, ['Schedule', 'The wedding day']),
      text('day.title', 'Heading', () => DAY.title, (v) => { DAY.title = v }, [
        { voice: 'clear', text: 'The schedule' },
        { voice: 'warm', text: 'Our wedding day' },
        'Two events, one day',
        'What’s happening, and when',
      ]),
      text('day.intro', 'Introduction', () => DAY.intro, (v) => { DAY.intro = v }, [
        {
          voice: 'clear',
          text: `Both events are on ${onTheDay}. The ceremony is in San Jose at 11:30 AM and the reception is in Burlingame at 5:30 PM. The two venues are about 45 miles apart, so allow about an hour to drive.`,
        },
        {
          voice: 'warm',
          text: 'We are so glad you are coming. The ceremony is in San Jose in the morning, and we celebrate that evening in Burlingame — about an hour’s drive away, with plenty of time in between.',
        },
      ]),
      set<EventWords[]>(
        'day.events',
        'The two events (names and descriptions)',
        () => DAY.movements.map(({ title, timeNote, body }) => ({ title, timeNote, body })),
        (events) => DAY.movements.forEach((movement, i) => Object.assign(movement, events[i])),
        (events) => excerpt(events.map((event) => `${event.title}: ${event.body}`).join('  /  ')),
        [
          {
            voice: 'clear',
            value: [
              {
                title: 'Wedding ceremony',
                timeNote: 'arrive by 11:00 AM',
                body: 'The ceremony starts at 11:30 AM sharp. Please arrive by 11:00 AM. The church has a parking lot with plenty of spaces.',
              },
              {
                title: 'Reception and dinner',
                timeNote: 'dinner at 6:30 PM',
                body: 'Guest arrival is at 5:30 PM. Dinner is served at 6:30 PM, followed by dancing. If you plan to drink, please use a rideshare or carpool.',
              },
            ],
          },
          {
            voice: 'warm',
            value: [
              {
                title: 'The wedding ceremony',
                timeNote: 'please come by 11:00',
                body: 'We will begin at 11:30 sharp and would hate for you to miss a moment, so please come about 30 minutes early. Parking is easy — the church has its own lot.',
              },
              {
                title: 'Dinner and dancing',
                timeNote: 'dinner at 6:30',
                body: 'Join us from 5:30 PM. Dinner starts at 6:30 PM, and the dance floor opens afterwards. If you will be drinking, please plan a rideshare or carpool so everyone gets home safely.',
              },
            ],
          },
        ],
      ),
    ],
  },

  {
    id: 'qa',
    title: 'Q&A',
    target: '#qa',
    slots: [
      label('qa', QA, ['About us', 'Us']),
      text('qa.title', 'Heading', () => QA.title, (v) => { QA.title = v }, [
        { voice: 'clear', text: 'Eight questions about the two of us' },
        { voice: 'warm', text: 'A little about us' },
        'He said, she said',
      ]),
    ],
  },

  {
    id: 'know',
    title: 'Good to know',
    target: '#know',
    slots: [
      label('know', KNOW, ['FAQ', 'Questions']),
      text('know.title', 'Heading', () => KNOW.title, (v) => { KNOW.title = v }, [
        { voice: 'clear', text: 'Frequently asked questions' },
        { voice: 'warm', text: 'Questions you might have' },
        'Common questions',
      ]),
      set<typeof KNOW.items>(
        'know.items',
        'The nine questions and answers (not "Where should I stay?", below)',
        () => KNOW.items.filter((item) => !item.hotels),
        // The hotel question keeps its place whichever wording is picked.
        (items) => {
          const at = KNOW.items.findIndex((item) => item.hotels)
          const hotels = KNOW.items[at]
          KNOW.items = hotels ? [...items.slice(0, at), hotels, ...items.slice(at)] : items
        },
        (items) => excerpt(items[0]?.a ?? ''),
        [
          {
            voice: 'clear',
            value: [
              {
                q: 'How do I RSVP?',
                a: 'Use the RSVP form on this page. Find your name, tell us who is coming, and press send. One reply covers everyone on your invitation. The reply-by date is on your invitation.',
              },
              {
                q: 'Can I bring a guest?',
                a: 'Your invitation lists everyone we have reserved a seat for, and the RSVP form shows the same number. We are not able to add seats beyond that.',
              },
              {
                q: 'Are children welcome?',
                a: 'Yes. Please mention them in your RSVP so we can plan the seating. There will be a quiet place for naps.',
              },
              {
                q: 'What time should I arrive?',
                a: 'Please arrive at the church by 11:00 AM. The ceremony starts at 11:30 AM sharp.',
              },
              {
                q: 'How far apart are the two venues?',
                a: 'About 45 miles. The church is in San Jose and the restaurant is in Burlingame, so allow about an hour to drive. There is no shuttle.',
              },
              {
                q: 'Where do I park?',
                a: 'The church has a parking lot with plenty of spaces. For the reception, please use a rideshare or carpool if you plan to drink.',
              },
              {
                q: 'What if I have a dietary restriction?',
                a: 'Please note it in your RSVP. The dinner will include vegetarian and gluten-free courses.',
              },
              {
                q: 'Can I take and post photos?',
                a: `Yes, after the ceremony. Please keep phones away during the vows. Tag your photos ${CONFIG.hashtag}.`,
              },
              {
                q: 'What will the weather be like?',
                a: 'Warm in the afternoon and cold after sunset. Bring a jacket.',
              },
            ],
          },
          {
            voice: 'warm',
            value: [
              {
                q: 'How do we RSVP?',
                a: 'Right here — the RSVP form is just below these questions. Find your name, tell us who is coming, and send. One reply covers everyone on your invitation, and the reply-by date is on the invitation itself.',
              },
              {
                q: 'Can I bring someone?',
                a: 'Your invitation names everyone we have saved a seat for, and the RSVP form will show the same number. We wish we could invite everyone, but the room only holds so many.',
              },
              {
                q: 'Are children welcome?',
                a: 'Yes, we would love to have them. Let us know in your RSVP so we can seat you somewhere convenient — and there will be a quiet spot for naps.',
              },
              {
                q: 'What time should we arrive?',
                a: 'Please plan to be at the church by 11:00 AM. We begin at 11:30 sharp, and we would hate for you to miss a moment.',
              },
              {
                q: 'How do we get from the church to the reception?',
                a: 'The church is in San Jose and the restaurant is in Burlingame, about 45 miles apart — allow about an hour. We are not running a shuttle, so please plan your own ride. There is plenty of time in between.',
              },
              {
                q: 'Where do we park?',
                a: 'The church has its own parking lot with plenty of room. For the reception, if you will be drinking, please plan a rideshare or carpool so everyone gets home safely.',
              },
              {
                q: 'I have a dietary restriction.',
                a: 'Please tell us in your RSVP. The dinner will have vegetarian and gluten-free courses, and we want to make sure you are well fed.',
              },
              {
                q: 'Can I post photos?',
                a: `Please do — after the ceremony. During the vows we would love for you to put your phone away and be with us. When you post, tag ${CONFIG.hashtag}.`,
              },
              {
                q: 'What is the weather like in May?',
                a: 'Usually warm in the afternoon and chilly once the sun goes down. A jacket or wrap is a good idea.',
              },
            ],
          },
        ],
      ),
      text(
        'know.hotels',
        '"Where should I stay?" — the words above the live map of hotels',
        () => KNOW.items.find((item) => item.hotels)?.a ?? '',
        (v) => { const item = KNOW.items.find((i) => i.hotels); if (item) item.a = v },
        [
          {
            voice: 'clear',
            text: 'The map shows hotels near Grand Harbor Restaurant, each with a photo and its price for the night of the wedding. The star is the restaurant. To see other nights, change the dates in the map. Use these prices as a reference only and book online yourself.',
          },
          {
            voice: 'warm',
            text: 'If you would like to stay the night, the map shows the hotels around the restaurant, each with its price for the night of the wedding. The star is where we will be. Please treat these as a reference only, and book online yourself wherever suits you best.',
          },
        ],
      ),
      text('know.hotelsNote', 'The line under the hotel map', () => TRAVEL.note, (v) => { TRAVEL.note = v }, [
        {
          voice: 'clear',
          text: 'The map, photos and prices are provided by Stay22, a hotel search service. Selecting a hotel opens a booking site in a new tab.',
        },
        {
          voice: 'warm',
          text: 'The map, photos and prices come from Stay22, a hotel search service. Choosing a hotel there takes you to a booking site to finish.',
        },
      ]),
    ],
  },

  {
    id: 'rsvp',
    title: 'RSVP',
    target: '#rsvp',
    slots: [
      text('rsvp.title', 'Heading', () => RSVP.title, (v) => { RSVP.title = v }, [
        { voice: 'clear', text: 'Please reply' },
        { voice: 'warm', text: 'Will you be joining us?' },
        'RSVP here',
      ]),
      text('rsvp.intro', 'Introduction', () => RSVP.intro, (v) => { RSVP.intro = v }, [
        {
          voice: 'clear',
          text: 'Please reply using the form below. Search for your name, tell us who is coming, and press send. One reply covers everyone on your invitation.',
        },
        {
          voice: 'warm',
          text: 'We would love to know if you can make it. It takes about a minute, and one reply covers everyone on your invitation.',
        },
      ]),
    ],
  },

  {
    id: 'gifts',
    title: 'Gifts',
    target: '#gifts-title',
    slots: [
      text('gifts.eyebrow', 'Section name', () => GIFTS.eyebrow, (v) => { GIFTS.eyebrow = v }, ['Registry']),
      text('gifts.title', 'Heading', () => GIFTS.title, (v) => { GIFTS.title = v }, [
        { voice: 'clear', text: 'Gifts and registry' },
        { voice: 'warm', text: 'Your presence is the best gift' },
        'Having you there is the gift',
      ]),
      text('gifts.body', 'Paragraph', () => GIFTS.body, (v) => { GIFTS.body = v }, [
        {
          voice: 'clear',
          text: 'Your presence at our wedding is the best gift we could ask for. If you would like to give something, we have a small registry, and red envelopes are traditional in both our families. Neither is expected.',
        },
        {
          voice: 'warm',
          text: 'Many of you are traveling a long way to be with us, and that truly is the gift. If you would like to do something more, we have a small registry, and a red envelope is traditional in both our families. Please know that neither is expected.',
        },
      ]),
      text('gifts.link', 'Registry line', () => GIFTS.linkLabel, (v) => { GIFTS.linkLabel = v }, [
        { voice: 'clear', text: 'Registry link coming soon' },
        { voice: 'warm', text: 'Registry link coming soon' },
      ]),
    ],
  },

  {
    id: 'footer',
    title: 'Bottom of the page',
    target: 'footer',
    slots: [
      text('footer.note', 'The note under your names', () => FOOTER.note, (v) => { FOOTER.note = v }, [
        { voice: 'clear', text: 'We are still finalizing a few details and will update this page as they are confirmed.' },
        { voice: 'warm', text: 'A few more details are on the way — check back here for updates.' },
      ]),
    ],
  },
]

export const ALL_SLOTS: Slot[] = SECTIONS.flatMap((section) => section.slots)
