/* =====================================================================
   The address of the live hotel map.

   Stay22's map is one <iframe>, and everything about it is said in its
   URL (dev.stay22.com/docs/maps/parameters). This builds that URL from
   the wedding date and the settings in content.ts, so the dates in the
   map can never drift from the date on the page.
   ===================================================================== */

import { CONFIG } from '../config'
import { STAY22 } from './content'

export interface StayMap {
  src: string
  /** True when this is Stay22's demo ID, which only `npm run dev` uses. */
  preview: boolean
}

/* Stay22's documented placeholder ID, for looking at the map before an
   account exists. It never reaches the built site. */
const DEMO_AID = 'demo_affiliate_id'

/** `2027-05-15` plus one night is `2027-05-16`. Done in UTC so a guest's
 *  time zone cannot move the stay by a day. */
function plusNights(day: string, nights: number): string {
  const [year = 0, month = 1, date = 1] = day.split('-').map(Number)
  return new Date(Date.UTC(year, month - 1, date + nights)).toISOString().slice(0, 10)
}

function address(aid: string): string {
  const checkin = CONFIG.weddingDate.slice(0, 10)
  const params = new URLSearchParams({
    aid,
    address: STAY22.centre,
    checkin,
    checkout: plusNights(checkin, STAY22.nights),
    // Hotels with their photos in a list, beside the map of prices.
    viewmode: 'all',
    listviewexpand: 'true',
    showhotels: 'true',
    hidemodeswitcher: 'true',
    zoom: '15',
    // A page that scrolls must not be caught by a map that zooms.
    scroll: 'disabled',
    // The restaurant gets a star of its own, so the plain centre pin goes.
    hidemainmarker: 'true',
    fitmaptopoi: 'true',
    poi: JSON.stringify([{ ...STAY22.pin, size: 3 }]),
    // --sage-700, the colour of every other link that leaves the page.
    maincolor: '50633f',
  })
  return `https://www.stay22.com/embed/gm?${params}`
}

/** The map to show, or null when there is none to show: no ID has been
 *  set and this is the built site. */
export function stayMap(): StayMap | null {
  const aid = STAY22.aid.trim()
  if (aid) return { src: address(aid), preview: false }
  if (import.meta.env.DEV) return { src: address(DEMO_AID), preview: true }
  return null
}
