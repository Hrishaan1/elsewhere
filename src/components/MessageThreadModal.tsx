import { Loader2, Send } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { timeAgo } from '../lib/utils'
import { useSocial } from '../store/SocialContext'
import { useToast } from '../store/ToastContext'
import type { ChatMessage } from '../types/social'
import { Modal } from './Modal'

export function MessageThreadModal({
  threadId,
  onClose,
}: {
  threadId: string | null
  onClose: () => void
}) {
  const { account, threads, fetchMessages, subscribeMessages, sendMessage, markThreadRead } =
    useSocial()
  const { showToast } = useToast()
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(false)
  const [sending, setSending] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  const thread = threads.find((entry) => entry.id === threadId)
  const otherName = thread
    ? thread.participantIds
        .filter((uid) => uid !== account?.uid)
        .map((uid) => thread.participantNames[uid])
        .filter(Boolean)
        .join(', ') || 'Conversation'
    : 'Conversation'

  useEffect(() => {
    if (!threadId) return
    setText('')
    setMessages([])
    setLoading(true)
    markThreadRead(threadId)
    const unsubscribe = subscribeMessages(threadId, (next) => {
      setMessages(next)
      setLoading(false)
    })
    return unsubscribe
  }, [markThreadRead, subscribeMessages, threadId])

  useEffect(() => {
    if (threadId && messages.length > 0) markThreadRead(threadId)
  }, [markThreadRead, messages.length, threadId])

  useEffect(() => {
    if (bottomRef.current) bottomRef.current.scrollIntoView({ block: 'end' })
  }, [messages, loading])

  async function handleSend() {
    const clean = text.trim()
    if (!clean || !threadId || sending) return
    setSending(true)
    try {
      await sendMessage(threadId, clean)
      setText('')
      try {
        const next = await fetchMessages(threadId)
        setMessages(next)
      } catch {
        // Live updates will deliver the message when the listener is active.
      }
    } catch {
      showToast('The message could not be sent. Please try again.')
    } finally {
      setSending(false)
    }
  }

  return (
    <Modal
      open={Boolean(threadId)}
      onClose={onClose}
      label={`Conversation with ${otherName}`}
      className="sm:max-w-[520px]"
    >
      <div className="shrink-0 border-b border-line px-5 py-4 sm:px-7">
        <p className="eyebrow mb-1">A quiet word</p>
        <h2 className="font-display text-[24px] font-semibold leading-tight tracking-[-0.02em] text-forest">
          {otherName}
        </h2>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-4 sm:px-7">
        {loading ? (
          <div className="flex items-center justify-center py-10 text-muted">
            <Loader2 size={18} className="animate-spin" />
          </div>
        ) : messages.length === 0 ? (
          <p className="py-10 text-center text-[12px] leading-relaxed text-muted">
            No messages yet. Say hello, or send a challenge from a quest to break the ice.
          </p>
        ) : (
          <div className="space-y-2.5">
            {messages.map((message) => {
              const mine = message.senderUid === account?.uid
              return (
                <div key={message.id} className={mine ? 'flex justify-end' : 'flex justify-start'}>
                  <div
                    className={
                      mine
                        ? 'max-w-[82%] rounded-[16px] rounded-br-[5px] bg-forest px-3.5 py-2.5 text-cream'
                        : 'max-w-[82%] rounded-[16px] rounded-bl-[5px] border border-line bg-paper px-3.5 py-2.5 text-forest'
                    }
                  >
                    <p className="whitespace-pre-wrap text-[12.5px] leading-relaxed">{message.text}</p>
                    <p
                      className={
                        mine
                          ? 'mt-1 text-[8.5px] font-semibold uppercase tracking-[0.1em] text-cream/55'
                          : 'mt-1 text-[8.5px] font-semibold uppercase tracking-[0.1em] text-muted/60'
                      }
                    >
                      {mine ? 'You' : message.senderName.split(' ')[0]} · {timeAgo(message.createdAt)}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <div className="shrink-0 border-t border-line px-4 pb-[calc(14px+env(safe-area-inset-bottom))] pt-3 sm:px-6 sm:pb-4">
        <div className="flex items-end gap-2">
          <textarea
            className="field min-h-[44px] max-h-28 flex-1 resize-none py-2.5 text-[13px]"
            placeholder="Write a message..."
            value={text}
            rows={1}
            maxLength={500}
            onChange={(event) => setText(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && !event.shiftKey) {
                event.preventDefault()
                void handleSend()
              }
            }}
          />
          <button
            type="button"
            className="btn-primary h-[44px] w-[44px] shrink-0 !px-0"
            onClick={handleSend}
            disabled={!text.trim() || sending}
            aria-label="Send message"
          >
            {sending ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
          </button>
        </div>
      </div>
    </Modal>
  )
}
