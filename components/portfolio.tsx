'use client'

import Image from 'next/image'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ArrowDownRight, ArrowLeft, ArrowRight, ArrowUpRight, Check, Code2, Copy, Mail, Menu, X } from 'lucide-react'
import { portfolio } from '@/lib/data'
import { PortfolioMotion } from '@/components/portfolio-motion'
import { HangingIdCard } from '@/components/hanging-id-card'

const links = [
  ['About', 'about'],
  ['Skills', 'skills'],
  ['Projects', 'projects'],
  ['Education', 'education'],
  ['Contact', 'contact'],
]

function SocialLinks({ compact = false }: { compact?: boolean }) {
  const items = [
    { label: 'GitHub', href: portfolio.socials.github },
    { label: 'LinkedIn', href: portfolio.socials.linkedin },
    { label: 'Email', href: `mailto:${portfolio.email}` },
  ]
  return (
    <div className={`social-links${compact ? ' compact' : ''}`}>
      {items.map(({ label, href }) => (
        <a
          key={label}
          href={href}
          aria-label={label}
          target={href.startsWith('mailto:') ? undefined : '_blank'}
          rel="noreferrer"
        >
          {label === 'Email' ? (
            <Mail size={17} strokeWidth={1.6} />
          ) : (
            <svg
              aria-hidden="true"
              width={17}
              height={17}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.6}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              {label === 'GitHub' ? (
                <path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 6v-3.9a3.4 3.4 0 0 0-.9-2.7c3-.3 6.1-1.5 6.1-6.8A5.3 5.3 0 0 0 18.8 5a4.9 4.9 0 0 0-.1-3.8S17.5.9 15 2.6a13.4 13.4 0 0 0-7 0C5.5.9 4.3 1.2 4.3 1.2A4.9 4.9 0 0 0 4.2 5a5.3 5.3 0 0 0-1.4 3.7c0 5.3 3.1 6.5 6.1 6.8A3.4 3.4 0 0 0 8 18.2V22" />
              ) : (
                <>
                  <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6Z" />
                  <rect x="2" y="9" width="4" height="12" />
                  <circle cx="4" cy="4" r="2" />
                </>
              )}
            </svg>
          )}
        </a>
      ))}
    </div>
  )
}

function SectionHeading({ eyebrow, title, index }: { eyebrow: string; title: string; index: string }) {
  return (
    <div className="section-heading">
      <div>
        <span className="eyebrow">
          <span className="eyebrow-dot" />
          {eyebrow}
        </span>
        <h2>{title}</h2>
      </div>
      <span className="section-index">{index} / 05</span>
    </div>
  )
}

export function Portfolio() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [active, setActive] = useState('home')
  const [projectIndex, setProjectIndex] = useState<number | null>(null)
  const [copied, setCopied] = useState(false)
  const [contactStatus, setContactStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle')
  const [contactFeedback, setContactFeedback] = useState('')
  const [scroll, setScroll] = useState(0)
  const [progress, setProgress] = useState(0)
  const contactRequestInFlight = useRef(false)
  const project = projectIndex === null ? null : portfolio.projects[projectIndex]

  useEffect(() => {
    const onScroll = () => {
      setScroll(window.scrollY)
      setProgress(window.scrollY / Math.max(document.documentElement.scrollHeight - window.innerHeight, 1))
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id)
        }),
      { rootMargin: '-35% 0px -55% 0px' }
    )
    document.querySelectorAll('main section[id]').forEach((section) => observer.observe(section))
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false)
        setProjectIndex(null)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('keydown', onKey)
      observer.disconnect()
    }
  }, [])

  useEffect(() => {
    document.body.style.overflow = menuOpen || project ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [menuOpen, project])

  useEffect(() => {
    if (!menuOpen && !project) return
    const scope = project ? document.querySelector('.project-modal') : document.querySelector('.mobile-menu')
    const focusable = scope?.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), input, textarea, [tabindex]:not([tabindex="-1"])'
    )
    focusable?.[0]?.focus()
    const trapFocus = (event: KeyboardEvent) => {
      if (event.key !== 'Tab' || !focusable?.length) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', trapFocus)
    return () => document.removeEventListener('keydown', trapFocus)
  }, [menuOpen, project])

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(portfolio.email)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      window.location.href = `mailto:${portfolio.email}`
    }
  }

  const submitContact = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (contactRequestInFlight.current) return

    const form = event.currentTarget
    const formData = new FormData(form)
    const message = {
      name: String(formData.get('name') ?? '').trim(),
      email: String(formData.get('email') ?? '').trim(),
      subject: String(formData.get('subject') ?? '').trim(),
      message: String(formData.get('message') ?? '').trim(),
    }

    if (Object.values(message).some((value) => !value)) {
      setContactStatus('error')
      setContactFeedback('Please complete all fields before sending.')
      return
    }

    contactRequestInFlight.current = true
    setContactStatus('submitting')
    setContactFeedback('Sending your message...')

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(message),
      })
      const result = (await response.json()) as { message?: unknown; error?: unknown }

      if (!response.ok) {
        setContactStatus('error')
        setContactFeedback(
          typeof result.error === 'string' ? result.error : 'We could not send your message. Please try again.'
        )
        return
      }

      form.reset()
      setContactStatus('success')
      setContactFeedback(
        typeof result.message === 'string' ? result.message : 'Your message has been saved.'
      )
    } catch {
      setContactStatus('error')
      setContactFeedback('We could not send your message. Please try again.')
    } finally {
      contactRequestInFlight.current = false
    }
  }

  const closeProject = () => setProjectIndex(null)
  const moveProject = (delta: number) =>
    setProjectIndex((current) =>
      current === null ? null : (current + delta + portfolio.projects.length) % portfolio.projects.length
    )

  return (
    <>
      <PortfolioMotion />
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <div className="scroll-progress" style={{ transform: `scaleX(${progress})` }} />
      <header className={`site-header${scroll > 30 ? ' scrolled' : ''}`}>
        <a className="brand" href="#home" aria-label={`${portfolio.name} home`}>
          <span className="brand-mark">{portfolio.monogram}</span>
          <span>
            {portfolio.name}
            <small>STUDENT · DEVELOPER</small>
          </span>
        </a>
        <nav className="desktop-nav" aria-label="Main navigation">
          {links.map(([label, id]) => (
            <a className={active === id ? 'active' : ''} href={`#${id}`} key={id}>
              {label}
            </a>
          ))}
        </nav>
        <a className="header-cta" href="#contact">
          Contact Me <ArrowUpRight size={14} />
        </a>
        <button
          className="menu-toggle"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((v) => !v)}
        >
          {menuOpen ? <X /> : <Menu />}
        </button>
      </header>
      <div className={`mobile-menu${menuOpen ? ' open' : ''}`} aria-hidden={!menuOpen}>
        <nav aria-label="Mobile navigation">
          {[['Home', 'home'], ...links].map(([label, id], i) => (
            <a
              key={id}
              href={`#${id}`}
              tabIndex={menuOpen ? 0 : -1}
              onClick={() => setMenuOpen(false)}
            >
              <span>0{i + 1}</span>
              {label}
              <ArrowUpRight size={19} />
            </a>
          ))}
        </nav>
        <p>
          Have a question or opportunity? <a href={`mailto:${portfolio.email}`}>{portfolio.email}</a>
        </p>
      </div>

      <main id="main">
        {/* HERO SECTION */}
        <section className="hero" id="home">
          <div className="hero-grid" aria-hidden="true" />
          <div className="hero-glow" aria-hidden="true" />
          <div className="hero-content">
            <div className="availability">
              <span /> OPEN TO OPPORTUNITIES <span className="availability-line" />
            </div>
            <p className="hero-greeting">
              Hi, I&apos;m <span>{portfolio.name}</span>
            </p>
            <h1>
              Computer Science<br />
              <span className="outline-text">Engineering</span> <em>Student.</em>
            </h1>
            <div className="hero-bottom">
              <div>
                <p style={{ color: '#b4a5ff', fontSize: '12px', fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: '8px' }}>
                  {portfolio.subtitle}
                </p>
                <p className="hero-bio">{portfolio.bio}</p>
                <div className="hero-actions">
                  <a className="button button-primary" href="#projects">
                    View Projects <ArrowDownRight size={16} />
                  </a>
                  <a className="button button-quiet" href="#contact">
                    Contact Me <ArrowUpRight size={15} />
                  </a>
                </div>
              </div>
              <div className="hero-social">
                <span>CONNECT WITH ME</span>
                <SocialLinks />
              </div>
            </div>
          </div>
          <div className="hero-hanging-card-wrapper">
            <HangingIdCard />
          </div>
          <div className="hero-scroll">
            <span>SCROLL TO EXPLORE</span>
            <span className="scroll-line" />
          </div>
          <span className="hero-decor decor-top">PORTFOLIO / 2028</span>
          <span className="hero-decor decor-bottom">TAMIL NADU, INDIA</span>
        </section>

        {/* ABOUT ME SECTION */}
        <section className="section about-section" id="about">
          <div className="container">
            <SectionHeading eyebrow="A LITTLE ABOUT ME" title="Solving problems through code." index="01" />
            <div className="about-layout">
              <div className="about-aside">
                <span className="about-count">01—03</span>
                <span className="aside-rule" />
                <p>
                  ENGINEERING<br />THE FUTURE
                </p>
              </div>
              <div className="about-copy">
                <p className="about-lead">{portfolio.intro}</p>
                <div className="about-details">
                  {portfolio.about.map((item, i) => (
                    <p key={item.title}>
                      <span>0{i + 1}</span>
                      <span>
                        <strong style={{ color: '#f4f4f6', display: 'block', marginBottom: '6px', fontSize: '13px' }}>
                          {item.title}
                        </strong>
                        {item.text}
                      </span>
                    </p>
                  ))}
                </div>
                <a href="#journey" className="text-link">
                  A little more about my learning journey <ArrowDownRight size={16} />
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* SKILLS SECTION */}
        <section className="section skills-section" id="skills">
          <div className="container">
            <SectionHeading eyebrow="THE TOOLKIT" title="Focused, practical skills." index="02" />
            <div className="skills-intro">
              <p>Core programming languages, mobile frameworks, and web development technologies.</p>
              <Code2 size={22} strokeWidth={1.2} />
            </div>
            <div className="skills-grid">
              {portfolio.skills.map((group) => (
                <article className="skill-card" key={group.category}>
                  <div className="skill-top">
                    <span>{group.index}</span>
                    <span className="skill-arrow">↗</span>
                  </div>
                  <h3>{group.category}</h3>
                  <div className="skill-chips">
                    {group.items.map((item) => (
                      <span key={item}>{item}</span>
                    ))}
                  </div>
                </article>
              ))}
            </div>
            <p className="skills-note">
              <span className="note-dot" />
              Continually refining problem solving, clean logic, and practical software design.
            </p>
          </div>
        </section>

        {/* PROJECTS SECTION */}
        <section className="section projects-section" id="projects">
          <div className="container">
            <SectionHeading eyebrow="SELECTED WORK" title="Ideas into applications." index="03" />
            <div className="projects-intro">
              <p>
                Mobile solutions &amp; academic concepts.<br />Targeted real-world problem solving.
              </p>
              <span>ACADEMIC &amp; EXPLORATORY</span>
            </div>
            <div className="projects-grid">
              {portfolio.projects.map((item, i) => (
                <button
                  type="button"
                  className={`project-card project-card-${i + 1}`}
                  onClick={() => setProjectIndex(i)}
                  key={item.title}
                  aria-label={`View details for ${item.title}`}
                >
                  <span className="project-image">
                    <Image src={item.image} alt={`${item.title} preview`} fill sizes="(max-width: 700px) 90vw, 50vw" />
                    <span className="project-image-wash" />
                    <span className="project-image-mark">{item.number}</span>
                    <span className="project-open">
                      <ArrowUpRight size={19} />
                    </span>
                    <span className="project-ui">
                      <span className="mock-top">
                        <i />
                        <i />
                        <i />
                        <b>{item.title}</b>
                      </span>
                      <span className={`mock-content mock-content-${i + 1}`}>
                        <i />
                        <i />
                        <i />
                        <b>{item.number}</b>
                      </span>
                    </span>
                  </span>
                  <span className="project-meta">
                    <span className="project-category">{item.category}</span>
                    <span className="project-number">{item.number} — 03</span>
                  </span>
                  <span className="project-title">
                    {item.title}
                    <ArrowUpRight size={19} />
                  </span>
                  <span className="project-description">{item.description}</span>
                  <span className="project-tags">
                    {item.tech.length > 0 ? (
                      item.tech.map((tech) => <span key={tech}>{tech}</span>)
                    ) : (
                      <span style={{ fontStyle: 'italic', opacity: 0.8 }}>Technology: Editable / To Be Confirmed</span>
                    )}
                  </span>
                </button>
              ))}
            </div>
            <div className="project-footnote">
              <span>THREE PROJECTS · PRACTICAL APPLICATION FOCUS</span>
              <span>01—03</span>
            </div>
          </div>
        </section>

        {/* EDUCATION SECTION */}
        <section className="section education-section" id="education">
          <div className="container">
            <SectionHeading eyebrow="THE FOUNDATION" title="Academic Excellence." index="04" />
            <div className="education-layout">
              <div className="education-intro">
                <p>Building strong analytical and computational foundations.</p>
                <span>
                  B.E. DEGREE<br />&amp; ENGINEERING STUDIES
                </span>
              </div>
              <div className="education-list">
                {portfolio.education.map((item, i) => (
                  <article className="education-card" key={item.years}>
                    <span className="education-dot" />
                    <span className="education-years">{item.years}</span>
                    <div>
                      <span className="education-num">0{i + 1}</span>
                      <h3>{item.school}</h3>
                      <p className="education-degree">{item.degree}</p>
                      <p className="education-detail">{item.detail}</p>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* JOURNEY SECTION */}
        <section className="journey-section" id="journey">
          <div className="container">
            <div className="journey-heading">
              <div>
                <span className="eyebrow">
                  <span className="eyebrow-dot" />
                  THE JOURNEY SO FAR
                </span>
                <h2>In progress<span>.</span></h2>
              </div>
              <p>
                Continuous learning and deliberate practice<br />towards software engineering excellence.
              </p>
            </div>
            <div className="journey-track">
              {portfolio.journey.map((item, i) => (
                <article className="journey-item" key={item.year}>
                  <span className="journey-year">{item.year}</span>
                  <span className="journey-marker">0{i + 1}</span>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </article>
              ))}
            </div>
            <span className="journey-baseline" />
          </div>
        </section>

        {/* CONTACT SECTION */}
        <section className="section contact-section" id="contact">
          <div className="container">
            <SectionHeading eyebrow="GET IN TOUCH" title="Let’s connect." index="05" />
            <div className="contact-layout">
              <div className="contact-left">
                <p className="contact-lead">
                  I am open to discussions regarding software development, collaborative learning, and tech opportunities. Feel free to reach out.
                </p>
                <button type="button" className="email-card" onClick={copyEmail}>
                  <span className="email-icon">
                    <Mail size={18} />
                  </span>
                  <span>
                    <small>EMAIL DIRECTLY</small>
                    <strong>{portfolio.email}</strong>
                  </span>
                  <span className="copy-icon">{copied ? <Check size={16} /> : <Copy size={16} />}</span>
                </button>
                {copied && <span className="copy-feedback" role="status">Email copied to clipboard</span>}
                <div className="contact-socials">
                  <span>FIND ME ON</span>
                  <SocialLinks compact />
                </div>
              </div>
              <form className="contact-form" onSubmit={submitContact}>
                <div className="form-heading">
                  <span>01 / SEND A MESSAGE</span>
                  <span className="form-live">
                    <i /> OPEN TO OPPORTUNITIES
                  </span>
                </div>
                <label>
                  Your name
                  <input name="name" type="text" placeholder="Your name or organization" maxLength={100} required />
                </label>
                <label>
                  Your email
                  <input name="email" type="email" placeholder="your.email@example.com" maxLength={254} required />
                </label>
                <label>
                  Subject
                  <input
                    name="subject"
                    type="text"
                    placeholder="Project, opportunity, or question"
                    maxLength={200}
                    required
                  />
                </label>
                <label>
                  What’s on your mind?
                  <textarea
                    name="message"
                    rows={3}
                    placeholder="Write your message here..."
                    maxLength={5000}
                    required
                  />
                </label>
                <button
                  type="submit"
                  className="button button-primary form-submit"
                  disabled={contactStatus === 'submitting'}
                >
                  {contactStatus === 'submitting' ? 'Sending...' : 'Send Message'} <ArrowUpRight size={16} />
                </button>
                <p
                  className="form-note"
                  role={contactStatus === 'error' ? 'alert' : 'status'}
                  aria-live={contactStatus === 'error' ? 'assertive' : 'polite'}
                >
                  {contactFeedback || 'Your message will be sent directly to the portfolio inbox.'}
                </p>
              </form>
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="site-footer">
        <div className="container">
          <div className="footer-top">
            <a className="brand" href="#home">
              <span className="brand-mark">{portfolio.monogram}</span>
              <span>
                {portfolio.name}
                <small>STUDENT · DEVELOPER</small>
              </span>
            </a>
            <p>
              Computer Science Engineering Student<br />SRM TRP Engineering College · 2028
            </p>
            <SocialLinks compact />
          </div>
          <div className="footer-bottom">
            <span>© {new Date().getFullYear()} {portfolio.name.toUpperCase()} · ALL RIGHTS RESERVED</span>
            <nav aria-label="Footer navigation">
              {[
                ['ABOUT', 'about'],
                ['SKILLS', 'skills'],
                ['WORK', 'projects'],
                ['EDUCATION', 'education'],
                ['CONTACT', 'contact'],
              ].map(([label, id]) => (
                <a href={`#${id}`} key={id}>
                  {label}
                </a>
              ))}
            </nav>
            <a
              className={`back-top${scroll > 600 ? ' visible' : ''}`}
              href="#home"
              aria-label="Back to top"
            >
              <ArrowUpRight size={17} />
            </a>
          </div>
        </div>
      </footer>

      {/* PROJECT MODAL */}
      {project && (
        <div className="modal-backdrop" onClick={closeProject} role="presentation">
          <div
            className="project-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <button className="modal-close" aria-label="Close project details" onClick={closeProject}>
              <X size={18} />
            </button>
            <div className="modal-image">
              <Image src={project.image} alt={`${project.title} preview`} fill sizes="90vw" />
              <span>{project.number} / 03</span>
            </div>
            <div className="modal-content">
              <span className="project-category">{project.category}</span>
              <h2 id="modal-title">{project.title}</h2>
              <p>{project.fullDescription}</p>
              <div className="modal-features">
                <span className="modal-label">KEY FEATURES</span>
                {project.features.map((feature) => (
                  <span key={feature}>
                    <i />
                    {feature}
                  </span>
                ))}
              </div>
              {project.tech && project.tech.length > 0 ? (
                <div className="modal-tech">
                  <span className="modal-label">TECHNOLOGIES</span>
                  <div>
                    {project.tech.map((tech) => (
                      <span key={tech}>{tech}</span>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="modal-tech">
                  <span className="modal-label">TECHNOLOGY</span>
                  <div>
                    <span style={{ fontStyle: 'italic', opacity: 0.85 }}>
                      Academic Project (Implementation technology editable / to be confirmed)
                    </span>
                  </div>
                </div>
              )}
              {(Boolean(project.github && project.github !== '#') || Boolean(project.demo && project.demo !== '#')) && (
                <div className="modal-actions">
                  {project.github && project.github !== '#' && (
                    <a href={project.github} target="_blank" rel="noreferrer">
                      <Code2 size={16} /> GitHub <ArrowUpRight size={14} />
                    </a>
                  )}
                  {project.demo && project.demo !== '#' && (
                    <a href={project.demo} target="_blank" rel="noreferrer">
                      Live demo <ArrowUpRight size={14} />
                    </a>
                  )}
                </div>
              )}
              <div className="modal-nav">
                <button onClick={() => moveProject(-1)} aria-label="Previous project">
                  <ArrowLeft size={17} /> PREVIOUS
                </button>
                <span>{project.number} / 03</span>
                <button onClick={() => moveProject(1)} aria-label="Next project">
                  NEXT <ArrowRight size={17} />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
