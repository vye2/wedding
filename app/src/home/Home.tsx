import { Gifts } from './components/Gifts'
import { GoodToKnow } from './components/GoodToKnow'
import { Hero } from './components/Hero'
import { PhotoBand } from './components/PhotoBand'
import { PhotoLead } from './components/PhotoLead'
import { QandA } from './components/QandA'
import { Rsvp } from './components/Rsvp'
import { SiteFooter } from './components/SiteFooter'
import { TheDay } from './components/TheDay'
import { TopNav } from './components/TopNav'
import { WeddingParty } from './components/WeddingParty'
import { useReveal } from './useReveal'
import s from './Home.module.css'

/* =====================================================================
   Ashley & Victor — the main page.

   ORDER IS THE ARGUMENT. A guest arrives wanting to know where to be and
   when, so the logistics come first and are done by the halfway
   mark. Only then does the page ask for their attention rather than
   giving them something: the Q&A is the reward for having read the
   practical part, not the toll before it.

   THE PHOTOGRAPHS go where they mean something: the two of them after
   the schedule, the proposal beside the telling of it in the Q&A, and
   one more directly above the RSVP form. The wedding party follows the
   Q&A: more of who we are, before the practical questions.

   The RSVP comes after the practical questions, not before them. It is
   the one thing the page asks a guest to DO, and they can answer it
   properly once they know what they are saying yes to.

   The through-line is a red thread — the one that ties two people who
   are meant to meet. It runs from under the names down the spine of the
   day, becomes the line between Ashley's answers and Victor's, and ends
   at the two names in the footer. See --thread in tokens.css for why this is
   the one colour outside the locked palette.
   ===================================================================== */
export function Home() {
  useReveal()

  return (
    <div className={s.page} id="top">
      <a className={s.skip} href="#day">Skip to the wedding details</a>

      <TopNav />

      <main>
        <Hero />
        <TheDay />
        <PhotoBand />
        <QandA />
        <WeddingParty />
        <GoodToKnow />
        <PhotoLead />
        <Rsvp />
        <Gifts />
      </main>

      <SiteFooter />
    </div>
  )
}
