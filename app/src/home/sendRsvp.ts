/* =====================================================================
   Getting a reply from the form into the couple's inbox.

   The site is static — GitHub Pages, no server — so something else has
   to turn a browser's request into an email. That something is
   Web3Forms: the page posts the reply to it as JSON, and it emails the
   address the access key below was issued to. The address itself never
   appears in this repo or in the page.

   TO SEND SOMEWHERE ELSE: enter the new address at https://web3forms.com
   and paste the access key it emails you over ACCESS_KEY. With no key,
   or a wrong one, every reply fails — and the form says so.

   THE ONE RULE: only report success when the relay has confirmed it. An
   earlier version of this site had a form that thanked people and sent
   nothing. A guest who is told "sent" stops thinking about it, so a
   false "sent" is a guest who never replied and doesn't know.
   ===================================================================== */

const ENDPOINT = 'https://api.web3forms.com/submit'

/** Issued by Web3Forms to the receiving address. It is not a secret —
 *  it is designed to sit in public page source — so it is committed. */
const ACCESS_KEY: string = '934bdfbc-d903-408e-a3ca-293c2767cb0c'

/** Long enough for a phone on one bar at the back of a church car park;
 *  short enough that nobody is left watching "Sending…" indefinitely. */
const TIMEOUT_MS = 15000

export interface RsvpReply {
  /** The name on the invitation, as picked from the guest list. */
  invitation: string
  /** Seats that invitation carries. */
  seats: number
  attending: boolean
  /** Who is coming. Empty when declining. */
  guests: string[]
  note: string
}

/** What lands in the inbox. Web3Forms forwards every field it doesn't
 *  recognise as a labelled row, so these keys are written to be read. */
function toEmail(reply: RsvpReply): Record<string, string> {
  const outcome = reply.attending
    ? `attending, ${reply.guests.length} of ${reply.seats}`
    : 'not attending'

  return {
    access_key: ACCESS_KEY,
    subject: `RSVP: ${reply.invitation} — ${outcome}`,
    from_name: 'Wedding RSVP',
    Invitation: reply.invitation,
    Reply: reply.attending ? 'Attending' : 'Not attending',
    Seats: reply.attending ? `${reply.guests.length} of ${reply.seats}` : `0 of ${reply.seats}`,
    Guests: reply.attending ? reply.guests.join(', ') : '—',
    Note: reply.note || '—',
  }
}

/** Send one reply. Resolves true only if the relay says it took it. */
export async function sendRsvp(reply: RsvpReply): Promise<boolean> {
  if (!ACCESS_KEY) {
    console.error(
      'RSVP not sent: ACCESS_KEY is empty in app/src/home/sendRsvp.ts. See the note at the top of that file.',
    )
    return false
  }

  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), TIMEOUT_MS)

  try {
    const response = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(toEmail(reply)),
      signal: controller.signal,
    })
    if (!response.ok) return false

    const body: unknown = await response.json()
    return typeof body === 'object' && body !== null && 'success' in body && body.success === true
  } catch {
    // Offline, timed out, blocked, or an answer that wasn't JSON. All of
    // them mean the same thing to a guest: it did not arrive.
    return false
  } finally {
    window.clearTimeout(timer)
  }
}
