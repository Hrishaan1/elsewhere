import { Check, Info } from 'lucide-react'
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'

type ToastKind = 'default' | 'success' | 'info'

interface ToastItem {
  id: number
  message: string
  kind: ToastKind
}

interface ToastContextValue {
  showToast: (message: string, kind?: ToastKind) => void
}

const ToastContext = createContext<ToastContextValue | null>(null)

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([])
  const nextId = useRef(1)
  const timeouts = useRef<number[]>([])

  const showToast = useCallback((message: string, kind: ToastKind = 'default') => {
    const id = nextId.current++
    setToasts((current) => [...current.slice(-2), { id, message, kind }])
    const timeout = window.setTimeout(() => {
      setToasts((current) => current.filter((toast) => toast.id !== id))
    }, 3200)
    timeouts.current.push(timeout)
  }, [])

  // Keep provider mounts tidy if the app is ever embedded or unmounted.
  useEffect(() => {
    const pending = timeouts.current
    return () => {
      for (const timeout of pending) window.clearTimeout(timeout)
    }
  }, [])

  const value = useMemo(() => ({ showToast }), [showToast])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        className="pointer-events-none fixed inset-x-0 bottom-[calc(92px+env(safe-area-inset-bottom))] z-[90] flex flex-col items-center gap-2 px-5"
        aria-live="polite"
        role="status"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className="toast-in flex max-w-[380px] items-center gap-2.5 rounded-full border border-white/10 bg-forest px-4 py-2.5 text-sm font-medium text-cream shadow-[0_12px_30px_rgba(24,59,44,0.26)]"
          >
            {toast.kind === 'success' ? (
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-cream/15">
                <Check size={12} strokeWidth={3} />
              </span>
            ) : (
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-cream/15">
                <Info size={12} strokeWidth={2.5} />
              </span>
            )}
            <span>{toast.message}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast(): ToastContextValue {
  const context = useContext(ToastContext)
  if (!context) throw new Error('useToast must be used inside ToastProvider')
  return context
}
