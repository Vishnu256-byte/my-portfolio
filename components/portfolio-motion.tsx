'use client'

import { AnimatePresence, motion } from 'framer-motion'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import SplitType from 'split-type'
import { useEffect, useState } from 'react'
import { portfolio } from '@/lib/data'

 gsap.registerPlugin(ScrollTrigger, useGSAP)

export function PortfolioMotion() {
  const [loading, setLoading] = useState(true)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const startedAt = performance.now()
    let frame = 0
    const tick = (now: number) => {
      const next = Math.min((now - startedAt) / 620, 1)
      setProgress(Math.round(next * 100))
      if (next < 1) frame = requestAnimationFrame(tick)
      else window.setTimeout(() => setLoading(false), 110)
    }
    frame = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(frame)
    }
  }, [])

  useGSAP(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reducedMotion) return

    const lenis = new Lenis({ lerp: 0.095, smoothWheel: true, syncTouch: false })
    const syncScroll = (time: number) => lenis.raf(time * 1000)
    lenis.on('scroll', ScrollTrigger.update)
    gsap.ticker.add(syncScroll)
    gsap.ticker.lagSmoothing(0)

    const splitInstances: SplitType[] = []
    const heroTitle = document.querySelector<HTMLElement>('.hero h1')
    if (heroTitle) {
      const split = new SplitType(heroTitle, { types: 'words,chars' })
      splitInstances.push(split)
      gsap.fromTo(split.chars, { yPercent: 115, opacity: 0, filter: 'blur(12px)', rotateX: -28 }, {
        yPercent: 0,
        opacity: 1,
        filter: 'blur(0px)',
        rotateX: 0,
        duration: 1.05,
        stagger: 0.022,
        ease: 'power4.out',
        delay: 0.18,
      })
    }

    gsap.fromTo(['.availability', '.hero-greeting', '.hero-bottom', '.hero-social', '.hero-scroll'],
      { y: 24, opacity: 0, filter: 'blur(8px)' },
      { y: 0, opacity: 1, filter: 'blur(0px)', duration: 0.85, stagger: 0.1, ease: 'power3.out', delay: 0.5 },
    )

    const splitTargets = gsap.utils.toArray<HTMLElement>('.section-heading h2, .journey-heading h2, .about-lead, .contact-lead')
    splitTargets.forEach((target) => {
      const split = new SplitType(target, { types: 'words' })
      splitInstances.push(split)
      gsap.fromTo(split.words, { yPercent: 105, opacity: 0, filter: 'blur(8px)' }, {
        yPercent: 0,
        opacity: 1,
        filter: 'blur(0px)',
        stagger: 0.035,
        duration: 0.75,
        ease: 'power3.out',
        scrollTrigger: { trigger: target, start: 'top 88%', once: true },
      })
    })

    gsap.utils.toArray<HTMLElement>('.about-details p, .skill-card, .project-card, .education-card, .achievement-card, .journey-item').forEach((item, index) => {
      gsap.fromTo(item, { y: 34, opacity: 0, rotateX: 3 }, {
        y: 0,
        opacity: 1,
        rotateX: 0,
        duration: 0.72,
        delay: index % 3 * 0.07,
        ease: 'power3.out',
        scrollTrigger: { trigger: item, start: 'top 91%', once: true },
      })
    })

    gsap.utils.toArray<HTMLElement>('.portrait-frame, .project-image, .modal-image').forEach((image) => {
      const targetImage = image.querySelector('img')
      if (!targetImage) return
      gsap.fromTo(targetImage, { scale: 1.14, clipPath: 'inset(8% 8% 8% 8%)' }, {
        scale: 1,
        clipPath: 'inset(0% 0% 0% 0%)',
        duration: 1.2,
        ease: 'power3.out',
        scrollTrigger: { trigger: image, start: 'top 86%', once: true },
      })
    })

    const leadWords = document.querySelectorAll<HTMLElement>('.about-lead .word')
    if (leadWords.length) {
      gsap.fromTo(leadWords, { color: '#575760', opacity: 0.55 }, {
        color: '#e9e9ed',
        opacity: 1,
        stagger: 0.11,
        ease: 'none',
        scrollTrigger: { trigger: '.about-lead', start: 'top 82%', end: 'bottom 48%', scrub: 0.7 },
      })
    }

    gsap.to('.hero-glow', {
      xPercent: -12,
      yPercent: 12,
      scale: 1.16,
      ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1 },
    })
    gsap.to('.journey-heading h2', {
      letterSpacing: '-0.085em',
      scale: 1.045,
      transformOrigin: 'left center',
      ease: 'none',
      scrollTrigger: { trigger: '.journey-section', start: 'top bottom', end: 'center center', scrub: 0.8 },
    })

    const tiltTargets = gsap.utils.toArray<HTMLElement>('.portrait-frame, .project-card')
    const tiltCleanups = tiltTargets.map((element) => {
      const xTo = gsap.quickTo(element, 'rotationY', { duration: 0.45, ease: 'power3.out' })
      const yTo = gsap.quickTo(element, 'rotationX', { duration: 0.45, ease: 'power3.out' })
      const moveTo = gsap.quickTo(element, 'y', { duration: 0.45, ease: 'power3.out' })
      const onMove = (event: PointerEvent) => {
        if (event.pointerType !== 'mouse') return
        const bounds = element.getBoundingClientRect()
        const x = (event.clientX - bounds.left) / bounds.width - 0.5
        const y = (event.clientY - bounds.top) / bounds.height - 0.5
        xTo(x * 7)
        yTo(y * -7)
        moveTo(element.matches('.portrait-frame') ? y * -4 : -3)
        element.style.setProperty('--spot-x', `${(x + 0.5) * 100}%`)
        element.style.setProperty('--spot-y', `${(y + 0.5) * 100}%`)
      }
      const reset = () => { xTo(0); yTo(0); moveTo(0) }
      element.addEventListener('pointermove', onMove)
      element.addEventListener('pointerleave', reset)
      return () => {
        element.removeEventListener('pointermove', onMove)
        element.removeEventListener('pointerleave', reset)
      }
    })

    return () => {
      lenis.destroy()
      gsap.ticker.remove(syncScroll)
      splitInstances.forEach((split) => split.revert())
      tiltCleanups.forEach((cleanup) => cleanup())
    }
  })

  return <div className="portfolio-motion" aria-hidden="true">
    <div className="ambient-orb ambient-orb-one" />
    <div className="ambient-orb ambient-orb-two" />
    <AnimatePresence>
      {loading && <motion.div className="intro-loader" initial={{ opacity: 1 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 1.035, filter: 'blur(12px)' }} transition={{ duration: 0.38, ease: [0.76, 0, 0.24, 1] }}>
        <motion.span className="loader-monogram" initial={{ y: 28, opacity: 0, filter: 'blur(8px)' }} animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }} transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}>{portfolio.monogram}</motion.span>
        <div className="loader-bottom"><span>PORTFOLIO / 2028</span><span>{String(progress).padStart(2, '0')}<i>%</i></span></div>
        <motion.span className="loader-progress" initial={{ scaleX: 0 }} animate={{ scaleX: progress / 100 }} transition={{ duration: 0.12, ease: 'linear' }} />
      </motion.div>}
    </AnimatePresence>
  </div>
}
