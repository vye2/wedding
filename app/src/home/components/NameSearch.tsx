import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { RSVP } from '../content'
import { findInvitation, isSearchable, searchInvitations, type Invitation } from '../guests'
import s from './Rsvp.module.css'

export interface NameSearchProps {
  selected: Invitation | null
  onSelect: (invitation: Invitation) => void
  /** The guest wants to pick a different name. */
  onClear: () => void
}

/* =====================================================================
   FIND YOUR INVITATION — a search box with a dropdown of matching names.

   A guest has to PICK a name, not merely type one: the invitation they
   choose is what decides how many seats the rest of the form offers, so
   free text that almost matches is no use.

   TWO STATES, AND THEY LOOK DIFFERENT. Searching is a box you type in.
   Found is a tinted panel with a tick, the name, and a way back. An
   earlier version kept the text field after a name was picked, and it
   was impossible to tell at a glance whether you had chosen a name or
   merely typed one — and editing a letter silently threw the rest of the
   form away. Now "chosen" is its own thing, and undoing it is a button
   that says so.

   The searching state is the ARIA combobox pattern with a listbox popup.
   Focus never leaves the input — the arrow keys move a highlight,
   announced through aria-activedescendant.
   ===================================================================== */
export function NameSearch({ selected, onSelect, onClear }: NameSearchProps) {
  const inputId = useId()
  const listId = useId()
  const helpId = useId()

  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)

  const inputRef = useRef<HTMLInputElement>(null)
  /** Set when the guest presses "change", so the search box they are
   *  sent back to is ready to type in. */
  const focusOnReturn = useRef(false)

  useEffect(() => {
    if (selected || !focusOnReturn.current) return
    focusOnReturn.current = false
    inputRef.current?.focus()
  }, [selected])

  const matches = useMemo(() => searchInvitations(query), [query])
  const showList = open && matches.length > 0
  const notFound = isSearchable(query) && matches.length === 0

  function choose(invitation: Invitation) {
    setQuery('')
    setOpen(false)
    onSelect(invitation)
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowUp': {
        event.preventDefault()
        if (!showList) {
          setOpen(true)
          return
        }
        const step = event.key === 'ArrowDown' ? 1 : -1
        setActive((index) => (index + step + matches.length) % matches.length)
        return
      }
      case 'Enter': {
        // Never let Enter in this field submit the form: with the list
        // open it means "this one", and without it there is nothing to
        // send yet.
        event.preventDefault()
        const match = matches[active]
        if (showList && match) choose(match)
        return
      }
      case 'Escape':
        if (showList) {
          event.preventDefault()
          setOpen(false)
        }
        return
    }
  }

  if (selected) {
    return (
      <div>
        <div className={s.picked} data-picked tabIndex={-1}>
          <svg className={s.pickedTick} viewBox="0 0 16 16" aria-hidden="true">
            <path d="M3 8.5l3.2 3.2L13 4.8" />
          </svg>
          <p className={s.pickedName}>{selected.name}</p>
          <button
            className={s.linkButton}
            type="button"
            onClick={() => {
              focusOnReturn.current = true
              onClear()
            }}
          >
            {RSVP.find.change}
          </button>
        </div>
        <p className={s.saved} role="status">{RSVP.find.saved(selected.seats)}</p>
      </div>
    )
  }

  return (
    <div className={s.field}>
      <label className={s.label} htmlFor={inputId}>{RSVP.find.label}</label>

      <div className={s.search}>
        <svg className={s.searchIcon} viewBox="0 0 20 20" aria-hidden="true">
          <circle cx="8.5" cy="8.5" r="5.5" />
          <path d="M12.7 12.7L17 17" />
        </svg>

        <input
          className={s.input}
          ref={inputRef}
          id={inputId}
          type="text"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={showList}
          aria-controls={listId}
          aria-activedescendant={showList ? `${listId}-${active}` : undefined}
          aria-describedby={helpId}
          autoComplete="off"
          autoCapitalize="words"
          spellCheck={false}
          placeholder={RSVP.find.placeholder}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value)
            setActive(0)
            setOpen(true)
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => {
            setOpen(false)
            // Someone who typed their whole name and tabbed on has told
            // us who they are just as clearly as someone who clicked it.
            const typedInFull = findInvitation(query)
            if (typedInFull) choose(typedInFull)
          }}
          onKeyDown={onKeyDown}
        />

        {showList ? (
          <ul className={s.matches} id={listId} role="listbox" aria-label={RSVP.find.listLabel}>
            {matches.map((invitation, index) => (
              <li
                className={s.match}
                id={`${listId}-${index}`}
                key={invitation.name}
                role="option"
                aria-selected={index === active}
                // Keeps focus in the input, so the blur above doesn't
                // close the list before the click it belongs to lands.
                onMouseDown={(event) => event.preventDefault()}
                onMouseEnter={() => setActive(index)}
                onClick={() => choose(invitation)}
              >
                {invitation.name}
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      {/* Under the box: how to use it — or, once a name has drawn a
          blank, that it has and what to try instead. */}
      <div id={helpId} role="status">
        {notFound ? (
          <>
            <p className={s.error}>{RSVP.find.notFound(query.trim())}</p>
            <p className={s.hint}>{RSVP.find.notFoundHelp}</p>
          </>
        ) : (
          <p className={s.hint}>{RSVP.find.hint}</p>
        )}
      </div>
    </div>
  )
}
