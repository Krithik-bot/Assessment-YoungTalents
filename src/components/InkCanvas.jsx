import { useCallback, useEffect, useRef, useState } from 'react'
import SignaturePad from 'signature_pad'

// Wraps signature_pad for freehand handwritten input (Apple Pencil / touch
// via Pointer Events, no extra work needed).
export default function InkCanvas({ value, onChange }) {
  const wrapRef = useRef(null)
  const canvasRef = useRef(null)
  const padRef = useRef(null)
  const [isEmpty, setIsEmpty] = useState(!value)

  const resizeCanvas = useCallback((canvas, pad) => {
    const ratio = Math.max(window.devicePixelRatio || 1, 1)
    const data = pad && !pad.isEmpty() ? pad.toData() : null
    canvas.width = canvas.clientWidth * ratio
    canvas.height = canvas.clientHeight * ratio
    canvas.getContext('2d').scale(ratio, ratio)
    if (pad) {
      pad.clear()
      if (data) pad.fromData(data)
    }
  }, [])

  const emitChange = useCallback(() => {
    const pad = padRef.current
    if (!pad) return
    if (pad.isEmpty()) {
      setIsEmpty(true)
      onChange('')
      return
    }
    setIsEmpty(false)
    onChange(pad.toDataURL('image/png'))
  }, [onChange])

  useEffect(() => {
    const canvas = canvasRef.current
    const pad = new SignaturePad(canvas, {
      minWidth: 1,
      maxWidth: 3,
      penColor: '#1f1f1f',
      backgroundColor: '#ffffff',
    })
    padRef.current = pad

    const handleResize = () => resizeCanvas(canvas, pad)
    handleResize()

    if (value) {
      pad.fromDataURL(value).catch(() => {})
      setIsEmpty(false)
    }

    pad.addEventListener('endStroke', emitChange)

    const observer = new ResizeObserver(handleResize)
    observer.observe(wrapRef.current)

    return () => {
      pad.removeEventListener('endStroke', emitChange)
      pad.off()
      observer.disconnect()
    }
    // Mount-only setup.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleClear = () => {
    padRef.current?.clear()
    setIsEmpty(true)
    onChange('')
  }

  return (
    <div>
      <div className="ink-canvas-wrap" ref={wrapRef}>
        <canvas ref={canvasRef} />
      </div>
      <div className="ink-toolbar">
        <button type="button" className="btn btn-ghost" onClick={handleClear} disabled={isEmpty}>
          Löschen
        </button>
      </div>
    </div>
  )
}
