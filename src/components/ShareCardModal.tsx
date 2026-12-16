import { Download, Loader2, Share2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { INTEREST_MAP } from '../data/interests'
import { MOOD_TEXT } from '../lib/journal'
import { formatDate } from '../lib/levels'
import {
  renderShareCard,
  shareCardBlob,
  shareCardFileName,
} from '../lib/shareCard'
import { useAppStore } from '../store/AppStore'
import { useToast } from '../store/ToastContext'
import { useUI } from '../store/UIContext'
import { Modal } from './Modal'

export function ShareCardModal() {
  const { state, allQuests } = useAppStore()
  const { shareQuestId, closeShareCard } = useUI()
  const { showToast } = useToast()
  const [previewUrl, setPreviewUrl] = useState('')
  const [blob, setBlob] = useState<Blob | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const quest = allQuests.find((candidate) => candidate.id === shareQuestId)
  const completion = state.completions.find((entry) => entry.questId === shareQuestId)
  const canShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function'

  useEffect(() => {
    if (!shareQuestId || !quest || !completion) {
      setPreviewUrl('')
      setBlob(null)
      setError('')
      setBusy(false)
      return
    }
    let cancelled = false
    let objectUrl = ''
    setBusy(true)
    setError('')
    setPreviewUrl('')
    setBlob(null)
    const interest = INTEREST_MAP[quest.category]
    renderShareCard({
      title: quest.title,
      category: interest,
      moodLabel: completion.mood ? MOOD_TEXT[completion.mood] : undefined,
      dateLabel: formatDate(completion.completedAt),
      note: completion.note,
      photoDataUrl: completion.evidence,
    })
      .then(async (canvas) => {
        const nextBlob = await shareCardBlob(canvas)
        if (cancelled) return
        objectUrl = URL.createObjectURL(nextBlob)
        setBlob(nextBlob)
        setPreviewUrl(objectUrl)
        setBusy(false)
      })
      .catch((renderError) => {
        if (cancelled) return
        setError(
          renderError instanceof Error ? renderError.message : 'The share card could not be created.',
        )
        setBusy(false)
      })
    return () => {
      cancelled = true
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [completion, quest, shareQuestId])

  if (!quest || !completion) return null

  function handleDownload() {
    if (!blob) return
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = shareCardFileName(quest!.title)
    document.body.appendChild(link)
    link.click()
    link.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    showToast('Share card downloaded.', 'success')
  }

  async function handleShare() {
    if (!blob) return
    const file = new File([blob], shareCardFileName(quest!.title), { type: 'image/png' })
    if (!navigator.canShare?.({ files: [file] })) {
      showToast('Sharing files is not available here. Download the card instead.')
      return
    }
    try {
      await navigator.share({
        files: [file],
        title: quest!.title,
        text: `I finished “${quest!.title}” on Elsewhere.`,
      })
    } catch (shareError) {
      if ((shareError as Error).name !== 'AbortError') {
        showToast('Sharing did not open. You can download the card instead.')
      }
    }
  }

  return (
    <Modal
      open={Boolean(shareQuestId)}
      onClose={closeShareCard}
      label={`Share card for ${quest.title}`}
      className="sm:max-w-[520px]"
    >
      <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-5 pt-7 sm:px-7">
        <p className="eyebrow mb-1.5">A keepsake to share</p>
        <h2 className="font-display text-[28px] font-semibold leading-[1.05] tracking-[-0.03em] text-forest sm:text-[32px]">
          Share this quest
        </h2>
        <p className="mt-2 text-[12.5px] leading-relaxed text-muted">
          A clean card with the quest, category, mood and your photo.
        </p>

        {busy && (
          <div className="mt-5 flex items-center justify-center gap-2 rounded-[18px] border border-line bg-cream/40 py-16 text-[12px] text-muted">
            <Loader2 size={16} className="animate-spin" />
            Drawing your card...
          </div>
        )}
        {!busy && error && (
          <div className="mt-5 rounded-[16px] border border-terracotta/25 bg-terracotta/10 p-4 text-[12px] leading-relaxed text-ember">
            {error}
          </div>
        )}
        {!busy && !error && previewUrl && (
          <img
            src={previewUrl}
            alt={`Share card for ${quest.title}`}
            className="mt-4 w-full rounded-[18px] border border-line shadow-sm"
          />
        )}
      </div>
      <div className="shrink-0 border-t border-line px-5 pb-[calc(16px+env(safe-area-inset-bottom))] pt-3 sm:px-7 sm:pb-5">
        <div className="flex gap-2">
          <button
            type="button"
            className="btn-primary flex-1"
            onClick={handleDownload}
            disabled={!blob}
          >
            <Download size={15} />
            Download
          </button>
          {canShare && (
            <button
              type="button"
              className="btn-secondary flex-1"
              onClick={() => void handleShare()}
              disabled={!blob}
            >
              <Share2 size={15} />
              Share
            </button>
          )}
        </div>
        {!canShare && (
          <p className="mt-2 text-center text-[10px] text-muted">
            Download the image to share it in any app.
          </p>
        )}
      </div>
    </Modal>
  )
}
