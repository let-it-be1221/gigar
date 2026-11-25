import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  FiMapPin, FiPhone, FiMail, FiClock, FiArrowUp,
  FiFacebook, FiTwitter, FiLinkedin, FiYoutube, FiSend,
  FiCheckCircle,
} from 'react-icons/fi'
import toast from 'react-hot-toast'
import { publicApi } from '../api/client'

const SERVICE_LINKS = [
  'GPS & Speed Limit Devices',
  'BendPak Car Lifts',
  'Garage Equipment',
  'Elevators & Escalators',
  'OMIA Paint Booths',
  'Heavy Equipment',
]

const COMPANY_LINKS = [
  { label: 'About Us', to: '/about' },
  { label: 'Services', to: '/services' },
  { label: 'Blog & News', to: '/blog' },
  { label: 'Contact', to: '/contact' },
]

export default function Footer() {
  const [email, setEmail]         = useState('')
  const [subscribing, setSubscribing] = useState(false)
  const scrollTop = () => window.scrollTo({ top: 0, behavior: 'smooth' })

  const subscribe = async (e) => {
    e.preventDefault()
    if (!email?.trim()) {
      toast.error('Please enter your email address.')
      return
    }
    setSubscribing(true)
    try {
      const { data } = await publicApi.newsletter(email.trim())
      toast.success(data.message || 'Thanks for subscribing!')
      setEmail('')
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Could not subscribe. Please try again.')
    } finally {
      setSubscribing(false)
    }
  }

  return (
    <footer className="relative overflow-hidden bg-[#181D26] text-white">
      {/* Decorative ambient gradient blobs */}
      <div className="pointer-events-none absolute -top-24 right-0 h-80 w-80 rounded-full bg-gigar-redHover/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 left-0 h-80 w-80 rounded-full bg-gigar-gold/10 blur-3xl" />

      {/* Top CTA strip */}
      <div className="relative border-b border-white/10 bg-white/[0.02]">
        <div className="container-page flex flex-col items-center justify-between gap-6 py-10 lg:flex-row">
          <div>
            <h3 className="font-display text-2xl font-extrabold text-white sm:text-3xl">
              Ready to upgrade your workshop or facility?
            </h3>
            <p className="mt-2 max-w-xl text-sm text-slate-300">
              Talk to our team about garage equipment, lifts, elevators and industrial machinery —
              we design, supply and install across Ethiopia.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a
              href="tel:+251115518267"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-gigar-redHover px-6 py-3 text-sm font-bold text-white shadow-lg shadow-red-900/30 transition-all duration-300 hover:-translate-y-0.5 hover:bg-red-700"
            >
              Call +251 115 51 82 67
            </a>
            <Link to="/contact" className="btn-ghost text-white border-white/25 hover:bg-white/15">
              Get a Quote
            </Link>
          </div>
        </div>
      </div>

      {/* Mission / Vision / Values strip */}
      <div className="relative border-b border-white/10 bg-white/[0.01]">
        <div className="container-page grid gap-6 py-10 sm:grid-cols-3">
          <div>
            <h4 className="text-sm font-black uppercase tracking-[0.18em] text-gigar-gold">Our Vision</h4>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
              To be Ethiopia's most trusted industrial equipment partner — setting the national benchmark for quality, safety and after-sales service.
            </p>
          </div>
          <div>
            <h4 className="text-sm font-black uppercase tracking-[0.18em] text-gigar-gold">Our Mission</h4>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
              To import, supply and install world-class equipment with full local support — empowering workshops, facilities and businesses to operate at their best.
            </p>
          </div>
          <div>
            <h4 className="text-sm font-black uppercase tracking-[0.18em] text-gigar-gold">Our Values</h4>
            <ul className="mt-2.5 space-y-2">
              <li className="flex items-start gap-2 text-sm text-slate-300">
                <FiCheckCircle className="mt-0.5 h-4 w-4 flex-shrink-0 text-gigar-gold" />
                Quality First — equipment that meets international safety standards
              </li>
              <li className="flex items-start gap-2 text-sm text-slate-300">
                <FiCheckCircle className="mt-0.5 h-4 w-4 flex-shrink-0 text-gigar-gold" />
                Customer Success — measured by long-term satisfaction, not single transactions
              </li>
              <li className="flex items-start gap-2 text-sm text-slate-300">
                <FiCheckCircle className="mt-0.5 h-4 w-4 flex-shrink-0 text-gigar-gold" />
                Technical Excellence — certified engineers continuously trained on latest technology
              </li>
              <li className="flex items-start gap-2 text-sm text-slate-300">
                <FiCheckCircle className="mt-0.5 h-4 w-4 flex-shrink-0 text-gigar-gold" />
                After-Sales Commitment — every installation backed by warranty and support
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="container-page relative grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-4">
        {/* Brand */}
        <div>
          <motion.img
            src="/logo.png"
            alt="Gigar Trading logo"
            className="h-16 w-auto"
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          />
          <p className="mt-4 text-sm leading-relaxed text-slate-300">
            Gigar Trading & Technical Center has been Ethiopia's trusted supplier of garage
            equipment, lifts and industrial machinery since 1985 E.C. — importing world-class brands
            with full local installation and after-sales support.
          </p>
          <div className="mt-5 flex items-center gap-2">
            {[FiFacebook, FiTwitter, FiLinkedin, FiYoutube].map((Icon, i) => (
              <a
                key={i}
                href="#"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white transition-all hover:bg-gigar-redHover hover:scale-110"
              >
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>

        {/* Services */}
        <div>
          <h4 className="mb-4 text-sm font-black uppercase tracking-[0.18em] text-gigar-gold">Our Services</h4>
          <ul className="space-y-2 text-sm text-slate-300">
            {SERVICE_LINKS.map((s) => (
              <li key={s}>
                <Link to="/services" className="inline-flex items-center gap-2 hover:text-white hover:translate-x-1 transition-all">
                  <span className="text-gigar-gold">›</span> {s}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Company */}
        <div>
          <h4 className="mb-4 text-sm font-black uppercase tracking-[0.18em] text-gigar-gold">Company</h4>
          <ul className="space-y-2 text-sm text-slate-300">
            {COMPANY_LINKS.map((c) => (
              <li key={c.to}>
                <Link to={c.to} className="hover:text-white hover:translate-x-1 transition-all">{c.label}</Link>
              </li>
            ))}
          </ul>
          <h4 className="mb-3 mt-6 text-sm font-black uppercase tracking-[0.18em] text-gigar-gold">Newsletter</h4>
          <form onSubmit={subscribe} className="flex gap-2">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Your email"
              disabled={subscribing}
              className="flex-1 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm text-white placeholder:text-slate-400 focus:border-gigar-gold focus:outline-none disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={subscribing}
              title="Subscribe"
              className="rounded-full bg-gigar-gold px-3.5 py-2.5 font-bold text-gigar-navyDark transition-colors hover:bg-yellow-400 disabled:opacity-60"
            >
              <FiSend className="h-4 w-4" />
            </button>
          </form>
        </div>

        {/* Contact */}
        <div>
          <h4 className="mb-4 text-sm font-black uppercase tracking-[0.18em] text-gigar-gold">Get in Touch</h4>
          <ul className="space-y-3 text-sm text-slate-300">
            <li className="flex items-start gap-3">
              <FiMapPin className="mt-0.5 h-4 w-4 text-gigar-gold" />
              <span>Ledeta St, Addis Ababa, Ethiopia</span>
            </li>
            <li className="flex items-start gap-3">
              <FiPhone className="mt-0.5 h-4 w-4 text-gigar-gold" />
              <a href="tel:+251115518267" className="hover:text-white">+251 115 51 82 67</a>
            </li>
            <li className="flex items-start gap-3">
              <FiMail className="mt-0.5 h-4 w-4 text-gigar-gold" />
              <a href="mailto:info@gigartrading.com" className="hover:text-white">info@gigartrading.com</a>
            </li>
            <li className="flex items-start gap-3">
              <FiClock className="mt-0.5 h-4 w-4 text-gigar-gold" />
              <span>Mon – Fri: 8:00 AM – 6:00 PM<br />Saturday: 8:00 AM – 12:00 PM · Sunday: Closed</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="relative border-t border-white/10 bg-black/20">
        <div className="container-page flex flex-col items-center justify-between gap-4 py-6 text-xs text-slate-400 sm:flex-row">
          <p>© {new Date().getFullYear()} Gigar Trading & Technical Center. All rights reserved.</p>
          <button
            onClick={scrollTop}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white transition-all hover:bg-gigar-redHover hover:scale-110"
            aria-label="Back to top"
          >
            <FiArrowUp className="h-4 w-4" />
          </button>
        </div>
      </div>
    </footer>
  )
}
