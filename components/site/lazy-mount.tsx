"use client"

import * as React from "react"

/** Renders children once the box nears the viewport (keeps the home page cheap). */
export function LazyMount({ children, className, minHeight = 160 }: { children: React.ReactNode; className?: string; minHeight?: number }) {
  const ref = React.useRef<HTMLDivElement>(null)
  const [seen, setSeen] = React.useState(false)
  React.useEffect(() => {
    const el = ref.current
    if (!el || seen) return
    if (typeof IntersectionObserver === "undefined") return setSeen(true)
    const io = new IntersectionObserver(
      (e) => {
        if (e.some((x) => x.isIntersecting)) {
          setSeen(true)
          io.disconnect()
        }
      },
      { rootMargin: "400px 0px" }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [seen])
  return (
    <div ref={ref} className={className} style={seen ? undefined : { minHeight }}>
      {seen ? children : null}
    </div>
  )
}
