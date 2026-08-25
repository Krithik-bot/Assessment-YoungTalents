import { useCallback, useEffect, useRef, useState } from 'react'
import SignaturePad from 'signature_pad'
import { PERFORMANCE_CURVE_MINUTES } from '../lib/constants.js'

// Wraps signature_pad for handwritten input (Apple Pencil / touch via
// Pointer Events, no extra work needed). Two stacked canvases: a static
// gridline background and a transparent ink layer signature_pad binds to.
// On every stroke the two are composited into one PNG so the exported image
// keeps its gridline context.
export default function InkCanvas({ value, onChange, gridlines = false }) {
  const wrapRef = useRef(null)
  const bgCanvasRef = useRef(null)
  const inkCanvasRef = useRef(null)
  const padRef = useRef(null)
  const [isEmpty, setIsEmpty] = useState(!value)

  const drawGridlines = useCallback(
    (canvas) => {
      const ratio = Math.max(window.devicePixelRatio || 1, 1)
      const width = canvas.clientWidth
      const height = canvas.clientHeight
      canvas.width = width * ratio
      canvas.height = height * ratio
      const ctx = canvas.getContext('2d')
      ctx.scale(ratio, ratio)
      ctx.clearRect(0, 0, width, height)
      if (!gridlines) return
      const count = PERFORMANCE_CURVE_MINUTES.length
      ctx.strokeStyle = '#d8dbe0'
      ctx.fillStyle = '#6b7280'
      ctx.font = '11px -apple-system, sans-serif'
      ctx.textAlign = 'center'
      ctx.lineWidth = 1
      PERFORMANCE_CURVE_MINUTES.forEach((min, i) => {
        const x = ((i + 1) / (count + 1)) * width
        ctx.beginPath()
        ctx.moveTo(x, 0)
        ctx.lineTo(x, height - 16)
        ctx.stroke()
        ctx.fillText(`${min}'`, x, height - 4)
      })
    },
    [gridlines],
  )

  const resizeInkCanvas = useCallback((canvas, pad) => {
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
    const bgCanvas = bgCanvasRef.current
    const inkCanvas = inkCanvasRef.current
    if (!pad || !inkCanvas) return
    if (pad.isEmpty()) {
      setIsEmpty(true)
      onChange('')
      return
    }
    setIsEmpty(false)
    const composite = document.createElement('canvas')
    composite.width = inkCanvas.width
    composite.height = inkCanvas.height
    const cctx = composite.getContext('2d')
    if (bgCanvas) cctx.drawImage(bgCanvas, 0, 0)
    cctx.drawImage(inkCanvas, 0, 0)
    onChange(composite.toDataURL('image/png'))
  }, [onChange])

  useEffect(() => {
    const inkCanvas = inkCanvasRef.current
    const pad = new SignaturePad(inkCanvas, {
      minWidth: 1,
      maxWidth: 3,
      penColor: '#1a1d23',
      backgroundColor: 'rgba(0,0,0,0)',
    })
    padRef.current = pad

    const handleResize = () => {
      drawGridlines(bgCanvasRef.current)
      resizeInkCanvas(inkCanvas, pad)
    }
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
    // Mount-only setup: this canvas instance is never re-parameterized (each
    // usage is either always gridlined or never).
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
        <canvas className="ink-gridlines" ref={bgCanvasRef} />
        <canvas ref={inkCanvasRef} />
      </div>
      <div className="ink-toolbar">
        <button type="button" className="btn btn-ghost" onClick={handleClear} disabled={isEmpty}>
          Löschen
        </button>
      </div>
    </div>
  )
}
