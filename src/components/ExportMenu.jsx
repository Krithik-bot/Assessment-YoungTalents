import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

export default function ExportMenu({ label = 'Exportieren', options }) {
  const [open, setOpen] = useState(false)
  const [menuStyle, setMenuStyle] = useState(null)
  const rootRef = useRef(null)
  const triggerRef = useRef(null)
  const menuRef = useRef(null)

  useEffect(() => {
    if (!open) return
    const handleOutside = (e) => {
      const insideTrigger = rootRef.current && rootRef.current.contains(e.target)
      const insideMenu = menuRef.current && menuRef.current.contains(e.target)
      if (!insideTrigger && !insideMenu) setOpen(false)
    }
    document.addEventListener('pointerdown', handleOutside)
    return () => document.removeEventListener('pointerdown', handleOutside)
  }, [open])

  const toggleOpen = () => {
    if (!open && triggerRef.current) {
      // Positioned via a fixed-viewport rect computed from the trigger,
      // rather than CSS position:absolute relative to .export-menu — this
      // card can sit inside scroll-clipped containers (the swipe carousel,
      // the rounded card's own overflow:hidden), and position:absolute
      // there gets silently clipped instead of showing.
      const rect = triggerRef.current.getBoundingClientRect()
      // At least 240px regardless of the trigger's width — narrower
      // buttons (e.g. in the Lernende cards) would otherwise force labels
      // like "Als Dokument (PDF)" to wrap.
      const width = Math.max(rect.width, 240)
      // Prefer left-aligned with the trigger (its natural position). If that
      // would run off the right edge, right-align with the trigger instead
      // of just clamping to a screen-relative max — clamping ignored where
      // the trigger actually was and left the menu visibly floating away
      // from its own button on narrower screens.
      let left = rect.left
      if (left + width > window.innerWidth - 8) {
        left = rect.right - width
      }
      left = Math.max(8, Math.min(left, window.innerWidth - width - 8))
      setMenuStyle({
        position: 'fixed',
        top: rect.bottom + 6,
        left,
        width,
      })
    }
    setOpen((v) => !v)
  }

  return (
    <div className="export-menu" ref={rootRef}>
      <button
        ref={triggerRef}
        type="button"
        className="btn btn-ghost"
        aria-haspopup="true"
        aria-expanded={open}
        onClick={toggleOpen}
      >
        {label} ▾
      </button>
      {open &&
        createPortal(
          // Portaled straight to <body>: the Lernende carousel animates its
          // cards with CSS transforms for the coverflow effect, and a
          // transformed ancestor becomes position:fixed's containing block
          // instead of the viewport — without the portal this dropdown
          // would render at the wrong spot (or clipped) the moment its card
          // isn't perfectly centered/unscaled.
          <div className="export-menu-list" role="menu" style={menuStyle} ref={menuRef}>
            {options.map((option) => (
              <button
                key={option.label}
                type="button"
                role="menuitem"
                className="export-menu-item"
                onClick={() => {
                  setOpen(false)
                  option.onSelect()
                }}
              >
                <span className="export-menu-icon" aria-hidden="true">
                  {option.icon}
                </span>
                {option.label}
              </button>
            ))}
          </div>,
          document.body,
        )}
    </div>
  )
}
