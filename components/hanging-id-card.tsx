'use client'

import Image from 'next/image'
import React, { useCallback, useEffect, useRef, useState } from 'react'
import { portfolio } from '@/lib/data'

interface HangingIdCardProps {
  className?: string
}

const CARD_W = 280
const CARD_H = 420

export function HangingIdCard({ className = '' }: HangingIdCardProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const cardRef      = useRef<HTMLDivElement>(null)
  const svgBandRef   = useRef<SVGPathElement>(null)
  const svgBandShadowRef = useRef<SVGPathElement>(null)
  const clipRef      = useRef<SVGGElement>(null)
  const sheenRef     = useRef<HTMLDivElement>(null)

  const [isDragging,    setIsDragging]    = useState(false)
  const [hasInteracted, setHasInteracted] = useState(false)
  const [isHovered,     setIsHovered]     = useState(false)

  const phys = useRef({
    x: 200, y: 260, restX: 200, restY: 260,
    vx: 0, vy: 0,
    angle: 0, vAngle: 0,
    rotX: 0, rotY: 0,
    dragging: false,
    dragStartX: 0, dragStartY: 0,
    cardStartX: 200, cardStartY: 260,
    lastPX: 0, lastPY: 0,
    pvx: 0, pvy: 0,
    lastTime: 0,
    idleTime: 0,
    initialized: false,
  })

  const updateRest = useCallback(() => {
    if (!containerRef.current) return
    const w = containerRef.current.getBoundingClientRect().width || 340
    const mobile = window.innerWidth <= 760
    const rX = w / 2
    const rY = mobile ? 335 : 440

    phys.current.restX = rX
    phys.current.restY = rY
    if (!phys.current.initialized || !phys.current.dragging) {
      phys.current.x = rX
      if (!phys.current.initialized) {
        phys.current.y = rY
        phys.current.initialized = true
      }
    }
  }, [])

  useEffect(() => {
    updateRest()
    const t = setTimeout(updateRest, 120)
    window.addEventListener('resize', updateRest)
    return () => { clearTimeout(t); window.removeEventListener('resize', updateRest) }
  }, [updateRest])

  // ── Physics loop ──────────────────────────────────────────────────────────────
  useEffect(() => {
    let animId: number
    let prev = performance.now()

    const tick = (now: number) => {
      const rawDt = (now - prev) / 1000
      const dt = Math.max(0.001, Math.min(rawDt, 0.033))
      prev = now
      const p = phys.current

      if (isNaN(p.x) || isNaN(p.y)) {
        p.x = p.restX; p.y = p.restY; p.vx = 0; p.vy = 0; p.angle = 0; p.vAngle = 0
      }

      const aX = p.restX
      const mobile = typeof window !== 'undefined' && window.innerWidth <= 760

      if (p.dragging) {
        const tAngle = Math.max(-40, Math.min(40, (p.x - aX) * 0.14 + p.pvx * 0.05))
        p.angle  += (tAngle - p.angle) * 0.2
        const tRX = Math.max(-22, Math.min(22, -p.pvy * 0.035))
        const tRY = Math.max(-22, Math.min(22,  p.pvx * 0.035 + (p.x - aX) * 0.025))
        p.rotX += (tRX - p.rotX) * 0.18
        p.rotY += (tRY - p.rotY) * 0.18
      } else {
        p.idleTime += dt
        const SUB = 4, sub = dt / SUB
        const kY = 50, dY = 3.8, kX = 28, dX = 2.6, kA = 32, dA = 3.4

        for (let s = 0; s < SUB; s++) {
          const dy = p.y - p.restY
          const dx = p.x - p.restX
          let ambX = 0, ambY = 0
          if (Math.abs(p.vx) < 2 && Math.abs(p.vy) < 2 && Math.abs(dx) < 5 && Math.abs(dy) < 5) {
            ambX = Math.sin(p.idleTime * 1.4) * 1.0
            ambY = Math.cos(p.idleTime * 2.0) * 0.4
          }
          p.vx += (-kX * dx + ambX) * sub
          p.vy += (-kY * dy + ambY) * sub
          p.vx *= Math.exp(-dX * sub)
          p.vy *= Math.exp(-dY * sub)
          p.x  += p.vx * sub
          p.y  += p.vy * sub

          const tAngle = (p.x - aX) * 0.14 + p.vx * 0.05
          p.vAngle += kA * (tAngle - p.angle) * sub
          p.vAngle *= Math.exp(-dA * sub)
          p.angle  += p.vAngle * sub
        }
        p.rotX *= Math.exp(-4.0 * dt)
        p.rotY *= Math.exp(-4.0 * dt)

        p.x = Math.max(aX - 320, Math.min(aX + 320, p.x))
        p.y = Math.max(p.restY - 160, Math.min(p.restY + 340, p.y))
        p.vx = Math.max(-1000, Math.min(1000, p.vx))
        p.vy = Math.max(-1000, Math.min(1000, p.vy))
        p.angle = Math.max(-48, Math.min(48, p.angle))
      }

      // ── Render card ───────────────────────────────────────────────────────────
      if (cardRef.current) {
        const sc = mobile ? 0.88 : 1.0
        cardRef.current.style.transform =
          `translate3d(${p.x.toFixed(2)}px,${p.y.toFixed(2)}px,0)` +
          ` translate(-50%,-50%)` +
          ` rotateZ(${p.angle.toFixed(2)}deg)` +
          ` rotateX(${p.rotX.toFixed(2)}deg)` +
          ` rotateY(${p.rotY.toFixed(2)}deg)` +
          ` scale(${sc})`

        if (sheenRef.current) {
          const sx = (50 + p.rotY * 2.0).toFixed(1)
          const sy = (40 - p.rotX * 2.0).toFixed(1)
          sheenRef.current.style.background =
            `radial-gradient(circle 240px at ${sx}% ${sy}%,rgba(255,255,255,0.1) 0%,rgba(56,189,248,0.04) 45%,transparent 72%)`
        }
      }

      // ── Render lanyard ────────────────────────────────────────────────────────
      const hDist = CARD_H / 2 - 12
      const rad = (p.angle * Math.PI) / 180
      const holeX = p.x - Math.sin(rad) * hDist
      const holeY = p.y - Math.cos(rad) * hDist

      // Single-strap lanyard — thin, clean, comes from top center
      const spread    = mobile ? 10 : 12
      const lAX = aX - spread, rAX = aX + spread
      const topY = mobile ? 0 : 82

      const clipLen  = 22
      const clipX = holeX - Math.sin(rad) * clipLen
      const clipY = holeY - Math.cos(rad) * clipLen
      const clipSpread = 6
      const clipLX = clipX - Math.cos(rad) * clipSpread
      const clipLY = clipY - Math.sin(rad) * clipSpread
      const clipRX = clipX + Math.cos(rad) * clipSpread
      const clipRY = clipY + Math.sin(rad) * clipSpread

      const dist = Math.hypot(clipX - aX, clipY - topY)
      const natural = p.restY - topY - hDist - clipLen
      const slack = Math.max(0, (natural - dist) * 0.35)

      const midY   = (topY + clipY) * 0.5 + slack
      const ctrlLX = lAX + (clipLX - lAX) * 0.45 - slack * 0.2
      const ctrlRX = rAX + (clipRX - rAX) * 0.45 + slack * 0.2

      const bandPath =
        `M ${lAX.toFixed(1)} ${topY} Q ${ctrlLX.toFixed(1)} ${midY.toFixed(1)} ${clipLX.toFixed(1)} ${clipLY.toFixed(1)}` +
        ` L ${clipRX.toFixed(1)} ${clipRY.toFixed(1)} Q ${ctrlRX.toFixed(1)} ${midY.toFixed(1)} ${rAX.toFixed(1)} ${topY} Z`

      svgBandRef.current?.setAttribute('d', bandPath)
      svgBandShadowRef.current?.setAttribute('d', bandPath)

      if (clipRef.current) {
        const ca = Math.atan2(holeY - clipY, holeX - clipX) * (180 / Math.PI) - 90
        clipRef.current.setAttribute('transform', `translate(${clipX.toFixed(1)},${clipY.toFixed(1)}) rotate(${ca.toFixed(1)})`)
      }

      animId = requestAnimationFrame(tick)
    }

    animId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(animId)
  }, [])

  // ── Pointer handlers ──────────────────────────────────────────────────────────
  const onDown = (e: React.PointerEvent) => {
    e.preventDefault(); e.stopPropagation()
    cardRef.current?.setPointerCapture(e.pointerId)
    const p = phys.current
    p.dragging = true
    p.dragStartX = e.clientX; p.dragStartY = e.clientY
    p.cardStartX = p.x;       p.cardStartY = p.y
    p.lastPX = e.clientX;     p.lastPY = e.clientY
    p.pvx = 0; p.pvy = 0
    p.vx  = 0; p.vy  = 0
    p.lastTime = performance.now()
    setIsDragging(true); setHasInteracted(true)
  }

  const onMove = (e: React.PointerEvent) => {
    const p = phys.current
    if (!p.dragging) return
    e.preventDefault()
    const now = performance.now()
    const dt  = Math.max((now - p.lastTime) / 1000, 0.008)
    const cvx = (e.clientX - p.lastPX) / dt
    const cvy = (e.clientY - p.lastPY) / dt
    p.pvx = p.pvx * 0.5 + cvx * 0.5
    p.pvy = p.pvy * 0.5 + cvy * 0.5
    p.lastPX = e.clientX; p.lastPY = e.clientY; p.lastTime = now

    const dX = e.clientX - p.dragStartX
    const rawY = e.clientY - p.dragStartY
    const rY = rawY > 0 ? 290 * Math.tanh(rawY / 290) : rawY * 0.68
    p.x = p.cardStartX + dX
    p.y = p.cardStartY + rY
  }

  const onUp = (e: React.PointerEvent) => {
    const p = phys.current
    if (!p.dragging) return
    if (cardRef.current?.hasPointerCapture(e.pointerId)) {
      cardRef.current.releasePointerCapture(e.pointerId)
    }
    p.dragging = false
    setIsDragging(false)
    p.vx     = Math.max(-700, Math.min(700, p.pvx * 0.6))
    p.vy     = Math.max(-850, Math.min(850, p.pvy * 0.6))
    p.vAngle = Math.max(-75, Math.min(75,   p.pvx * 0.11))
  }

  return (
    <div
      ref={containerRef}
      className={`hanging-id-card-container ${className}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{ position: 'relative', width: '100%', height: '100%', minHeight: '500px',
               overflow: 'visible', pointerEvents: 'auto', userSelect: 'none',
               WebkitUserSelect: 'none', touchAction: 'none' }}
    >
      {/* ── LANYARD SVG ── */}
      <svg style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
                    pointerEvents: 'none', zIndex: 15, overflow: 'visible' }}>
        <defs>
          {/* Matte black fabric lanyard gradient */}
          <linearGradient id="lanyardG" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%"   stopColor="#0a0a0f" />
            <stop offset="30%"  stopColor="#1c1c24" />
            <stop offset="50%"  stopColor="#2a2a38" />
            <stop offset="70%"  stopColor="#1c1c24" />
            <stop offset="100%" stopColor="#0a0a0f" />
          </linearGradient>
          <filter id="strapBlur" x="-40%" y="-10%" width="180%" height="120%">
            <feDropShadow dx="1" dy="3" stdDeviation="2.5" floodColor="#000" floodOpacity="0.55" />
          </filter>
        </defs>

        <path ref={svgBandShadowRef} d="M 190 0 Q 196 100 200 200 Q 204 100 210 0 Z"
              fill="rgba(0,0,0,0.55)" style={{ filter: 'blur(2px)', transform: 'translate(1px,3px)' }} />
        <path ref={svgBandRef} d="M 190 0 Q 196 100 200 200 Q 204 100 210 0 Z"
              fill="url(#lanyardG)" stroke="rgba(255,255,255,0.12)" strokeWidth="0.8"
              strokeLinejoin="round" style={{ filter: 'url(#strapBlur)' }} />

        {/* Metallic clip assembly */}
        <defs>
          <linearGradient id="clipMetal" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%"   stopColor="#e2e8f0" />
            <stop offset="40%"  stopColor="#94a3b8" />
            <stop offset="70%"  stopColor="#f8fafc" />
            <stop offset="100%" stopColor="#64748b" />
          </linearGradient>
        </defs>
        <g ref={clipRef} transform="translate(200,200)">
          {/* Crimp collar */}
          <rect x="-8" y="-20" width="16" height="11" rx="2" fill="url(#clipMetal)" stroke="#334155" strokeWidth="0.8" />
          <line x1="-8" y1="-14" x2="8" y2="-14" stroke="#475569" strokeWidth="0.7" />
          {/* Ring */}
          <circle cx="0" cy="-5" r="5.5" fill="none" stroke="url(#clipMetal)" strokeWidth="2.8" />
          <circle cx="0" cy="-5" r="2.5" fill="#0f172a" />
          {/* Clasp body */}
          <path d="M -5 -3 L -5 10 C -5 15, 5 15, 5 10 L 5 -3 Z" fill="url(#clipMetal)" stroke="#1e293b" strokeWidth="0.8" />
          <rect x="-2" y="1" width="4" height="6" rx="1" fill="#334155" />
          {/* Hook jaw */}
          <path d="M -4 10 C -4 19, 4 19, 4 10" fill="none" stroke="url(#clipMetal)" strokeWidth="2.8" strokeLinecap="round" />
          {/* Glint */}
          <circle cx="2.5" cy="-1" r="1.1" fill="#ffffff" opacity="0.9" />
        </g>
      </svg>

      {/* ── PHYSICAL ID CARD ── */}
      <div
        ref={cardRef}
        className={`hanging-id-card ${isDragging ? 'is-dragging' : ''}`}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        style={{
          position: 'absolute', top: 0, left: 0,
          width: `${CARD_W}px`, height: `${CARD_H}px`,
          transformOrigin: '50% 12px',
          cursor: isDragging ? 'grabbing' : 'grab',
          touchAction: 'none', zIndex: 20, willChange: 'transform',
        }}
      >
        {/* Grab hint */}
        <div
          className={`grab-hint-badge ${isDragging || (hasInteracted && !isHovered) ? 'hint-hidden' : ''}`}
          style={{ position: 'absolute', top: '-48px', left: '50%', transform: 'translateX(-50%)',
                   pointerEvents: 'none', whiteSpace: 'nowrap', zIndex: 30,
                   transition: 'opacity 0.22s ease, transform 0.22s ease' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '5px 12px',
                        background: 'rgba(8,10,20,0.9)', backdropFilter: 'blur(10px)',
                        border: '1px solid rgba(148,163,184,0.3)', borderRadius: '999px',
                        color: '#cbd5e1', fontSize: '9px', fontWeight: 600,
                        letterSpacing: '0.1em', textTransform: 'uppercase' }}>
            <span style={{ fontSize: '11px' }}>⠿</span>
            <span>GRAB &amp; DRAG</span>
          </div>
        </div>

        {/* ── CARD BODY ── */}
        <div
          className="id-card-pvc"
          style={{
            position: 'relative', width: '100%', height: '100%',
            borderRadius: '10px',
            background: 'linear-gradient(155deg, #111b2b 0%, #0b111c 50%, #080c13 100%)',
            border: '1px solid rgba(194,216,239,0.16)',
            boxShadow: [
              '0 22px 48px -12px rgba(0,0,0,0.76)',
              'inset 0 1px 0 rgba(255,255,255,0.12)',
            ].join(','),
            overflow: 'hidden',
            display: 'flex', flexDirection: 'column',
          }}
        >
          {/* Dynamic sheen */}
          <div ref={sheenRef} style={{ position: 'absolute', inset: 0, pointerEvents: 'none',
                                       zIndex: 10, mixBlendMode: 'screen' }} />

          {/* Subtle diagonal noise texture */}
          <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 2, opacity: 0.025,
                        backgroundImage: 'repeating-linear-gradient(135deg,rgba(255,255,255,0.4) 0px,rgba(255,255,255,0.4) 1px,transparent 1px,transparent 6px)' }} />

          {/* Top blue accent stripe */}
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '2px',
                        background: 'linear-gradient(90deg, #1e3a5f, #4a9cc4 50%, #1e3a5f)',
                        zIndex: 4, borderRadius: '10px 10px 0 0' }} />

          {/* ── PUNCH HOLE (lanyard slot) ── */}
          <div style={{ display: 'flex', justifyContent: 'center', paddingTop: '6px',
                        paddingBottom: '1px', zIndex: 5, position: 'relative' }}>
            <div style={{ width: '30px', height: '7px', borderRadius: '4px',
                          background: '#020408',
                          border: '1px solid rgba(255,255,255,0.18)',
                          boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.95), 0 1px 1px rgba(255,255,255,0.1)' }} />
          </div>

          {/* ── HEADER ── */}
          <div style={{ padding: '6px 12px 7px', borderBottom: '1px solid rgba(148,179,207,0.16)',
                        background: 'linear-gradient(180deg,rgba(56,189,248,0.045) 0%,transparent 100%)',
                        zIndex: 3, display: 'flex', alignItems: 'center',
                        justifyContent: 'space-between', gap: '8px' }}>
            <div style={{ fontSize: '9px', fontWeight: 650, color: '#e5edf6',
                          letterSpacing: '0.025em', lineHeight: 1.2, textTransform: 'uppercase',
                          fontFamily: 'var(--font-space),sans-serif' }}>
              {portfolio.college}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end',
                          gap: '2px', flexShrink: 0 }}>
              <span style={{ color: '#8294a8', fontSize: '5.5px', letterSpacing: '0.08em' }}>
                STUDENT STATUS
              </span>
              <span style={{ color: '#aebed0', fontSize: '7px', fontWeight: 600, letterSpacing: '0.04em' }}>
                STUDENT
              </span>
            </div>
          </div>

          {/* ── MAIN BODY ── */}
          <div style={{ padding: '10px 14px 9px', flex: 1, minHeight: 0, zIndex: 3,
                        display: 'flex', flexDirection: 'column', gap: '13px' }}>

            {/* Photo + side info */}
            <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexShrink: 0 }}>
              {/* Profile photo */}
              <div style={{ position: 'relative', width: '120px', height: '150px',
                            borderRadius: '5px', overflow: 'hidden', flexShrink: 0,
                            border: '1px solid rgba(148,179,207,0.3)',
                            boxShadow: '0 3px 8px rgba(0,0,0,0.34)',
                            background: '#080c12' }}>
                <Image src="/portrait.png" alt="Vishnu Natarajan"
                       fill priority sizes="120px"
                       style={{ objectFit: 'cover', objectPosition: 'center 18%' }} />
                {/* Corner marks */}
                <span style={{ position: 'absolute', top: '3px', left: '3px', width: '7px', height: '7px',
                               borderTop: '1.5px solid rgba(56,189,248,0.7)', borderLeft: '1.5px solid rgba(56,189,248,0.7)' }} />
                <span style={{ position: 'absolute', bottom: '3px', right: '3px', width: '7px', height: '7px',
                               borderBottom: '1.5px solid rgba(56,189,248,0.7)', borderRight: '1.5px solid rgba(56,189,248,0.7)' }} />
              </div>

              {/* Side detail column */}
              <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column',
                            justifyContent: 'center', gap: '14px' }}>
                {/* Student ID */}
                <div>
                  <div style={{ fontSize: '7.5px', color: '#8294a8', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                    Student ID
                  </div>
                  <div style={{ fontFamily: 'var(--font-space),monospace', fontSize: '9px',
                                fontWeight: 600, color: '#d2deeb', letterSpacing: '0.035em', marginTop: '3px' }}>
                    {portfolio.studentId}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '7.5px', color: '#8294a8', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                    Email
                  </div>
                  <div style={{ fontSize: '6.25px', fontWeight: 600, color: '#d2deeb',
                                letterSpacing: 0, lineHeight: 1.25, marginTop: '3px',
                                overflowWrap: 'anywhere' }}>
                    {portfolio.email}
                  </div>
                </div>
              </div>
            </div>

            {/* Personal information */}
            <div style={{ borderTop: '1px solid rgba(148,179,207,0.16)', paddingTop: '8px',
                          display: 'flex', flexDirection: 'column', gap: '12px', minHeight: 0 }}>
              {[
                ['Name', portfolio.name],
                ['Degree', portfolio.degree],
                ['College', portfolio.college],
                ['Location', portfolio.location],
              ].map(([label, val]) => (
                <div key={label} style={{ display: 'flex', flexDirection: 'column', gap: '2px',
                                          lineHeight: 1.22, minWidth: 0 }}>
                  <span style={{ fontSize: '7.5px', color: '#8294a8', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                    {label}
                  </span>
                  <span style={{ fontSize: label === 'Name' ? '12px' : '9px',
                                 color: label === 'Name' ? '#f0f4f8' : '#b6c3d1',
                                 fontWeight: label === 'Name' ? 650 : 500,
                                 letterSpacing: label === 'Name' ? '0.015em' : '0.025em',
                                 textTransform: 'uppercase', overflowWrap: 'anywhere' }}>
                    {val}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* ── BOTTOM: QR + BARCODE ── */}
          <div style={{ padding: '5px 14px 6px', borderTop: '1px solid rgba(148,179,207,0.15)',
                        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                        background: 'rgba(2,5,10,0.35)', zIndex: 3 }}>
            {/* QR placeholder */}
            <div style={{ width: '26px', height: '26px', borderRadius: '3px', background: '#e8eef3',
                          display: 'grid', placeItems: 'center', flexShrink: 0 }}>
              {/* Hand-drawn mini QR pattern */}
              <svg width="22" height="22" viewBox="0 0 26 26" fill="none" aria-hidden="true">
                <rect x="1" y="1" width="10" height="10" rx="1" stroke="#0d1117" strokeWidth="2" fill="none"/>
                <rect x="3" y="3" width="6" height="6" rx="0.5" fill="#0d1117"/>
                <rect x="15" y="1" width="10" height="10" rx="1" stroke="#0d1117" strokeWidth="2" fill="none"/>
                <rect x="17" y="3" width="6" height="6" rx="0.5" fill="#0d1117"/>
                <rect x="1" y="15" width="10" height="10" rx="1" stroke="#0d1117" strokeWidth="2" fill="none"/>
                <rect x="3" y="17" width="6" height="6" rx="0.5" fill="#0d1117"/>
                <rect x="15" y="15" width="3" height="3" fill="#0d1117"/>
                <rect x="20" y="15" width="3" height="3" fill="#0d1117"/>
                <rect x="15" y="20" width="3" height="3" fill="#0d1117"/>
                <rect x="20" y="20" width="3" height="6" fill="#0d1117"/>
              </svg>
            </div>

            {/* Barcode */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '3px' }}>
              <svg width="108" height="15" viewBox="0 0 118 22" fill="none" aria-hidden="true">
                {[2,1,3,1,2,4,1,2,1,3,2,1,4,1,2,3,1,2,1,4,2,1,3,1,2,1,3,2,1,4].map((w,i) => {
                  const x = i * 3.8
                  return <rect key={i} x={x} y="0" width={w * 0.65} height="18" fill="#334155" />
                })}
              </svg>
              <span style={{ fontFamily: 'monospace', fontSize: '4.5px', color: '#718295',
                             letterSpacing: '0.02em', textAlign: 'right', maxWidth: '108px',
                             overflowWrap: 'anywhere' }}>
                {portfolio.email}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
