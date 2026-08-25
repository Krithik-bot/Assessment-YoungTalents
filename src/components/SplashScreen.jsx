import { useEffect, useState } from 'react'

// Last element to animate in is .splash-bar, which starts at 850ms and
// takes 500ms (see index.css) — HOLD_MS is that end point plus a fixed
// pause before the exit fade begins.
const LAST_ANIMATION_END_MS = 850 + 500
const PAUSE_AFTER_ANIMATION_MS = 500
const HOLD_MS = LAST_ANIMATION_END_MS + PAUSE_AFTER_ANIMATION_MS
const EXIT_MS = 350

export default function SplashScreen({ onFinish }) {
  const [exiting, setExiting] = useState(false)

  useEffect(() => {
    const exitTimer = setTimeout(() => setExiting(true), HOLD_MS)
    const finishTimer = setTimeout(onFinish, HOLD_MS + EXIT_MS)
    return () => {
      clearTimeout(exitTimer)
      clearTimeout(finishTimer)
    }
  }, [onFinish])

  const handleSkip = () => {
    if (exiting) return
    setExiting(true)
    setTimeout(onFinish, EXIT_MS)
  }

  return (
    <div
      className={`splash-screen${exiting ? ' splash-exiting' : ''}`}
      onClick={handleSkip}
      role="presentation"
    >
      <div className="splash-sun-frame">
        <img src="/favicon.svg" alt="" className="splash-sun" />
      </div>
      <div className="splash-wordmark-crop">
        <img src="/sunrise-logo-vertical.svg" alt="Sunrise" className="splash-wordmark-img" />
      </div>
      <p className="splash-title">Assessment-YoungTalents</p>
      <div className="splash-bar" />
    </div>
  )
}
