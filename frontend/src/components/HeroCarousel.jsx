import { useEffect, useState, useCallback, useRef } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { FiArrowRight, FiArrowLeft, FiChevronRight, FiZap } from 'react-icons/fi'
import { publicApi } from '../api/client'
import { getMediaPath } from '../utils/format'
import SmartImage from './SmartImage'

const AUTOPLAY_MS = 9000   // longer than image-only so video slides have time to play

// Fallback slides if the API is unreachable.
// All URLs below are visually verified Gigar-relevant photos returning HTTP 200.
const FALLBACK_SLIDES = [
  {
    id: 1, badge: 'Vertical Transport', category: 'Elevators', media_type: 'image',
    title: 'Building Elevators & Escalators',
    subtitle: 'Traction, hydraulic & MRL passenger lifts and escalators installed and serviced across Ethiopia.',
    image_url: 'https://images.pexels.com/photos/34662315/pexels-photo-34662315.jpeg?auto=compress&cs=tinysrgb&w=1920',
    cta_text: 'Explore elevators', cta_link: '/products',
  },
  {
    id: 2, badge: 'Authorized Distributor', category: 'Lifts', media_type: 'image',
    title: 'BendPak Car Lifts & Garage Equipment',
    subtitle: 'Premium two-post & four-post vehicle lifts, workshop tools and lubrication equipment.',
    image_url: 'https://images.pexels.com/photos/7019609/pexels-photo-7019609.jpeg?auto=compress&cs=tinysrgb&w=1920',
    cta_text: 'Explore lifts', cta_link: '/products',
  },
  {
    id: 3, badge: 'Workshop Solutions', category: 'Paint Booths', media_type: 'image',
    title: 'OMIA Paint Booths',
    subtitle: 'Dust-free, temperature-controlled spray booths for professional paintwork.',
    image_url: 'https://images.pexels.com/photos/6870314/pexels-photo-6870314.jpeg?auto=compress&cs=tinysrgb&w=1920',
    cta_text: 'Explore paint booths', cta_link: '/products',
  },
  {
    id: 4, badge: 'Inspection Technology', category: 'Vehicle Test Equipment', media_type: 'image',
    title: 'VTEQ Vehicle Test Equipment',
    subtitle: 'Brake, suspension, side-slip & headlight alignment test lanes for inspection centers.',
    image_url: 'https://images.pexels.com/photos/5506047/pexels-photo-5506047.jpeg?auto=compress&cs=tinysrgb&w=1920',
    cta_text: 'Explore test equipment', cta_link: '/products',
  },
  {
    id: 5, badge: 'Power, HVAC & Dispensers', category: 'Facility Equipment', media_type: 'image',
    title: 'Facility, Power & Fuel Dispenser Solutions',
    subtitle: 'Fujitsu VRF systems, power products, heavy-duty washers and fuel/oil dispensers.',
    image_url: 'https://images.pexels.com/photos/6471913/pexels-photo-6471913.jpeg?auto=compress&cs=tinysrgb&w=1920',
    cta_text: 'Explore facility equipment', cta_link: '/products',
  },
]

const STATS = [
  { v: '20+', label: 'Years in business' },
  { v: '500+', label: 'Workshops equipped' },
  { v: '12', label: 'Global brand partners' },
  { v: '24/7', label: 'After-sales support' },
]

// Reads cached active slides so the carousel renders the user's real slide
// immediately on page load/refresh without flashing old fallback images.
const getInitialSlides = () => {
  try {
    const raw = localStorage.getItem('gigar_carousel_slides')
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed) && parsed.length > 0) return parsed
    }
  } catch {}
  return []
}

export default function HeroCarousel() {
  const [slides, setSlides] = useState(getInitialSlides)
  const [loading, setLoading] = useState(() => getInitialSlides().length === 0)
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const [direction, setDirection] = useState(1)
  const videoRef = useRef(null)

  useEffect(() => {
    publicApi.carousel()
      .then(({ data }) => {
        if (Array.isArray(data) && data.length > 0) {
          setSlides(data)
          try {
            localStorage.setItem('gigar_carousel_slides', JSON.stringify(data))
          } catch {}
        } else {
          setSlides([])
          try {
            localStorage.removeItem('gigar_carousel_slides')
          } catch {}
        }
      })
      .catch(() => {
        // Only use fallback if completely offline and nothing cached
        setSlides((prev) => (prev && prev.length > 0 ? prev : FALLBACK_SLIDES))
      })
      .finally(() => setLoading(false))
  }, [])

  // Pause/play the active background video in sync with the carousel pause
  // state (so hovering the carousel pauses the video too, not just the auto-
  // advance). Ensures muted is explicitly enforced in DOM to satisfy autoplay policies.
  useEffect(() => {
    const v = videoRef.current
    if (!v) return
    v.muted = true
    if (paused) {
      v.pause()
    } else {
      v.play().catch(() => {/* autoplay may be blocked; ignore */ })
    }
  }, [paused, index])

  const total = slides.length

  const goNext = useCallback(() => {
    setDirection(1)
    setIndex((i) => (i + 1) % total)
  }, [total])

  const goPrev = useCallback(() => {
    setDirection(-1)
    setIndex((i) => (i - 1 + total) % total)
  }, [total])

  const goTo = (i) => {
    setDirection(i > index ? 1 : -1)
    setIndex(i)
  }

  useEffect(() => {
    if (paused || total <= 1) return
    const t = setInterval(goNext, AUTOPLAY_MS)
    return () => clearInterval(t)
  }, [paused, total, goNext])

  // If waiting for the initial network response and no cached slides exist,
  // show a clean ambient placeholder instead of flashing old inactive slides.
  if (loading && slides.length === 0) {
    return (
      <section className="relative isolate overflow-hidden bg-gigar-navy text-white">
        <div className="relative h-[78vh] min-h-[600px] w-full flex items-center">
          <div className="container-page">
            <div className="max-w-3xl space-y-5">
              <div className="h-6 w-36 rounded-full bg-white/10 animate-pulse" />
              <div className="h-14 w-3/4 rounded-2xl bg-white/10 animate-pulse" />
              <div className="h-6 w-1/2 rounded-xl bg-white/10 animate-pulse" />
              <div className="mt-8 flex gap-4">
                <div className="h-12 w-36 rounded-full bg-white/10 animate-pulse" />
                <div className="h-12 w-36 rounded-full bg-white/10 animate-pulse" />
              </div>
            </div>
          </div>
        </div>
      </section>
    )
  }

  const current = slides[index] || FALLBACK_SLIDES[0]

  return (
    <section
      className="relative isolate overflow-hidden bg-gigar-navy text-white"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Slides */}
      <div className="relative h-[78vh] min-h-[600px] w-full">
        <AnimatePresence initial={false} custom={direction} mode="popLayout">
          <motion.div
            key={current.id}
            custom={direction}
            initial={{ opacity: 0, scale: 1.05 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0"
          >
            {/* Background video — if the admin uploaded a video, play it as the
                slide background (muted + autoplay + loop + playsinline so it
                works on mobile Safari). Falls back to the still image as the
                poster frame + for browsers without video support. The video
                ref lets us pause/play in sync with the carousel pause state. */}
            {current.video_url ? (
              <video
                ref={(el) => {
                  videoRef.current = el
                  if (el) {
                    el.muted = true
                    el.defaultMuted = true
                  }
                }}
                src={getMediaPath(current.video_url)}
                className="h-full w-full object-cover"
                autoPlay
                muted
                loop
                playsInline
                preload="auto"
                poster={getMediaPath(current.image_url || current.video_poster)}
                onLoadedData={(e) => {
                  if (!paused) {
                    e.currentTarget.muted = true
                    e.currentTarget.play().catch(() => { })
                  }
                }}
              >
                <source src={getMediaPath(current.video_url)} type="video/mp4" />
              </video>
            ) : (
              <SmartImage
                src={getMediaPath(current.image_url)}
                alt={current.title}
                fallbackSeed={`gigar-carousel-${current.id}`}
                className="h-full w-full object-cover"
                loading="eager"
              />
            )}
            {/* Lighter overlay: only a left-to-right gradient for text legibility on the
                left side; the right side of the carousel image shows through clearly. */}
            <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/20 to-transparent" />
          </motion.div>
        </AnimatePresence>

        {/* Floating accent shapes — kept subtle */}
        <motion.div
          className="pointer-events-none absolute right-10 top-24 h-64 w-64 rounded-full bg-gigar-red/20 blur-3xl"
          animate={{ scale: [1, 1.15, 1], opacity: [0.4, 0.6, 0.4] }}
          transition={{ repeat: Infinity, duration: 6 }}
        />
      </div>

      {/* Content overlay */}
      <div className="container-page absolute inset-0 flex flex-col justify-center">
        <div className="max-w-3xl">
          <AnimatePresence mode="wait">
            <motion.div
              key={`content-${current.id}`}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              {current.badge && (
                <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-gigar-gold ring-1 ring-white/20 backdrop-blur">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-gigar-gold" />
                  {current.badge}
                </span>
              )}
              <h1 className="mt-5 font-display text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
                {current.title}
              </h1>
              {current.subtitle && (
                <p className="mt-5 max-w-xl text-lg leading-relaxed text-white/85">
                  {current.subtitle}
                </p>
              )}
              <div className="mt-8 flex flex-wrap gap-4">
                {current.cta_link && (
                  <Link to={current.cta_link} className="btn-primary">
                    {current.cta_text || 'Learn more'} <FiArrowRight />
                  </Link>
                )}
                <Link to="/services#products" className="btn-ghost">
                  View products <FiChevronRight />
                </Link>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Stats strip */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mt-12 hidden grid-cols-2 gap-4 sm:grid sm:grid-cols-4 lg:max-w-2xl"
          >
            {STATS.map((s) => (
              <div key={s.label} className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur">
                <div className="font-display text-2xl font-extrabold text-gigar-gold">{s.v}</div>
                <div className="text-xs font-medium text-white/70">{s.label}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </div>

      {/* Navigation arrows */}
      {total > 1 && (
        <>
          <button
            onClick={goPrev}
            aria-label="Previous slide"
            className="absolute left-3 top-1/2 z-10 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur ring-1 ring-white/20 transition hover:bg-gigar-red hover:scale-110 sm:left-6"
          >
            <FiArrowLeft className="h-5 w-5" />
          </button>
          <button
            onClick={goNext}
            aria-label="Next slide"
            className="absolute right-3 top-1/2 z-10 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur ring-1 ring-white/20 transition hover:bg-gigar-red hover:scale-110 sm:right-6"
          >
            <FiArrowRight className="h-5 w-5" />
          </button>
        </>
      )}

      {/* Dots / progress bar */}
      {total > 1 && (
        <div className="absolute bottom-6 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2">
          {slides.map((s, i) => (
            <button
              key={s.id || i}
              onClick={() => goTo(i)}
              aria-label={`Go to slide ${i + 1}`}
              className="group relative h-1.5 overflow-hidden rounded-full bg-white/30 transition-all"
              style={{ width: i === index ? '40px' : '14px' }}
            >
              {i === index && !paused && (
                <motion.span
                  key={`progress-${index}`}
                  className="absolute inset-0 bg-gigar-gold"
                  initial={{ width: '0%' }}
                  animate={{ width: '100%' }}
                  transition={{ duration: AUTOPLAY_MS / 1000, ease: 'linear' }}
                />
              )}
              {i === index && paused && <span className="absolute inset-0 bg-gigar-gold" />}
            </button>
          ))}
        </div>
      )}

      {/* Slide counter */}
      <div className="absolute bottom-6 right-6 z-10 hidden items-center gap-2 text-sm font-semibold text-white/70 sm:flex">
        <FiZap className="h-4 w-4 text-gigar-gold" />
        {String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
      </div>
    </section>
  )
}
