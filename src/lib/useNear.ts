import { useEffect, useState, type RefObject } from 'react'

/** True once the element has come within `margin` of the viewport; used to load heavy media late. */
export function useNear(ref: RefObject<Element | null>, margin = '150% 0px') {
  const [near, setNear] = useState(false)
  useEffect(() => {
    if (!ref.current || near) return
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && setNear(true), { rootMargin: margin })
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [ref, margin, near])
  return near
}
