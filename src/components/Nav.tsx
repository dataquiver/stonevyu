import { Menu, X } from 'lucide-react'
import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { nav, site } from '../content'
import { lockScroll, scrollToTarget } from '../lib/scroll'
import { useOverlay } from './overlays'

/** Follows the section under the bar: its colours, its name, and hide on scroll down. */
export function Nav() {
  const [open, setOpen] = useState(false)
  const [current, setCurrent] = useState('')
  const [tone, setTone] = useState('dark')
  const [hidden, setHidden] = useState(false)
  const overlay = useOverlay()
  const toggle = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    let last = window.scrollY
    let queued = false
    const update = () => {
      queued = false
      const sections = [...document.querySelectorAll<HTMLElement>('[data-tone]')]
      const under = sections.findLast((s) => s.getBoundingClientRect().top <= 40)
      if (under) {
        setTone(under.dataset.tone ?? 'dark')
        setCurrent(under.id)
      }
      const y = window.scrollY
      if (Math.abs(y - last) > 6) {
        setHidden(y > last && y > window.innerHeight * 0.4)
        last = y
      }
    }
    const onScroll = () => {
      if (queued) return
      queued = true
      requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    // Sections can change tone without scrolling, e.g. the marble grounds.
    const observer = new MutationObserver(onScroll)
    observer.observe(document.querySelector('main')!, { subtree: true, attributeFilter: ['data-tone'] })
    return () => {
      window.removeEventListener('scroll', onScroll)
      observer.disconnect()
    }
  }, [])

  useEffect(() => {
    if (!open) return
    lockScroll(true)
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      toggle.current?.focus()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      lockScroll(false)
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  const go = (id: string) => (event: MouseEvent) => {
    event.preventDefault()
    setOpen(false)
    // Let the menu release the scroll lock first.
    requestAnimationFrame(() => scrollToTarget(id === 'top' ? 0 : id))
    history.replaceState(null, '', id === 'top' ? window.location.pathname : `#${id}`)
  }

  return (
    <header className={`nav nav--${open ? 'dark' : tone} ${hidden && !open ? 'is-hidden' : ''} ${open ? 'is-open' : ''}`}>
      <a className="nav__brand" href="#top" onClick={go('top')}>
        {site.name}
      </a>
      <nav id="site-menu" className="nav__links" aria-label="Main">
        {nav.map((item) => (
          <a key={item.id} href={`#${item.id}`} onClick={go(item.id)} aria-current={current === item.id ? 'true' : undefined}>
            {item.label}
          </a>
        ))}
        <button
          type="button"
          className="nav__quote"
          onClick={() => {
            setOpen(false)
            overlay({ type: 'enquiry', mode: 'quote' })
          }}
        >
          Request a quote
        </button>
      </nav>
      <button
        ref={toggle}
        type="button"
        className="nav__toggle"
        aria-expanded={open}
        aria-controls="site-menu"
        aria-label={open ? 'Close menu' : 'Open menu'}
        onClick={() => setOpen(!open)}
      >
        {open ? <X size={26} strokeWidth={1.4} /> : <Menu size={26} strokeWidth={1.4} />}
      </button>
    </header>
  )
}
