import { useCallback, useEffect, useState } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Footer } from './components/Footer'
import { Nav } from './components/Nav'
import { OverlayProvider } from './components/overlays'
import { Preloader } from './components/Preloader'
import { useStillScenes } from './lib/env'
import { lockScroll, startSmoothScroll } from './lib/scroll'
import { Collections } from './sections/Collections'
import { FinalCta } from './sections/FinalCta'
import { Journey } from './sections/Journey'
import { MarbleExperience } from './sections/MarbleExperience'
import { Projects } from './sections/Projects'
import { Prologue } from './sections/Prologue'
import { Spaces } from './sections/Spaces'
import { WhyUs } from './sections/WhyUs'

export function App() {
  const [ready, setReady] = useState(useStillScenes)
  const markReady = useCallback(() => setReady(true), [])

  useEffect(() => {
    startSmoothScroll()
    // Text metrics change when the web fonts arrive, and pinned lengths depend on them.
    document.fonts.ready.then(() => ScrollTrigger.refresh())
    // Never keep anyone waiting on a slow connection.
    const timer = window.setTimeout(markReady, 7000)
    return () => window.clearTimeout(timer)
  }, [markReady])

  useEffect(() => lockScroll(!ready), [ready])

  return (
    <OverlayProvider>
      <a className="skip-link" href="#collections">
        Skip the introduction
      </a>
      <Preloader done={ready} />
      <Nav />
      <main className={ready ? 'is-ready' : ''}>
        <Prologue onReady={markReady} />
        <Collections />
        <MarbleExperience />
        <Spaces />
        <WhyUs />
        <Journey />
        <Projects />
        <FinalCta />
      </main>
      <Footer />
    </OverlayProvider>
  )
}
