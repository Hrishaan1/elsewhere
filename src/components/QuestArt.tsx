import { INTEREST_MAP } from '../data/interests'
import { cn } from '../lib/utils'
import type { Quest } from '../types'

function hashString(input: string): number {
  let hash = 0
  for (let index = 0; index < input.length; index += 1) {
    hash = (hash << 5) - hash + input.charCodeAt(index)
    hash |= 0
  }
  return Math.abs(hash)
}

export function QuestArt({
  quest,
  className,
  variantOffset = 0,
}: {
  quest: Quest
  className?: string
  variantOffset?: number
}) {
  const interest = INTEREST_MAP[quest.category]
  const variant = (hashString(quest.id) + variantOffset) % 6
  const field = interest.artSoft
  const ink = interest.artInk
  const shape = interest.art

  return (
    <div
      className={cn('relative overflow-hidden', className)}
      style={{ backgroundColor: field }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 400 240"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full"
      >
        {variant === 0 && (
          <>
            <circle cx="303" cy="68" r="68" fill={shape} fillOpacity="0.62" />
            <circle cx="303" cy="68" r="48" stroke={ink} strokeOpacity="0.2" strokeWidth="1.2" />
            <path
              d="M-20 190C55 138 110 172 167 142C225 112 268 149 420 101V260H-20V190Z"
              fill={shape}
              fillOpacity="0.45"
            />
            <path
              d="M-20 218C66 168 124 200 196 173C270 146 331 177 420 142V260H-20V218Z"
              fill={ink}
              fillOpacity="0.16"
            />
            <path
              d="M40 209C87 174 126 184 160 161C193 140 226 127 267 119"
              stroke={ink}
              strokeOpacity="0.64"
              strokeWidth="1.3"
              strokeLinecap="round"
              strokeDasharray="2 7"
            />
            <circle cx="267" cy="119" r="3" fill={ink} fillOpacity="0.7" />
            <path d="M64 56V83M50.5 69.5H77.5" stroke={ink} strokeOpacity="0.42" strokeWidth="1.2" />
            <circle cx="351" cy="172" r="2.5" fill={ink} fillOpacity="0.55" />
          </>
        )}

        {variant === 1 && (
          <>
            {[48, 130, 212, 294].map((x, index) => (
              <path
                key={x}
                d={`M${x} 205V108C${x} 73 ${x + 24} 55 ${x + 47} 55C${x + 70} 55 ${x + 94} 73 ${x + 94} 108V205`}
                stroke={ink}
                strokeOpacity={index === 1 ? 0.48 : 0.2}
                strokeWidth="1.4"
              />
            ))}
            <rect x="210" y="91" width="94" height="114" fill={shape} fillOpacity="0.62" />
            <circle cx="257" cy="148" r="24" fill={field} fillOpacity="0.78" />
            <path d="M210 205H304" stroke={ink} strokeOpacity="0.5" />
            <path d="M0 205H400" stroke={ink} strokeOpacity="0.32" />
            <path d="M31 55H67M339 60H369" stroke={ink} strokeOpacity="0.35" strokeLinecap="round" />
            <circle cx="95" cy="78" r="3" fill={ink} fillOpacity="0.45" />
          </>
        )}

        {variant === 2 && (
          <>
            {[0, 1, 2, 3, 4].map((ring) => (
              <path
                key={ring}
                d={`M${-30 + ring * 16} ${116 + ring * 6}C${30 + ring * 10} ${52 - ring * 8} ${93 + ring * 9} ${189 - ring * 10} ${168 + ring * 8} ${111 + ring * 5}C${242 + ring * 7} ${32 - ring * 5} ${319 + ring * 7} ${174 - ring * 6} ${435 - ring * 8} ${98 - ring * 2}`}
                stroke={ink}
                strokeOpacity={0.18 + ring * 0.045}
                strokeWidth="1.2"
              />
            ))}
            <path d="M244 177L302 74L351 177H244Z" fill={shape} fillOpacity="0.58" />
            <path d="M277 142L302 101L320 137L302 151L277 142Z" fill={field} fillOpacity="0.55" />
            <path d="M60 52V75M48.5 63.5H71.5" stroke={ink} strokeOpacity="0.5" strokeLinecap="round" />
            <circle cx="217" cy="53" r="2.5" fill={ink} fillOpacity="0.6" />
          </>
        )}

        {variant === 3 && (
          <>
            <circle cx="115" cy="102" r="66" fill={shape} fillOpacity="0.46" />
            <path
              d="M272 219C265 171 277 132 307 92"
              stroke={ink}
              strokeOpacity="0.55"
              strokeWidth="1.3"
              strokeLinecap="round"
            />
            {[
              { x: 290, y: 114, r: -35 },
              { x: 279, y: 147, r: 34 },
              { x: 302, y: 170, r: -22 },
              { x: 278, y: 192, r: 42 },
            ].map((leaf) => (
              <ellipse
                key={`${leaf.x}-${leaf.y}`}
                cx={leaf.x}
                cy={leaf.y}
                rx="22"
                ry="8"
                fill={shape}
                fillOpacity="0.62"
                transform={`rotate(${leaf.r} ${leaf.x} ${leaf.y})`}
              />
            ))}
            <path
              d="M60 187C130 170 197 178 249 194"
              stroke={ink}
              strokeOpacity="0.28"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
            <path d="M53 53H72M62.5 43.5V62.5" stroke={ink} strokeOpacity="0.42" strokeLinecap="round" />
            <circle cx="331" cy="62" r="3" stroke={ink} strokeOpacity="0.45" />
          </>
        )}

        {variant === 4 && (
          <>
            {Array.from({ length: 24 }).map((_, index) => {
              const column = index % 6
              const row = Math.floor(index / 6)
              if ((column + row) % 3 !== 0) return null
              return (
                <rect
                  key={index}
                  x={239 + column * 22}
                  y={47 + row * 22}
                  width="18"
                  height="18"
                  rx="2"
                  fill={shape}
                  fillOpacity={0.35 + (index % 4) * 0.08}
                />
              )
            })}
            <circle cx="122" cy="122" r="67" stroke={ink} strokeOpacity="0.36" strokeWidth="1.4" />
            <circle cx="122" cy="122" r="44" fill={shape} fillOpacity="0.58" />
            <circle cx="122" cy="122" r="17" fill={field} fillOpacity="0.72" />
            <path
              d="M-10 198C78 170 128 213 208 188C288 163 342 197 420 171"
              stroke={ink}
              strokeOpacity="0.32"
              strokeWidth="1.2"
            />
            <path d="M36 54H63M80 42H103" stroke={ink} strokeOpacity="0.28" strokeLinecap="round" />
          </>
        )}

        {variant === 5 && (
          <>
            <circle cx="202" cy="121" r="92" stroke={ink} strokeOpacity="0.16" strokeWidth="1.2" />
            <circle
              cx="202"
              cy="121"
              r="68"
              stroke={ink}
              strokeOpacity="0.28"
              strokeWidth="1.1"
              strokeDasharray="2 6"
            />
            <circle cx="202" cy="121" r="42" fill={shape} fillOpacity="0.54" />
            <circle cx="202" cy="121" r="16" fill={field} fillOpacity="0.8" />
            <circle cx="272" cy="61" r="7" fill={shape} fillOpacity="0.8" />
            <circle cx="131" cy="171" r="4" fill={ink} fillOpacity="0.38" />
            <path d="M55 55V84M40.5 69.5H69.5" stroke={ink} strokeOpacity="0.44" strokeLinecap="round" />
            <path
              d="M313 168C331 160 345 160 362 166"
              stroke={ink}
              strokeOpacity="0.32"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
            <path
              d="M30 188C57 179 73 183 91 194"
              stroke={ink}
              strokeOpacity="0.26"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
          </>
        )}

        <path
          d="M0 232H400"
          stroke={ink}
          strokeOpacity="0.1"
          strokeWidth="0.8"
          strokeDasharray="1 12"
        />
      </svg>
    </div>
  )
}
