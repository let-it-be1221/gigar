import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { FiArrowRight, FiUsers, FiCheckCircle, FiMessageSquare } from 'react-icons/fi'
import AnimatedSection from './AnimatedSection'
import SmartImage from './SmartImage'
import Loader from './Loader'
import { publicApi } from '../api/client'

export default function FeaturedCustomers() {
  const [customers, setCustomers] = useState([])
  const [stats, setStats]         = useState({})
  const [loading, setLoading]     = useState(true)

  useEffect(() => {
    Promise.all([publicApi.featuredCustomers(), publicApi.customerStats()])
      .then(([c, s]) => {
        setCustomers(c.data || [])
        setStats(s.data.stats || {})
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  // Total across all categories
  const totals = Object.values(stats).reduce(
    (acc, s) => ({ clients: acc.clients + s.clients, units: acc.units + s.units }),
    { clients: 0, units: 0 },
  )

  if (loading) return (
    <section className="py-16">
      <div className="container-page">
        <div className="flex justify-center"><Loader label="Loading customers…" /></div>
      </div>
    </section>
  )

  if (customers.length === 0) return null

  return (
    <section className="border-t border-gigar-navy/10 bg-white py-20 lg:py-24">
      <div className="container-page">
        <AnimatedSection className="mb-12 flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <span className="section-eyebrow">
              <FiUsers className="h-3.5 w-3.5" /> Trusted by
            </span>
            <h2 className="mt-4 font-display text-3xl font-extrabold text-gigar-navy sm:text-4xl">
              {totals.clients || 200}+ Ethiopian businesses rely on Gigar Trading
            </h2>
            <p className="mt-3 text-gigar-navy/70">
              Hotels, hospitals, workshops, real-estate developers and government agencies —
              we've installed {(totals.units || 5200).toLocaleString()}+ units across Ethiopia since 1985.
            </p>
          </div>
          <Link to="/customers" className="btn-outline whitespace-nowrap">
            All customers <FiArrowRight />
          </Link>
        </AnimatedSection>

        {/* Top: client logos marquee (6 items perfectly filling 6 columns) */}
        <div className="mb-10 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-6 sm:gap-4">
          {customers.slice(0, 6).map((c, i) => (
            <motion.div
              key={c.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              whileHover={{ y: -4 }}
              className="group relative flex flex-col items-center justify-center rounded-2xl bg-gigar-mist/50 p-4 shadow-sm ring-1 ring-gigar-navy/8 transition hover:bg-white hover:shadow-gigar-soft hover:ring-gigar-redHover/30"
            >
              <Link to={`/customers/${c.slug}`} className="absolute inset-0 z-10 rounded-2xl" aria-label={`View ${c.name} story`} />
              <div className="flex h-14 w-full max-w-[120px] items-center justify-center overflow-hidden rounded-xl bg-white p-1.5 shadow-sm ring-1 ring-gigar-navy/5">
                <SmartImage
                  src={c.logo_url}
                  alt={c.name}
                  fallbackSeed={c.slug || c.name}
                  className="h-full w-full object-contain p-0.5 transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <div className="mt-2.5 line-clamp-1 text-center text-xs font-black text-gigar-navy transition-colors group-hover:text-gigar-red">
                {c.name}
              </div>
              <div className="text-center text-[10px] font-semibold text-gigar-navy/60">{c.sector}</div>
            </motion.div>
          ))}
        </div>

        {/* Featured customer stories — 4 contextual cards covering Hotel, Hospital, Workshop & Government */}
        <div className="grid gap-6 lg:grid-cols-2">
          {customers.slice(0, 4).map((c, i) => (
            <motion.article
              key={c.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              whileHover={{ y: -6 }}
              className="group relative flex flex-col overflow-hidden rounded-2xl border border-gigar-navy/10 bg-white shadow-gigar-soft transition-all hover:border-gigar-red/30 hover:shadow-gigar-glow md:flex-row"
            >
              <Link to={`/customers/${c.slug}`} className="absolute inset-0 z-10" aria-label={`View ${c.name} story`} />
              <div className="relative h-48 overflow-hidden md:h-auto md:w-2/5 flex-shrink-0">
                <SmartImage
                  src={c.cover_image}
                  alt={c.name}
                  fallbackSeed={c.slug || c.name}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-gigar-navy/85 via-gigar-navy/20 to-transparent" />
                {c.logo_url && (
                  <div className="absolute bottom-3 left-3 flex h-10 w-16 items-center justify-center overflow-hidden rounded-lg bg-white/95 p-1 shadow-md backdrop-blur">
                    <SmartImage
                      src={c.logo_url}
                      alt={c.name}
                      fallbackSeed={`${c.slug || c.name}-logo`}
                      className="h-full w-full object-contain"
                    />
                  </div>
                )}
              </div>
              <div className="flex flex-1 flex-col p-6">
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-gigar-red px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                    {c.sector || 'Customer'}
                  </span>
                  <span className="text-xs text-gigar-navy/60">{c.location}</span>
                </div>
                <h3 className="mt-2 font-display text-lg font-bold text-gigar-navy">{c.name}</h3>
                {c.project_name && (
                  <div className="mt-1 text-xs font-semibold text-gigar-red leading-snug">{c.project_name}</div>
                )}
                {c.testimonial && (
                  <blockquote className="mt-3 border-l-2 border-gigar-red/40 pl-3 italic text-sm text-gigar-navy/80">
                    <FiMessageSquare className="mb-1 h-3 w-3 text-gigar-red/50" />
                    "{c.testimonial}"
                    {c.testimonial_author && (
                      <footer className="mt-1 not-italic text-xs font-medium text-gigar-navy/60">
                        — {c.testimonial_author}
                      </footer>
                    )}
                  </blockquote>
                )}
                {c.units_installed > 0 && (
                  <div className="mt-3 inline-flex items-center gap-1.5 rounded-md bg-gigar-red/10 px-2.5 py-1 text-xs font-semibold text-gigar-red self-start">
                    <FiCheckCircle className="h-3.5 w-3.5" /> {c.units_installed.toLocaleString()} units installed
                  </div>
                )}
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  )
}
