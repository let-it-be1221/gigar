import { useState } from 'react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import {
  FiMapPin, FiPhone, FiMail, FiClock, FiSend,
  FiUser, FiTag,
} from 'react-icons/fi'
import AnimatedSection from '../components/AnimatedSection'
import { publicApi } from '../api/client'

export default function Contact() {
  const [form, setForm]   = useState({ name: '', email: '', phone: '', subject: '', message: '' })
  const [sending, setSending] = useState(false)

  const update = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const submit = async (e) => {
    e.preventDefault()
    setSending(true)
    try {
      await publicApi.contact(form)
      toast.success('Message sent! We will get back to you within 24 hours.')
      setForm({ name: '', email: '', phone: '', subject: '', message: '' })
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Could not send message. Please try again.')
    } finally {
      setSending(false)
    }
  }

  const INFO = [
    { icon: FiMapPin, label: 'Visit us', value: 'Ledeta St, Addis Ababa, Ethiopia' },
    { icon: FiPhone, label: 'Call us', value: '+251 115 51 82 67' },
    { icon: FiMail,  label: 'Email us', value: 'info@gigartrading.com' },
    { icon: FiClock, label: 'Working hours', value: 'Mon – Fri: 8 AM – 6 PM · Saturday: 8 AM – 12 PM' },
  ]

  return (
    <>
      <section className="relative isolate overflow-hidden bg-gigar-navy py-20 text-white lg:py-28">
        <div className="absolute inset-0 -z-10">
          <img src="https://images.pexels.com/photos/6285147/pexels-photo-6285147.jpeg?auto=compress&cs=tinysrgb&w=1600" alt="" className="h-full w-full object-cover object-top" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/50 to-black/20" />
        </div>
        <div className="container-page relative">
          <AnimatedSection>
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-gigar-gold ring-1 ring-white/20">
              Contact us
            </span>
            <h1 className="mt-5 max-w-3xl font-display text-4xl font-extrabold leading-tight sm:text-5xl">
              Let's talk about your project
            </h1>
            <p className="mt-5 max-w-2xl text-lg text-white/80">
              Whether you're planning a workshop fit-out, building elevator installation or need
              after-sales support — our team is ready to help.
            </p>
          </AnimatedSection>
        </div>
      </section>

      <section className="py-16 lg:py-24">
        <div className="container-page grid gap-10 lg:grid-cols-3">
          {/* Info column */}
          <div className="space-y-4">
            {INFO.map((info, i) => (
              <motion.div
                key={info.label}
                initial={{ opacity: 0, x: -16 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.1 }}
                whileHover={{ x: 6 }}
                className="card-soft p-5"
              >
                <div className="flex items-start gap-4">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gigar-red/10 text-gigar-red">
                    <info.icon className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-gigar-navy/50">{info.label}</div>
                    <div className="mt-1 font-semibold text-gigar-navy">{info.value}</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Form column */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-2"
          >
            <div className="card-soft p-6 sm:p-8 lg:p-10">
              <h2 className="font-display text-2xl font-extrabold text-gigar-navy">Send us a message</h2>
              <p className="mt-2 text-sm text-gigar-navy/70">
                Fields marked with <span className="text-gigar-red">*</span> are required. We'll reply within 24 hours.
              </p>
              <form onSubmit={submit} className="mt-6 grid gap-4 sm:grid-cols-2">
                <Field icon={FiUser} label="Full name *" required>
                  <input className="input-field" required value={form.name} onChange={update('name')} placeholder="Your full name" />
                </Field>
                <Field icon={FiMail} label="Email *" required>
                  <input type="email" className="input-field" required value={form.email} onChange={update('email')} placeholder="you@example.com" />
                </Field>
                <Field icon={FiPhone} label="Phone">
                  <input className="input-field" value={form.phone} onChange={update('phone')} placeholder="+251 9…" />
                </Field>
                <Field icon={FiTag} label="Subject">
                  <input className="input-field" value={form.subject} onChange={update('subject')} placeholder="How can we help?" />
                </Field>
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-sm font-semibold text-gigar-navy">Message <span className="text-gigar-red">*</span></label>
                  <textarea
                    rows="6"
                    required
                    className="input-field !rounded-xl"
                    value={form.message}
                    onChange={update('message')}
                    placeholder="Tell us about your project, equipment needs or query…"
                  />
                </div>
                <div className="sm:col-span-2">
                  <button type="submit" disabled={sending} className="btn-primary w-full sm:w-auto">
                    {sending ? 'Sending…' : <>Send message <FiSend /></>}
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Map */}
      <section className="bg-gigar-mist py-12">
        <div className="container-page">
          <div className="relative overflow-hidden rounded-2xl border border-gigar-navy/10 shadow-gigar-soft">
            <iframe
              title="Gigar Trading location"
              src="https://maps.google.com/maps?q=9.01235,38.74415&t=&z=16&ie=UTF8&iwloc=&output=embed"
              className="h-[440px] w-full"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />

            {/* Red Location Pointer on the Map */}
            <div className="pointer-events-none absolute left-1/2 top-1/2 z-20 flex -translate-x-1/2 -translate-y-full flex-col items-center">
              {/* Red Location Pill */}
              <div className="mb-1.5 flex items-center gap-1.5 rounded-full bg-gigar-red px-3 py-1 text-xs font-black text-white shadow-xl ring-2 ring-white">
                <span className="h-2 w-2 rounded-full bg-white animate-pulse" />
                <span>Gigar Trading</span>
              </div>

              {/* Red Teardrop Map Pointer */}
              <div className="relative flex flex-col items-center">
                {/* Red pulsing beacon ring */}
                <span className="absolute bottom-1 h-8 w-8 rounded-full bg-gigar-red/40 animate-ping" />

                {/* Classic Red Map Pin SVG */}
                <svg
                  viewBox="0 0 32 44"
                  className="h-14 w-auto drop-shadow-2xl transition-transform hover:scale-110"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M16 0C7.163 0 0 7.163 0 16c0 11.8 16 28 16 28s16-16.2 16-28C32 7.163 24.837 0 16 0z"
                    fill="#DC2626"
                  />
                  <path
                    d="M16 1C7.716 1 1 7.716 1 16c0 11 15 26.5 15 26.5S31 27 31 16C31 7.716 24.284 1 16 1z"
                    stroke="#991B1B"
                    strokeWidth="1.5"
                  />
                  <circle cx="16" cy="15" r="5.5" fill="#FFFFFF" />
                  <circle cx="16" cy="15" r="2.5" fill="#DC2626" />
                </svg>

                {/* Ground shadow beneath the needle tip */}
                <div className="-mt-1 h-2 w-7 rounded-full bg-black/40 blur-[2px]" />
              </div>
            </div>

            {/* Floating Top-Left Card with Red Location Icon & Info */}
            <div className="absolute left-4 top-4 z-20 flex max-w-[calc(100%-2rem)] items-center gap-3 rounded-2xl border border-gigar-navy/10 bg-white/95 p-3 shadow-xl backdrop-blur-md sm:left-6 sm:top-6 sm:px-4 sm:py-3">
              <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-gigar-red text-white shadow-gigar-glow">
                <FiMapPin className="h-6 w-6 text-white" />
              </div>
              <div className="min-w-0 pr-1">
                <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-gigar-red">
                  <span className="inline-block h-1.5 w-1.5 rounded-full bg-gigar-red animate-pulse" />
                  Headquarters & Technical Center
                </div>
                <div className="truncate text-sm font-extrabold text-gigar-navy sm:text-base">
                  Gigar Trading
                </div>
                <div className="truncate text-xs text-gigar-navy/70">
                  Ledeta St, Addis Ababa, Ethiopia
                </div>
              </div>
              <a
                href="https://www.google.com/maps/search/?api=1&query=Ledeta+St%2C+Addis+Ababa%2C+Ethiopia"
                target="_blank"
                rel="noopener noreferrer"
                className="hidden items-center gap-1.5 rounded-xl bg-gigar-navy px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-gigar-red md:inline-flex"
              >
                Get Directions
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

function Field({ icon: Icon, label, required, children }) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-semibold text-gigar-navy">
        {label}
        {!required && <span className="text-gigar-navy/40"> (optional)</span>}
      </label>
      <div className="relative">
        <Icon className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gigar-navy/40" />
        <div className="[&_input]:pl-10 [&_input]:pr-4 [&_input]:py-3 [&>div]:contents">
          {children}
        </div>
      </div>
    </div>
  )
}
