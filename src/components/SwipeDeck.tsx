import { Compass, RotateCcw } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { cn } from '../lib/utils'
import type { Quest } from '../types'
import { QuestCard } from './QuestCard'

export function SwipeDeck({
  deck,
  onOpen,
  onSave,
  onSkip,
  onReset,
}: {
  deck: Quest[]
  onOpen: (questId: string) => void
  onSave: (questId: string) => void
  onSkip: (questId: string) => void
  onReset?: () => void
}) {
  const [dragX, setDragX] = useState(0)
  const [dragging, setDragging] = useState(false)
  const [exitDirection, setExitDirection] = useState<'left' | 'right' | null>(null)
  const start = useRef({ x: 0, y: 0, pointerId: -1 })
  const didDrag = useRef(false)
  const timeout = useRef<number | null>(null)
  const card = deck[0]

  useEffect(() => {
    return () => {
      if (timeout.current) window.clearTimeout(timeout.current)
    }
  }, [])

  useEffect(() => {
    setDragX(0)
    setDragging(false)
    setExitDirection(null)
  }, [card?.id])

  function resolve(direction: 'left' | 'right') {
    if (!card || exitDirection) return
    setExitDirection(direction)
    setDragging(false)
    timeout.current = window.setTimeout(() => {
      if (direction === 'right') onSave(card.id)
      else onSkip(card.id)
      setExitDirection(null)
      setDragX(0)
    }, 250)
  }

  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    start.current = { x: event.clientX, y: event.clientY, pointerId: event.pointerId }
    didDrag.current = false
    setDragging(true)
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (!dragging || start.current.pointerId !== event.pointerId) return
    const deltaX = event.clientX - start.current.x
    const deltaY = event.clientY - start.current.y
    if (Math.abs(deltaY) > Math.abs(deltaX) + 12 && Math.abs(deltaY) > 20) {
      setDragging(false)
      setDragX(0)
      return
    }
    if (Math.abs(deltaX) > 8) didDrag.current = true
    setDragX(deltaX)
  }

  function handlePointerUp(event: React.PointerEvent<HTMLDivElement>) {
    if (!dragging || start.current.pointerId !== event.pointerId) return
    setDragging(false)
    if (dragX > 104) resolve('right')
    else if (dragX < -104) resolve('left')
    else {
      setDragX(0)
      window.setTimeout(() => {
        didDrag.current = false
      }, 0)
    }
  }

  if (!card) {
    return (
      <div className="paper-card relative overflow-hidden px-6 py-10 text-center">
        <div className="relative mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-sage-soft text-forest">
          <Compass size={25} strokeWidth={1.6} />
        </div>
        <h3 className="font-display text-[25px] font-semibold text-forest">
          That&apos;s the whole trail
        </h3>
        <p className="mx-auto mt-2 max-w-[330px] text-sm leading-relaxed text-muted">
          You have seen every quest in this corner of Elsewhere. Revisit the ones you passed, or
          change the filter for a different path.
        </p>
        {onReset && (
          <button type="button" className="btn-secondary mx-auto mt-5" onClick={onReset}>
            <RotateCcw size={14} />
            Revisit skipped quests
          </button>
        )}
      </div>
    )
  }

  const intent =
    exitDirection ??
    (Math.abs(dragX) > 42 ? (dragX > 0 ? 'right' : 'left') : null)
  const transform = exitDirection
    ? `translateX(${exitDirection === 'right' ? '125%' : '-125%'}) rotate(${
        exitDirection === 'right' ? 18 : -18
      }deg)`
    : `translateX(${dragX}px) rotate(${dragX / 26}deg)`

  return (
    <div>
      <div className="relative">
        <div
          className="absolute inset-x-5 bottom-[-10px] top-3 rounded-[24px] border border-forest/10 bg-[#eee8db]"
          aria-hidden="true"
        />
        <div
          className="absolute inset-x-2.5 bottom-[-5px] top-1.5 rounded-[24px] border border-forest/10 bg-[#f7f2e8]"
          aria-hidden="true"
        />
        <div
          onClickCapture={(event) => {
            if (didDrag.current) {
              event.preventDefault()
              event.stopPropagation()
              didDrag.current = false
            }
          }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={() => {
            setDragging(false)
            setDragX(0)
          }}
          style={{ transform, opacity: exitDirection ? 0.7 : 1 }}
          className={cn(
            'relative z-10 select-none touch-pan-y will-change-transform',
            dragging
              ? 'cursor-grabbing transition-none'
              : 'cursor-grab transition-[transform,opacity] duration-300 ease-out',
          )}
        >
          <QuestCard
            quest={card}
            onOpen={() => onOpen(card.id)}
            onSave={() => resolve('right')}
            onSkip={() => resolve('left')}
            swipeIntent={intent}
            className="shadow-[0_18px_46px_rgba(24,59,44,0.12)]"
          />
        </div>
      </div>
      <div className="mt-4 flex items-center justify-center gap-4 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted/70">
        <span className="flex items-center gap-1.5">
          <span className="text-terracotta">←</span> skip
        </span>
        <span className="h-1 w-1 rounded-full bg-forest/15" />
        <span className="flex items-center gap-1.5">
          save <span className="text-sage-dark">→</span>
        </span>
      </div>
    </div>
  )
}
