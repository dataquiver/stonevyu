import { Check, Copy } from 'lucide-react'
import { createContext, useContext, useState, type FormEvent, type ReactNode } from 'react'
import register from '../../scripts/assets.json'
import { collections, site, type Collection, type Project } from '../content'
import { Dialog } from './Dialog'
import { Picture } from './Picture'

type Mode = 'quote' | 'visit' | 'contact'
type Overlay =
  | { type: 'enquiry'; mode: Mode; about?: string }
  | { type: 'collection'; item: Collection }
  | { type: 'project'; item: Project }
  | { type: 'credits' }

const OverlayContext = createContext<(overlay: Overlay | null) => void>(() => {})
/** Opens a dialog from anywhere on the page. */
export const useOverlay = () => useContext(OverlayContext)

export function OverlayProvider({ children }: { children: ReactNode }) {
  const [overlay, setOverlay] = useState<Overlay | null>(null)
  const close = () => setOverlay(null)
  return (
    <OverlayContext value={setOverlay}>
      {children}
      {overlay?.type === 'enquiry' && <Enquiry key={overlay.mode} mode={overlay.mode} about={overlay.about} onClose={close} />}
      {overlay?.type === 'collection' && <CollectionDetail item={overlay.item} onClose={close} />}
      {overlay?.type === 'project' && <ProjectDetail item={overlay.item} onClose={close} />}
      {overlay?.type === 'credits' && <Credits onClose={close} />}
    </OverlayContext>
  )
}

const enquiryCopy: Record<Mode, { title: string; intro: string; message: string }> = {
  quote: {
    title: 'Request a quote',
    intro: 'Tell us the surface, the rough area and where it will go.',
    message: 'What are you planning?',
  },
  visit: {
    title: 'Visit our showroom',
    intro: 'Choose a day, and tell us what you would like to see out on the floor.',
    message: 'What would you like to see?',
  },
  contact: { title: 'Contact us', intro: 'A question about stone, care or timing? Ask away.', message: 'Your question' },
}

function Enquiry({ mode, about, onClose }: { mode: Mode; about?: string; onClose: () => void }) {
  const copy = enquiryCopy[mode]
  const [summary, setSummary] = useState('')
  const [copied, setCopied] = useState(false)
  const today = useState(() => new Date().toLocaleDateString('en-CA'))[0]

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const lines = [...new FormData(event.currentTarget)]
      .filter(([, value]) => String(value).trim())
      .map(([key, value]) => `${key}: ${value}`)
    const text = `${copy.title}\n\n${lines.join('\n')}`
    setSummary(text)
    if (site.enquiryEmail) {
      window.location.href = `mailto:${site.enquiryEmail}?subject=${encodeURIComponent(copy.title)}&body=${encodeURIComponent(text)}`
    }
  }

  return (
    <Dialog label={copy.title} onClose={onClose}>
      <h2 className="dialog__title">{copy.title}</h2>
      {summary ? (
        <div className="enquiry-done" role="status">
          <p>
            {site.enquiryEmail
              ? 'Your mail app should now be open with this message.'
              : 'Your enquiry is written up below. StoneVyu is a concept brand, so nothing has been sent.'}
          </p>
          <pre>{summary}</pre>
          <button
            type="button"
            className="button button--dark"
            onClick={() => navigator.clipboard?.writeText(summary).then(() => setCopied(true), () => setCopied(false))}
          >
            {copied ? <Check size={18} /> : <Copy size={18} />}
            {copied ? 'Copied' : 'Copy enquiry'}
          </button>
        </div>
      ) : (
        <form className="enquiry" onSubmit={submit}>
          <p>{copy.intro}</p>
          <label>
            Name
            <input name="Name" required autoComplete="name" />
          </label>
          <label>
            Email
            <input name="Email" type="email" required autoComplete="email" />
          </label>
          {mode === 'quote' && (
            <>
              <label>
                Collection
                <select name="Collection" defaultValue={about ?? collections[0].name}>
                  {collections.map((c) => (
                    <option key={c.id}>{c.name}</option>
                  ))}
                  <option>Not sure yet</option>
                </select>
              </label>
              <label>
                Area in square metres
                <input name="Area in square metres" type="number" min="1" inputMode="numeric" />
              </label>
            </>
          )}
          {mode === 'visit' && (
            <label>
              Preferred day
              <input name="Preferred day" type="date" min={today} required />
            </label>
          )}
          <label className="enquiry__wide">
            {copy.message}
            <textarea name="Message" rows={3} required={mode === 'contact'} />
          </label>
          <button type="submit" className="button button--dark">
            Prepare enquiry
          </button>
        </form>
      )}
    </Dialog>
  )
}

function CollectionDetail({ item, onClose }: { item: Collection; onClose: () => void }) {
  const open = useOverlay()
  return (
    <Dialog label={item.name} className="dialog--wide" onClose={onClose}>
      <Picture name={item.texture} alt={`Close-up of ${item.name.toLowerCase()}`} single className="detail__texture" />
      <div className="detail__copy">
        <h2 className="dialog__title">{item.name}</h2>
        <p>{item.detail}</p>
        <dl>
          <dt>Suits</dt>
          <dd>{item.suits.join(', ')}</dd>
          <dt>Finishes</dt>
          <dd>{item.finishes.join(', ')}</dd>
        </dl>
        <button type="button" className="button button--dark" onClick={() => open({ type: 'enquiry', mode: 'quote', about: item.name })}>
          Request a quote
        </button>
      </div>
    </Dialog>
  )
}

function ProjectDetail({ item, onClose }: { item: Project; onClose: () => void }) {
  const credit = register.find((a) => a.out === item.image)
  return (
    <Dialog label={item.title} className={`dialog--photo ${item.portrait ? 'is-portrait' : ''}`} onClose={onClose}>
      <Picture name={item.image} alt={item.alt} portrait={item.portrait} sizes="90vw" className="project-photo" />
      <div className="project-caption">
        <h2 className="dialog__title">{item.title}</h2>
        <p>{item.text}</p>
        <p className="fine">
          Reference photograph by{' '}
          <a href={credit?.page} target="_blank" rel="noreferrer">
            {credit?.by}
          </a>
          . Not a StoneVyu commission.
        </p>
      </div>
    </Dialog>
  )
}

function Credits({ onClose }: { onClose: () => void }) {
  return (
    <Dialog label="Photo and film credits" onClose={onClose}>
      <h2 className="dialog__title">Photo and film credits</h2>
      <p>
        Every picture here is a real photograph or real footage from Pexels, used under the{' '}
        <a href="https://www.pexels.com/license/" target="_blank" rel="noreferrer">
          Pexels License
        </a>{' '}
        and colour graded for this site. The people and places shown do not endorse StoneVyu.
      </p>
      <ul className="credits">
        {register.map((a) => (
          <li key={a.id}>
            <a href={a.page} target="_blank" rel="noreferrer">
              {a.by}
            </a>
            <span>{a.use}</span>
          </li>
        ))}
      </ul>
    </Dialog>
  )
}
