import { Braces, Copy, FileText } from 'lucide-react'
import { useMemo } from 'react'
import {
  buildJournalEntries,
  buildJournalJson,
  buildJournalMarkdown,
  buildJournalReadable,
  downloadTextFile,
} from '../lib/journal'
import { useAppStore } from '../store/AppStore'
import { useToast } from '../store/ToastContext'
import { Modal } from './Modal'

async function copyText(text: string): Promise<void> {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text)
    return
  }
  const area = document.createElement('textarea')
  area.value = text
  area.style.position = 'fixed'
  area.style.opacity = '0'
  document.body.appendChild(area)
  area.select()
  const copied = document.execCommand('copy')
  area.remove()
  if (!copied) throw new Error('Copy failed.')
}

export function JournalExportModal({
  open,
  onClose,
}: {
  open: boolean
  onClose: () => void
}) {
  const { state, allQuests } = useAppStore()
  const { showToast } = useToast()
  const entries = useMemo(() => buildJournalEntries(state, allQuests), [allQuests, state])
  const readable = useMemo(
    () => buildJournalReadable(entries, state.profile.name),
    [entries, state.profile.name],
  )
  const markdown = useMemo(
    () => buildJournalMarkdown(entries, state.profile.name),
    [entries, state.profile.name],
  )
  const json = useMemo(
    () => buildJournalJson(entries, state.profile.name),
    [entries, state.profile.name],
  )
  const photos = entries.filter((entry) => entry.photo).slice(0, 6)

  async function handleCopy() {
    try {
      await copyText(readable)
      showToast('Journal text copied.', 'success')
    } catch {
      showToast('Could not copy. Select the text and copy it manually.')
    }
  }

  function handleDownload(kind: 'md' | 'json') {
    const date = new Date().toISOString().slice(0, 10)
    if (kind === 'md') {
      downloadTextFile(
        `elsewhere-journal-${date}.md`,
        markdown,
        'text/markdown;charset=utf-8',
      )
    } else {
      downloadTextFile(
        `elsewhere-journal-${date}.json`,
        json,
        'application/json;charset=utf-8',
      )
    }
    showToast('Journal downloaded.', 'success')
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      label="Export your journal"
      className="sm:max-w-[620px]"
    >
      <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-5 pt-7 sm:px-7">
        <p className="eyebrow mb-1.5">Take it with you</p>
        <h2 className="font-display text-[30px] font-semibold leading-none tracking-[-0.03em] text-forest">
          Export journal
        </h2>
        <p className="mt-2 text-[12.5px] leading-relaxed text-muted">
          {entries.length} completed {entries.length === 1 ? 'quest' : 'quests'} with notes,
          moods, dates and photos. Download one file, or copy the readable view.
        </p>

        {entries.length === 0 ? (
          <div className="mt-5 rounded-[16px] border border-forest/10 bg-cream/45 p-5 text-center text-[12px] leading-relaxed text-muted">
            Nothing to export yet. Finish a quest and it will appear here with its memory.
          </div>
        ) : (
          <>
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                className="btn-secondary min-h-[38px] !px-3 text-[11px]"
                onClick={() => void handleCopy()}
              >
                <Copy size={13} />
                Copy readable text
              </button>
              <button
                type="button"
                className="btn-secondary min-h-[38px] !px-3 text-[11px]"
                onClick={() => handleDownload('md')}
              >
                <FileText size={13} />
                Download Markdown
              </button>
              <button
                type="button"
                className="btn-secondary min-h-[38px] !px-3 text-[11px]"
                onClick={() => handleDownload('json')}
              >
                <Braces size={13} />
                Download JSON
              </button>
            </div>

            <div className="mt-4 rounded-[16px] border border-line bg-cream/45 p-4">
              <p className="mb-2 text-[9.5px] font-extrabold uppercase tracking-[0.16em] text-sage-dark">
                Readable view
              </p>
              <pre className="max-h-[280px] overflow-y-auto whitespace-pre-wrap break-words font-sans text-[11.5px] leading-relaxed text-forest/80">
                {readable}
              </pre>
              {photos.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2 border-t border-line pt-3">
                  {photos.map((entry) => (
                    <img
                      key={entry.questId}
                      src={entry.photo}
                      alt={`Photo from ${entry.title}`}
                      className="h-14 w-14 rounded-[10px] object-cover"
                    />
                  ))}
                </div>
              )}
            </div>
            <p className="mt-2 text-[10px] leading-relaxed text-muted">
              The downloaded files include your photos. The readable view lists them as included.
            </p>
          </>
        )}
      </div>
      <div className="shrink-0 border-t border-line px-5 pb-[calc(16px+env(safe-area-inset-bottom))] pt-3 sm:px-7 sm:pb-5">
        <button type="button" className="btn-primary w-full" onClick={onClose}>
          Close
        </button>
      </div>
    </Modal>
  )
}
