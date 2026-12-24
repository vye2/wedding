import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { RSVP } from '../content'
import type { Invitation } from '../guests'
import { sendRsvp } from '../sendRsvp'
import { NameSearch } from './NameSearch'
import { SectionHead } from './SectionHead'
import s from './Rsvp.module.css'

type Status = 'idle' | 'sending' | 'sent' | 'failed'
type Problem = 'count' | 'names' | null

/** Where a step stands. `upcoming` steps show their heading and nothing
 *  else: the guest can see what is coming without being able to answer
 *  it before the question that decides it. */
type StepState = 'upcoming' | 'open' | 'done'

/* =====================================================================
   THE RSVP — the one place this page asks for something back.

   It sits after the practical questions on purpose: by here a guest
   knows where, when, where to stay and whether the children can come, so
   the reply they send is an informed one.

   NUMBERED STEPS, ALL VISIBLE FROM THE START. The first version showed
   one bare field and revealed the rest as it went, and nobody could tell
   what the card was for or how much of it there was. So the whole route
   is on the card from the first glance — find your invitation, say
   whether you can make it, say who is coming, add a note — and each step
   opens when the one before it has been answered.

   The numbers are earned. The rest of the page refuses 01 / 02 / 03
   because its sections aren't a sequence; these are.

   THE SEAT LIMIT IS THE CHOICES THEMSELVES. "How many of you are
   coming?" offers 1 up to the seats saved for that invitation and
   nothing higher. There is no way to ask for a seat that isn't there,
   so there is nothing to explain and nothing to refuse.
   ===================================================================== */
export function Rsvp() {
  const attendId = useId()
  const whoId = useId()
  const countLabelId = useId()
  const countHelpId = useId()
  const namesErrorId = useId()
  const noteId = useId()
  const noteHintId = useId()

  const [party, setParty] = useState<Invitation | null>(null)
  const [attending, setAttending] = useState<boolean | null>(null)
  /** How many are coming. Null until chosen — deliberately not defaulted,
   *  because a default of one would quietly under-count every couple who
   *  didn't notice the question. */
  const [count, setCount] = useState<number | null>(null)
  /** One name per seat on the invitation; only the first `count` are
   *  shown or sent. Kept at full length so lowering the number and
   *  raising it again doesn't lose what was typed. */
  const [names, setNames] = useState<string[]>([])
  const [note, setNote] = useState('')
  const [status, setStatus] = useState<Status>('idle')
  const [problem, setProblem] = useState<Problem>(null)

  const cardRef = useRef<HTMLDivElement>(null)
  const thanksRef = useRef<HTMLHeadingElement>(null)
  /** A CSS selector to focus once the next render has put it on the
   *  page — the panel that replaced the search box, or the first thing
   *  left unanswered. */
  const focusNext = useRef<string | null>(null)

  useEffect(() => {
    if (!focusNext.current) return
    cardRef.current?.querySelector<HTMLElement>(focusNext.current)?.focus()
    focusNext.current = null
  })

  // The form is replaced by the thank-you, so focus would otherwise fall
  // back to the top of the document and a screen reader would say
  // nothing at all about whether it worked.
  useEffect(() => {
    if (status === 'sent') thanksRef.current?.focus()
  }, [status])

  function selectParty(invitation: Invitation) {
    setParty(invitation)
    setAttending(null)
    // An invitation for one has nothing to count.
    setCount(invitation.seats === 1 ? 1 : null)
    // Every name box starts empty. The name on an envelope is often a
    // household ("Annie Do and Family"), not the name of anyone coming.
    setNames(Array<string>(invitation.seats).fill(''))
    setProblem(null)
    setStatus('idle')
    // The search box has just been replaced by the panel naming them.
    focusNext.current = '[data-picked]'
  }

  function clearParty() {
    setParty(null)
    setAttending(null)
    setCount(null)
    setNames([])
    setProblem(null)
    setStatus('idle')
  }

  function rename(index: number, name: string) {
    setNames((current) => current.map((existing, i) => (i === index ? name : existing)))
    if (problem === 'names') setProblem(null)
  }

  // THE LIMIT, in one place: never more names than seats, whatever the
  // state says. The form can't offer a higher number — this is for the
  // day someone edits the form and forgets why.
  const seats = party?.seats ?? 0
  const shown = Math.min(count ?? 0, seats)
  const coming = !attending
    ? []
    : seats === 1
      ? [party?.name ?? '']
      : names.slice(0, shown).map((name) => name.trim())

  async function submit() {
    if (!party || attending === null || status === 'sending') return

    if (attending && count === null) {
      setProblem('count')
      focusNext.current = 'input[name="count"]'
      return
    }

    const unnamed = coming.findIndex((name) => name === '')
    if (attending && unnamed !== -1) {
      setProblem('names')
      focusNext.current = `[data-guest="${unnamed}"]`
      return
    }

    setProblem(null)
    setStatus('sending')
    const arrived = await sendRsvp({
      invitation: party.name,
      seats: party.seats,
      attending,
      guests: coming,
      note: note.trim(),
    })
    setStatus(arrived ? 'sent' : 'failed')
  }

  const sending = status === 'sending'
  const answered = party !== null && attending !== null
  // A party of one is never asked who is coming: it is them.
  const asksWho = !party || (party.seats > 1 && attending !== false)
  const whoDone = shown > 0 && coming.every((name) => name !== '')

  // Numbered in the order they appear, since "who is coming" drops out
  // for an invitation of one and for anyone who can't make it.
  let position = 0
  const next = () => (position += 1)

  return (
    <section className={s.section} id="rsvp" aria-labelledby="rsvp-title" data-thread>
      <div className="wrap">
        <SectionHead
          eyebrow={RSVP.eyebrow}
          title={RSVP.title}
          titleId="rsvp-title"
          intro={RSVP.intro}
        />

        <div className={s.card} ref={cardRef} data-reveal>
          {status === 'sent' && party ? (
            <div className={s.thanks}>
              <h3 className={s.thanksTitle} ref={thanksRef} tabIndex={-1}>
                {attending ? RSVP.thanks.accepted.title : RSVP.thanks.declined.title}
              </h3>
              <p className={s.thanksBody}>
                {attending ? RSVP.thanks.accepted.body(coming) : RSVP.thanks.declined.body}
              </p>
              <p className={s.thanksNote}>{RSVP.thanks.change}</p>
              <button
                className={s.secondary}
                type="button"
                onClick={() => {
                  setStatus('idle')
                  focusNext.current = '[data-picked]'
                }}
              >
                {RSVP.thanks.again}
              </button>
            </div>
          ) : (
            <form
              className={s.form}
              noValidate
              onSubmit={(event) => {
                event.preventDefault()
                void submit()
              }}
            >
              <Step number={next()} title={RSVP.find.title} state={party ? 'done' : 'open'}>
                <NameSearch selected={party} onSelect={selectParty} onClear={clearParty} />
              </Step>

              <Step
                number={next()}
                title={RSVP.attendance.title}
                titleId={attendId}
                state={!party ? 'upcoming' : attending === null ? 'open' : 'done'}
              >
                <div className={s.answers} role="radiogroup" aria-labelledby={attendId}>
                  {([true, false] as const).map((answer) => (
                    <label className={s.answer} key={String(answer)}>
                      <input
                        type="radio"
                        name="attending"
                        checked={attending === answer}
                        onChange={() => {
                          setAttending(answer)
                          setProblem(null)
                        }}
                      />
                      <span className={s.answerBox}>
                        <span className={s.ring} aria-hidden="true" />
                        {answer ? RSVP.attendance.yes(seats) : RSVP.attendance.no(seats)}
                      </span>
                    </label>
                  ))}
                </div>
              </Step>

              {asksWho ? (
                <Step
                  number={next()}
                  title={RSVP.guests.title}
                  titleId={whoId}
                  state={attending !== true ? 'upcoming' : whoDone ? 'done' : 'open'}
                >
                  <p className={s.label} id={countLabelId}>{RSVP.guests.count}</p>
                  <div
                    className={s.counts}
                    role="radiogroup"
                    aria-labelledby={countLabelId}
                    aria-describedby={countHelpId}
                  >
                    {Array.from({ length: seats }, (_, i) => i + 1).map((option) => (
                      <label className={s.count} key={option}>
                        <input
                          type="radio"
                          name="count"
                          checked={count === option}
                          onChange={() => {
                            setCount(option)
                            setProblem(null)
                          }}
                        />
                        <span className={s.countBox}>{option}</span>
                      </label>
                    ))}
                  </div>
                  <div id={countHelpId}>
                    {problem === 'count' ? (
                      <p className={s.error} role="alert">{RSVP.guests.countMissing}</p>
                    ) : (
                      <p className={s.hint}>{RSVP.guests.countHint(seats)}</p>
                    )}
                  </div>

                  {shown > 0 ? (
                    <div className={s.names}>
                      {names.slice(0, shown).map((name, index) => (
                        <GuestName
                          key={index}
                          index={index}
                          value={name}
                          invalid={problem === 'names' && name.trim() === ''}
                          describedBy={problem === 'names' ? namesErrorId : undefined}
                          onChange={(value) => rename(index, value)}
                        />
                      ))}
                      {problem === 'names' ? (
                        <p className={s.error} id={namesErrorId} role="alert">
                          {RSVP.guests.namesMissing}
                        </p>
                      ) : null}
                    </div>
                  ) : null}
                </Step>
              ) : null}

              <Step
                number={next()}
                title={RSVP.note.title}
                titleFor={noteId}
                state={answered ? 'open' : 'upcoming'}
              >
                <textarea
                  className={s.textarea}
                  id={noteId}
                  aria-describedby={noteHintId}
                  rows={3}
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                />
                <p className={s.hint} id={noteHintId}>{RSVP.note.hint}</p>
              </Step>

              {/* Only once there is an answer to send. Before that, a
                  send button is a way to be told off for pressing it. */}
              {answered ? (
                <div className={s.finish}>
                  {status === 'failed' ? (
                    <p className={s.failed} role="alert">
                      {RSVP.failed.text}{' '}
                      {RSVP.failed.emails.map((email, i) => (
                        <span key={email}>
                          {i > 0 ? ` ${RSVP.failed.or} ` : null}
                          <a
                            className={s.failedLink}
                            href={`mailto:${email}?subject=${encodeURIComponent(RSVP.failed.subject)}`}
                          >
                            {email}
                          </a>
                        </span>
                      ))}
                      .
                    </p>
                  ) : null}

                  {/* aria-disabled, not disabled: a disabled button drops
                      focus mid-send, and the guest's place on the page
                      with it. submit() ignores a second press itself. */}
                  <button className={s.send} type="submit" aria-disabled={sending}>
                    {sending ? RSVP.sending : RSVP.send}
                  </button>
                </div>
              ) : null}
            </form>
          )}
        </div>
      </div>
    </section>
  )
}

interface StepProps {
  number: number
  title: string
  state: StepState
  /** Set when a group inside the step is labelled by this heading. */
  titleId?: string
  /** Set when the heading is the label of a single field. */
  titleFor?: string
  children: ReactNode
}

/* One numbered step. The marker is the same open ring the page uses for
   a voice joining the thread: it carries the step's number while the
   step is waiting or open, and is filled with a tick once answered. */
function Step({ number, title, state, titleId, titleFor, children }: StepProps) {
  return (
    <div className={s.step} data-state={state}>
      <h3 className={s.stepHead}>
        <span className={s.marker} aria-hidden="true">
          {state === 'done' ? (
            <svg viewBox="0 0 16 16">
              <path d="M3.5 8.5l3 3 6-6.5" />
            </svg>
          ) : (
            number
          )}
        </span>
        <span className={s.visuallyHidden}>
          {number}. {state === 'done' ? `${RSVP.done}: ` : ''}
        </span>
        {titleFor ? (
          <label className={s.stepTitle} htmlFor={titleFor}>{title}</label>
        ) : (
          <span className={s.stepTitle} id={titleId}>{title}</span>
        )}
      </h3>

      {state === 'upcoming' ? null : <div className={s.stepBody}>{children}</div>}
    </div>
  )
}

interface GuestNameProps {
  index: number
  value: string
  invalid: boolean
  describedBy: string | undefined
  onChange: (value: string) => void
}

/* A visible label above every field. Placeholder-as-label was the first
   version's shortcut, and the label vanished the moment anyone typed. */
function GuestName({ index, value, invalid, describedBy, onChange }: GuestNameProps) {
  const id = useId()
  return (
    <div className={s.field}>
      <label className={s.label} htmlFor={id}>{RSVP.guests.name(index + 1)}</label>
      <input
        className={s.input}
        id={id}
        type="text"
        data-guest={index}
        aria-invalid={invalid}
        aria-describedby={describedBy}
        placeholder={RSVP.guests.namePlaceholder}
        autoComplete="off"
        autoCapitalize="words"
        spellCheck={false}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  )
}
