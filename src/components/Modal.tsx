import { X } from 'lucide-react'
import { useEffect, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { cn } from '../lib/utils'

const FOCUSABLE =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'

// Dialogs can stack (a quest detail can open an invite). Only the top one
// should answer Escape and Tab, so closing it leaves the one below open.
const modalStack: symbol[] = []

export function Modal({
  open,
  onClose,
  children,
  labelledBy,
  label,
  className,
  showClose = true,
  closeLabel = 'Close',
}: {
  open: boolean
  onClose: () => void
  children: ReactNode
  labelledBy?: string
  label?: string
  className?: string
  showClose?: boolean
  closeLabel?: string
}) {
  const panelRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const modalId = useRef(Symbol('modal'))
  // Parents usually pass a new inline arrow on each render. Keep the latest
  // handler in a ref so the effect below only runs when the dialog opens;
  // otherwise every keystroke would re-run it and pull focus to the close
  // button.
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose

  useEffect(() => {
    if (!open) return
    const id = modalId.current
    modalStack.push(id)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const previousActive = document.activeElement as HTMLElement | null
    const focusTimer = window.setTimeout(() => {
      if (closeRef.current) closeRef.current.focus()
      else panelRef.current?.focus()
    }, 40)

    function handleKeyDown(event: KeyboardEvent) {
      if (modalStack[modalStack.length - 1] !== id) return
      if (event.key === 'Escape') {
        event.preventDefault()
        onCloseRef.current()
        return
      }
      if (event.key !== 'Tab' || !panelRef.current) return
      const focusable = Array.from(panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        (element) => element.offsetParent !== null,
      )
      if (focusable.length === 0) {
        event.preventDefault()
        panelRef.current.focus()
        return
      }
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      const index = modalStack.lastIndexOf(id)
      if (index !== -1) modalStack.splice(index, 1)
      document.body.style.overflow = previousOverflow
      window.clearTimeout(focusTimer)
      document.removeEventListener('keydown', handleKeyDown)
      previousActive?.focus?.()
    }
  }, [open])

  if (!open) return null

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center sm:p-6">
      <button
        type="button"
        className="modal-backdrop absolute inset-0 cursor-default bg-[#12291f]/50 backdrop-blur-[3px]"
        onClick={onClose}
        aria-label="Close dialog"
        tabIndex={-1}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        aria-label={labelledBy ? undefined : label}
        tabIndex={-1}
        className={cn(
          'modal-panel relative flex max-h-[92dvh] w-full flex-col overflow-hidden bg-paper shadow-[0_24px_80px_rgba(15,36,27,0.28)] outline-none',
          'rounded-t-[28px] sm:max-w-[620px] sm:rounded-[28px]',
          className,
        )}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mx-auto mt-2.5 h-1 w-10 shrink-0 rounded-full bg-forest/15 sm:hidden" />
        {showClose && (
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="absolute right-3 top-3 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-forest/10 bg-paper/90 text-forest shadow-sm backdrop-blur transition hover:bg-cream active:scale-95"
            aria-label={closeLabel}
          >
            <X size={18} />
          </button>
        )}
        {children}
      </div>
    </div>,
    document.body,
  )
}
