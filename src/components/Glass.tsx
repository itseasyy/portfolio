import { useEffect, useId, useRef, useState, type PointerEvent, type ReactNode } from "react"

// Only Chromium can run SVG filters on a backdrop. Others get frosted glass.
// Skipped on touch devices, where it costs too much.
const canRefract =
  typeof navigator !== "undefined" && "userAgentData" in navigator && !window.matchMedia("(pointer: coarse)").matches

function lensMap(w: number, h: number) {
  const edge = Math.min(w, h) * 0.18
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
    <linearGradient id="r" x1="1" x2="0"><stop stop-color="#000"/><stop offset="1" stop-color="#f00"/></linearGradient>
    <linearGradient id="b" x1="0" x2="0" y1="1" y2="0"><stop stop-color="#000"/><stop offset="1" stop-color="#00f"/></linearGradient>
    <rect width="${w}" height="${h}" fill="url(#r)"/>
    <rect width="${w}" height="${h}" fill="url(#b)" style="mix-blend-mode:difference"/>
    <rect x="${edge}" y="${edge}" width="${w - edge * 2}" height="${h - edge * 2}" rx="${h / 2}" fill="#808080" style="filter:blur(${edge * 0.7}px)"/>
  </svg>`
  return `data:image/svg+xml,${encodeURIComponent(svg)}`
}

export default function Glass({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const id = "lens" + useId().replace(/\W/g, "")
  const [size, setSize] = useState({ w: 0, h: 0 })

  useEffect(() => {
    const el = ref.current!
    const observer = new ResizeObserver(() => setSize({ w: el.offsetWidth, h: el.offsetHeight }))
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  // Highlight that follows the pointer
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`)
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`)
  }

  const refract = canRefract && size.w > 0

  return (
    <div
      ref={ref}
      onPointerMove={move}
      className={`glass ${className}`}
      style={refract ? { backdropFilter: `url(#${id}) blur(3px) saturate(180%)` } : undefined}
    >
      {refract && (
        <svg aria-hidden className="absolute h-0 w-0">
          <filter id={id} colorInterpolationFilters="sRGB">
            <feImage href={lensMap(size.w, size.h)} x="0" y="0" width={size.w} height={size.h} result="map" />
            <feDisplacementMap in="SourceGraphic" in2="map" scale="45" xChannelSelector="R" yChannelSelector="B" />
          </filter>
        </svg>
      )}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-[inherit]"
        style={{ background: "radial-gradient(120px circle at var(--mx,30%) var(--my,0%), #ffffff26, transparent)" }}
      />
      <div className="relative">{children}</div>
    </div>
  )
}