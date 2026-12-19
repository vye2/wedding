import { useEffect, useRef, useState } from 'react'
import { Home } from '../home/Home'
import { ALL_SLOTS, SECTIONS, type Slot, type Voice } from './options'

/* =====================================================================
   REVIEW ONLY — the real main page, with a panel beside it for trying
   different wording.

   The point is to judge words where they will actually sit. A list of
   alternative headings in a document tells you nothing about whether
   one of them wraps badly, or reads oddly under the names, or is
   suddenly the longest thing in the nav. So the page on the left IS the
   page — the same <Home /> a guest gets — and choosing an option
   rewrites it in place.

   The panel follows the page: scroll to a section and its options come
   to the top. Click a section in the panel and the page goes there.

   Choices are kept in this browser, so a reload doesn't lose them, and
   "Copy my choices" turns them into a short note to hand back. Nothing
   here changes what guests see: this page is not part of the built
   site, and the real copy only changes when content.ts does.

   (It used to offer script faces for the names and drawings for a bow
   under them as well. Both are decided — Monsieur La Doulaise, and no
   bow — so those two tabs are gone.)
   ===================================================================== */

const STORE = 'wedding-review-v1'

interface Saved {
  /** Slot id → index of the chosen option. Absent means "as it is now". */
  picks: Record<string, number>
  open: boolean
}

const FRESH: Saved = { picks: {}, open: true }

/** Put a saved state onto the page: the words into content.ts's objects. */
function applyAll(saved: Saved): void {
  for (const slot of ALL_SLOTS) slot.choices[saved.picks[slot.id] ?? 0]?.apply()
}

function load(): Saved {
  let saved = FRESH
  try {
    const raw = localStorage.getItem(STORE)
    if (raw) {
      // An older saved state also carries a font and a bow; only these two are read.
      const kept = JSON.parse(raw) as Partial<Saved>
      saved = { picks: kept.picks ?? {}, open: kept.open ?? true }
    }
  } catch {
    // Unreadable or blocked storage is not worth an error: start fresh.
  }
  // Before the first render, so the page never flashes the old words.
  applyAll(saved)
  return saved
}

const VOICES: { voice: Voice; label: string; hint: string }[] = [
  { voice: 'current', label: 'As it is now', hint: 'The wording on the site today' },
  { voice: 'clear', label: 'Clear', hint: 'Says exactly what each thing is' },
  { voice: 'warm', label: 'Warm', hint: 'Just as plain, spoken to a guest' },
]

const letter = (index: number) => String.fromCharCode(65 + index)

export function Review() {
  const [saved, setSaved] = useState<Saved>(load)
  const [inView, setInView] = useState(SECTIONS[0]?.id ?? '')
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'manual'>('idle')

  const listRef = useRef<HTMLDivElement>(null)
  /** While the pointer is over the panel it is the reviewer's to scroll;
   *  the page following along must not yank it out from under them. */
  const overPanel = useRef(false)

  function update(next: Saved) {
    applyAll(next)
    setSaved(next)
    try {
      localStorage.setItem(STORE, JSON.stringify(next))
    } catch {
      // Still works for this visit; it just won't survive a reload.
    }
  }

  function show(target: string) {
    const element = document.querySelector(target)
    if (!element) return
    const box = element.getBoundingClientRect()
    const visible = box.top < window.innerHeight * 0.7 && box.bottom > 120
    if (!visible) element.scrollIntoView({ block: 'start' })
  }

  function choose(slot: Slot, index: number, target: string) {
    const picks = { ...saved.picks, [slot.id]: index }
    if (index === 0) delete picks[slot.id]
    update({ ...saved, picks })
    // So the change is on screen when it happens, not somewhere above.
    show(target)
  }

  function chooseVoice(voice: Voice) {
    const picks: Record<string, number> = {}
    for (const slot of ALL_SLOTS) {
      const index = slot.choices.findIndex((choice) => choice.voice === voice)
      if (index > 0) picks[slot.id] = index
    }
    update({ ...saved, picks })
  }

  // ---- The panel follows the page ----
  useEffect(() => {
    let frame = 0
    const measure = () => {
      frame = 0
      let current = SECTIONS[0]?.id ?? ''
      for (const section of SECTIONS) {
        const element = document.querySelector(section.target)
        if (element && element.getBoundingClientRect().top <= window.innerHeight * 0.4) {
          current = section.id
        }
      }
      setInView(current)
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(measure)
    }
    measure()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [])

  useEffect(() => {
    if (overPanel.current) return
    const list = listRef.current
    const block = list?.querySelector<HTMLElement>(`[data-section="${inView}"]`)
    if (list && block) list.scrollTo({ top: block.offsetTop - 12, behavior: 'smooth' })
  }, [inView])

  // ---- What has been changed, as a note to hand back ----
  const changed = ALL_SLOTS.filter((slot) => (saved.picks[slot.id] ?? 0) !== 0)
  const changeCount = changed.length

  function summary(): string {
    const lines = ['Wedding site — my choices', '']
    for (const section of SECTIONS) {
      for (const slot of section.slots) {
        const index = saved.picks[slot.id] ?? 0
        const choice = slot.choices[index]
        if (index === 0 || !choice) continue
        lines.push(`${section.title} — ${slot.name} [${slot.id}]: option ${letter(index)} — “${choice.text}”`)
      }
    }
    if (changeCount === 0) lines.push('No changes chosen: keep everything as it is now.')
    else lines.push('', 'Everything not listed: keep as it is now.')
    return lines.join('\n')
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(summary())
      setCopyState('copied')
      window.setTimeout(() => setCopyState('idle'), 2500)
    } catch {
      // No clipboard permission: show the text so it can be copied by hand.
      setCopyState('manual')
    }
  }

  return (
    <>
      <div className="rv-stage" data-panel={saved.open}>
        <Home />
      </div>

      {saved.open ? (
        <aside
          className="rv-panel"
          aria-label="Review options"
          onMouseEnter={() => { overPanel.current = true }}
          onMouseLeave={() => { overPanel.current = false }}
        >
          <header className="rv-head">
            <div className="rv-headRow">
              <h2 className="rv-title">Review the wording</h2>
              <button className="rv-quiet" type="button" onClick={() => update({ ...saved, open: false })}>
                Hide
              </button>
            </div>
            <p className="rv-lede">
              Pick an option and the page changes. Nothing here affects the live site.
            </p>

            <p className="rv-label">Set the whole page to one voice</p>
            <div className="rv-voices">
              {VOICES.map(({ voice, label, hint }) => (
                <button className="rv-voice" type="button" key={voice} title={hint} onClick={() => chooseVoice(voice)}>
                  {label}
                </button>
              ))}
            </div>
            <p className="rv-hint">Then change any single piece below.</p>
          </header>

          <div className="rv-list" ref={listRef}>
            {SECTIONS.map((section) => (
              <section
                className="rv-section"
                key={section.id}
                data-section={section.id}
                data-active={inView === section.id}
              >
                <h3 className="rv-sectionTitle">
                  <button type="button" onClick={() => show(section.target)}>{section.title}</button>
                </h3>

                {section.slots.map((slot) => {
                  const picked = saved.picks[slot.id] ?? 0
                  return (
                    <div className="rv-slot" key={slot.id}>
                      <p className="rv-slotName">{slot.name}</p>
                      <div className="rv-choices" role="radiogroup" aria-label={`${section.title}: ${slot.name}`}>
                        {slot.choices.map((choice, index) => (
                          <label className="rv-choice" key={index}>
                            <input
                              type="radio"
                              name={`rv-${slot.id}`}
                              checked={picked === index}
                              onChange={() => choose(slot, index, section.target)}
                            />
                            <span className="rv-choiceBox">
                              <span className="rv-letter">{letter(index)}</span>
                              <span className="rv-choiceText">{choice.text}</span>
                              {choice.voice ? (
                                <span className="rv-tag" data-voice={choice.voice}>
                                  {VOICES.find((v) => v.voice === choice.voice)?.label}
                                </span>
                              ) : null}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>
                  )
                })}
              </section>
            ))}
          </div>

          <footer className="rv-foot">
            <p className="rv-count">
              {changeCount === 0
                ? 'Nothing changed yet.'
                : `${changeCount} ${changeCount === 1 ? 'change' : 'changes'} from the current site.`}
            </p>
            <div className="rv-footRow">
              <button className="rv-primary" type="button" onClick={() => void copy()}>
                {copyState === 'copied' ? 'Copied' : 'Copy my choices'}
              </button>
              <button className="rv-quiet" type="button" onClick={() => update(FRESH)}>
                Reset all
              </button>
            </div>
            {copyState === 'manual' ? (
              <textarea
                className="rv-manual"
                readOnly
                rows={6}
                value={summary()}
                onFocus={(event) => event.target.select()}
                aria-label="Your choices, to copy"
              />
            ) : null}
          </footer>
        </aside>
      ) : (
        <button className="rv-reopen" type="button" onClick={() => update({ ...saved, open: true })}>
          Wording options
          {changeCount > 0 ? ` (${changeCount})` : ''}
        </button>
      )}

    </>
  )
}
