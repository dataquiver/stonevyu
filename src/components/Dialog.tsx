import { X } from 'lucide-react'
import { useEffect, useRef, type ReactNode } from 'react'
import { lockScroll } from '../lib/scroll'

interface Props {
  label: string
  className?: string
  onClose: () => void
  children: ReactNode
}

/** Native modal dialog: focus trap, Escape and focus return come from the browser. */
export function Dialog({ label, className = '', onClose, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current
    dialog?.showModal()
    lockScroll(true)
    return () => {
      lockScroll(false)
      dialog?.close()
    }
  }, [])
  return (
    <dialog
      ref={ref}
      aria-label={label}
      className={`dialog ${className}`}
      data-lenis-prevent
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="dialog__body">
        <button type="button" className="dialog__close" onClick={onClose} aria-label="Close">
          <X size={22} strokeWidth={1.5} />
        </button>
        {children}
      </div>
    </dialog>
  )
}
