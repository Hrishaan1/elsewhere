import { AlertCircle } from 'lucide-react'
import type { ReactNode } from 'react'
import { Modal } from './Modal'

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  destructive = false,
  icon,
}: {
  open: boolean
  onClose: () => void
  onConfirm: () => void
  title: string
  description: string
  confirmLabel?: string
  cancelLabel?: string
  destructive?: boolean
  icon?: ReactNode
}) {
  return (
    <Modal open={open} onClose={onClose} showClose={false} label={title} className="sm:max-w-[420px]">
      <div className="px-6 pb-6 pt-8 sm:px-7">
        <div
          className={`mb-4 flex h-11 w-11 items-center justify-center rounded-full ${
            destructive ? 'bg-terracotta/15 text-[#9a4f37]' : 'bg-sage-soft text-forest'
          }`}
        >
          {icon ?? <AlertCircle size={21} />}
        </div>
        <h2 className="font-display text-[26px] font-semibold leading-tight text-forest">{title}</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">{description}</p>
        <div className="mt-7 flex gap-2.5">
          <button type="button" className="btn-secondary flex-1" onClick={onClose}>
            {cancelLabel}
          </button>
          <button
            type="button"
            className={`flex-1 ${destructive ? 'btn-danger' : 'btn-primary'}`}
            onClick={() => {
              onConfirm()
              onClose()
            }}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  )
}
