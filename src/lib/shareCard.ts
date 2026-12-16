import type { Interest } from '../data/interests'

export interface ShareCardInput {
  title: string
  category: Interest
  moodLabel?: string
  dateLabel: string
  note?: string
  photoDataUrl?: string
}

const CARD_WIDTH = 1080
const CARD_HEIGHT = 1350
const CREAM = '#f5efe3'
const PAPER = '#fffcf5'
const FOREST = '#183b2c'
const MUTED = '#6d7469'

function roundedRect(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
): void {
  const r = Math.min(radius, width / 2, height / 2)
  context.beginPath()
  context.moveTo(x + r, y)
  context.arcTo(x + width, y, x + width, y + height, r)
  context.arcTo(x + width, y + height, x, y + height, r)
  context.arcTo(x, y + height, x, y, r)
  context.arcTo(x, y, x + width, y, r)
  context.closePath()
}

function wrapLines(
  context: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] {
  const words = text.trim().split(/\s+/)
  const lines: string[] = []
  let line = ''
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word
    if (context.measureText(candidate).width <= maxWidth || lines.length >= maxLines - 1) {
      line = candidate
    } else {
      lines.push(line)
      line = word
    }
  }
  if (line) lines.push(line)
  if (lines.length > maxLines) {
    const trimmed = lines.slice(0, maxLines)
    trimmed[maxLines - 1] = `${trimmed[maxLines - 1].replace(/\s+\S*$/, '')}…`
    return trimmed
  }
  return lines
}

function loadPhoto(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => resolve(null)
    image.src = src
  })
}

export async function renderShareCard(input: ShareCardInput): Promise<HTMLCanvasElement> {
  const canvas = document.createElement('canvas')
  canvas.width = CARD_WIDTH
  canvas.height = CARD_HEIGHT
  const context = canvas.getContext('2d')
  if (!context) throw new Error('This browser cannot draw the share card.')

  // Warm paper backdrop with a soft category wash at the top.
  context.fillStyle = CREAM
  context.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT)
  context.fillStyle = `${input.category.artSoft}cc`
  context.beginPath()
  context.arc(CARD_WIDTH - 80, 90, 300, 0, Math.PI * 2)
  context.fill()
  context.fillStyle = `${input.category.art}55`
  context.beginPath()
  context.arc(CARD_WIDTH - 250, 250, 180, 0, Math.PI * 2)
  context.fill()

  // Inner paper frame.
  roundedRect(context, 48, 48, CARD_WIDTH - 96, CARD_HEIGHT - 96, 40)
  context.fillStyle = PAPER
  context.fill()
  context.lineWidth = 2
  context.strokeStyle = 'rgba(24, 59, 44, 0.14)'
  context.stroke()

  // Brand line.
  context.fillStyle = FOREST
  context.font = '700 26px "DM Sans Variable", "DM Sans", sans-serif'
  context.fillText('E L S E W H E R E', 104, 126)
  context.textAlign = 'right'
  context.fillStyle = MUTED
  context.font = '600 22px "DM Sans Variable", "DM Sans", sans-serif'
  context.fillText(input.dateLabel, CARD_WIDTH - 104, 126)
  context.textAlign = 'left'

  // Category pill.
  const categoryLabel = input.category.label.toUpperCase()
  context.font = '700 23px "DM Sans Variable", "DM Sans", sans-serif'
  const pillWidth = context.measureText(categoryLabel).width + 62
  roundedRect(context, 104, 168, pillWidth, 52, 26)
  context.fillStyle = input.category.bg
  context.fill()
  context.fillStyle = input.category.ink
  context.fillText(categoryLabel, 130, 203)

  let cursorY = 258
  const photo = input.photoDataUrl ? await loadPhoto(input.photoDataUrl) : null
  if (photo) {
    const photoWidth = CARD_WIDTH - 208
    const photoHeight = 440
    context.save()
    roundedRect(context, 104, cursorY, photoWidth, photoHeight, 30)
    context.clip()
    const scale = Math.max(photoWidth / photo.width, photoHeight / photo.height)
    const drawWidth = photo.width * scale
    const drawHeight = photo.height * scale
    context.drawImage(
      photo,
      104 + (photoWidth - drawWidth) / 2,
      cursorY + (photoHeight - drawHeight) / 2,
      drawWidth,
      drawHeight,
    )
    context.restore()
    cursorY += photoHeight + 54
  }

  // Title.
  context.fillStyle = FOREST
  context.font = '600 72px "Fraunces Variable", Fraunces, Georgia, serif'
  const titleLines = wrapLines(context, input.title, CARD_WIDTH - 208, photo ? 2 : 4)
  for (const line of titleLines) {
    context.fillText(line, 104, cursorY + 66)
    cursorY += 82
  }

  cursorY += 18

  // Mood line.
  const mood = input.moodLabel ? `Mood: ${input.moodLabel}` : 'Quest complete'
  context.font = '700 27px "DM Sans Variable", "DM Sans", sans-serif'
  const moodWidth = context.measureText(mood).width + 64
  roundedRect(context, 104, cursorY, moodWidth, 58, 29)
  context.fillStyle = FOREST
  context.fill()
  context.fillStyle = CREAM
  context.fillText(mood, 132, cursorY + 38)
  cursorY += 96

  // Optional note, kept short on the card so it stays clean.
  if (input.note && cursorY < CARD_HEIGHT - 260) {
    context.fillStyle = 'rgba(24, 59, 44, 0.72)'
    context.font = 'italic 400 31px "Fraunces Variable", Fraunces, Georgia, serif'
    const noteLines = wrapLines(context, `“${input.note}”`, CARD_WIDTH - 208, 2)
    for (const line of noteLines) {
      context.fillText(line, 104, cursorY + 22)
      cursorY += 42
    }
  }

  // Footer mark.
  context.strokeStyle = 'rgba(24, 59, 44, 0.14)'
  context.lineWidth = 2
  context.beginPath()
  context.moveTo(104, CARD_HEIGHT - 152)
  context.lineTo(CARD_WIDTH - 104, CARD_HEIGHT - 152)
  context.stroke()

  context.fillStyle = FOREST
  context.font = '700 26px "DM Sans Variable", "DM Sans", sans-serif'
  context.fillText('There’s more out there.', 104, CARD_HEIGHT - 102)
  context.textAlign = 'right'
  context.fillStyle = MUTED
  context.font = '600 21px "DM Sans Variable", "DM Sans", sans-serif'
  context.fillText('elsewhere', CARD_WIDTH - 104, CARD_HEIGHT - 102)
  context.textAlign = 'left'

  return canvas
}

export function shareCardBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob)
      else reject(new Error('The share card could not be created.'))
    }, 'image/png')
  })
}

export function shareCardFileName(title: string): string {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48)
  return `elsewhere-${slug || 'quest'}.png`
}
