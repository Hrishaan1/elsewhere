export function AmbientField() {
  return (
    <div
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      aria-hidden="true"
    >
      <svg
        className="absolute -left-24 top-[16%] h-[320px] w-[420px] text-forest opacity-[0.07]"
        viewBox="0 0 420 320"
        fill="none"
      >
        {[0, 1, 2, 3, 4].map((index) => (
          <path
            key={index}
            d={`M${-40 + index * 17} ${170 + index * 4}C${50 + index * 11} ${58 - index * 7} ${148 + index * 12} ${252 - index * 8} ${248 + index * 13} ${131 + index * 2}C${325 + index * 14} ${39 - index * 2} ${389 + index * 15} ${190 - index * 4} ${465 - index * 7} ${97 + index * 6}`}
            stroke="currentColor"
            strokeWidth="1"
          />
        ))}
      </svg>
      <svg
        className="absolute -right-28 bottom-[8%] h-[360px] w-[460px] text-sage-dark opacity-[0.08]"
        viewBox="0 0 460 360"
        fill="none"
      >
        {[0, 1, 2, 3, 4, 5].map((index) => (
          <path
            key={index}
            d={`M${-40 + index * 16} ${281 - index * 3}C${52 + index * 9} ${333 - index * 5} ${97 + index * 13} ${115 + index * 8} ${229 + index * 10} ${174 - index * 9}C${322 + index * 7} ${214 - index * 6} ${381 + index * 11} ${89 + index * 5} ${480 - index * 9} ${143 + index * 4}`}
            stroke="currentColor"
            strokeWidth="1"
          />
        ))}
      </svg>
      <div className="absolute left-[9%] top-[7%] h-1.5 w-1.5 rounded-full bg-terracotta/35" />
      <div className="absolute right-[16%] top-[24%] h-1 w-1 rounded-full bg-forest/20" />
    </div>
  )
}
