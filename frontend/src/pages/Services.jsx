import { useEffect, useState, useRef } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  FiUsers, FiCheckCircle, FiArrowRight, FiPhone, FiChevronRight,
} from 'react-icons/fi'
import AnimatedSection from '../components/AnimatedSection'
import SmartImage from '../components/SmartImage'
import TechnicalSpecs from '../components/TechnicalSpecs'
import { publicApi } from '../api/client'
import { getMediaPath } from '../utils/format'

// The 5 product categories shown as a vertical list on the LEFT margin of the
// page — but ONLY when 'Supplying & Installing Equipments' is the active line.
const SIDEBAR_CATEGORIES = [
  'building-elevators',
  'building-lifts',
  'paint-booths',
  'facility-equipment',
  'vehicle-test-equipment',
]

// The 5 service lines — Products is the 5th tab (moved from its own
// navbar item into Services per user request).
const SERVICE_LINES = [
  { id: 'supplying-and-installing', short: 'Supplying & Installing',  full: 'Supplying & Installing Equipments' },
  { id: 'maintenance-service',      short: 'Maintenance',             full: 'Maintenance Service' },
  { id: 'technical-consultancy',    short: 'Technical Consultancy',   full: 'Technical Consultancy' },
  { id: 'vehicle-inspection-test',  short: 'Vehicle Inspection Test', full: 'Vehicle Inspection Test' },
  { id: 'products',                 short: 'Products',                full: 'Products' },
]

// Static content for Maintenance Service + Technical Consultancy + Vehicle Inspection
const MAINTENANCE_HIGHLIGHTS = [
  'Annual Maintenance Contracts (AMC) with fixed response times',
  '24/7 emergency breakdown call-out across Addis Ababa',
  'Genuine OEM spare parts inventory',
  'Safety inspection & certification reports',
  'On-site preventive maintenance scheduling',
  'Quarterly service reports + performance metrics',
]
const MAINTENANCE_DESC = 'Annual maintenance contracts (AMC) and 24/7 emergency call-out support for every installation. Our certified technicians perform scheduled preventive maintenance, safety inspections, parts replacement and breakdown repairs — minimizing downtime and extending equipment lifespan.'
const MAINTENANCE_IMAGE = 'https://images.pexels.com/photos/3855223/pexels-photo-3855223.jpeg?auto=compress&cs=tinysrgb&w=1200'

const CONSULTANCY_HIGHLIGHTS = [
  'Workshop layout & equipment sizing consultancy',
  'Elevator load & traffic analysis for buildings',
  'Project cost estimation & ROI analysis',
  'Compliance review with Ethiopian regulations',
  'Tender specifications & RFP support',
  'On-site engineering supervision',
]
const CONSULTANCY_DESC = 'Our engineers help you plan, design and optimize your workshop or facility before you buy. We provide load calculations, equipment sizing, layout design, capacity planning and project cost analysis — ensuring you invest in the right equipment the first time.'
const CONSULTANCY_IMAGE = 'https://images.pexels.com/photos/6615086/pexels-photo-6615086.jpeg?auto=compress&cs=tinysrgb&w=1200'

const VEHICLE_INSPECTION_HIGHLIGHTS = [
  'Complete VTEQ vehicle test lane operation',
  'Brake, suspension, side-slip & headlight alignment testing',
  'Government-certified inspection reports',
  'Fleet inspection contracts with bulk pricing',
  'Pre-purchase vehicle condition assessments',
  'Annual recertification for commercial vehicles',
]
const VEHICLE_INSPECTION_DESC = 'Gigar Trading operates complete VTEQ vehicle test lanes for government and private inspection centers across Ethiopia. Our certified inspectors run brake, suspension, side-slip and headlight alignment tests for commercial fleets, pre-purchase assessments and annual recertifications — issuing government-compliant inspection reports on every vehicle.'
const VEHICLE_INSPECTION_IMAGE = 'https://images.unsplash.com/photo-1613214149922-f1809c99b414?w=1200&q=80&auto=format&fit=crop'

// Product images for the Products tab (mirrored from the old /products page)
const PRODUCT_IMAGES = {
  'building-elevators':       { image: 'https://images.pexels.com/photos/34662315/pexels-photo-34662315.jpeg?auto=compress&cs=tinysrgb&w=800' },
  'building-lifts':           { image: 'https://images.pexels.com/photos/13005094/pexels-photo-13005094.jpeg?auto=compress&cs=tinysrgb&w=800' },
  'escalators':               { image: 'https://images.pexels.com/photos/29027880/pexels-photo-29027880.jpeg?auto=compress&cs=tinysrgb&w=800' },
  'paint-booths':            { image: 'https://images.pexels.com/photos/6870314/pexels-photo-6870314.jpeg?auto=compress&cs=tinysrgb&w=800' },
  'vehicle-test-equipment':   { image: 'https://images.pexels.com/photos/5506047/pexels-photo-5506047.jpeg?auto=compress&cs=tinysrgb&w=800' },
  'facility-equipment':       { image: 'https://images.pexels.com/photos/6471913/pexels-photo-6471913.jpeg?auto=compress&cs=tinysrgb&w=800' },
  'car-lifts':               { image: 'https://images.pexels.com/photos/7019609/pexels-photo-7019609.jpeg?auto=compress&cs=tinysrgb&w=800' },
  'gps-speed-limit':         { image: 'https://images.pexels.com/photos/6044782/pexels-photo-6044782.jpeg?auto=compress&cs=tinysrgb&w=800' },
  'heavy-equipment':         { image: 'https://images.pexels.com/photos/30751525/pexels-photo-30751525.jpeg?auto=compress&cs=tinysrgb&w=800' },
  'fuel-dispensers':         { image: 'https://images.pexels.com/photos/34636185/pexels-photo-34636185.jpeg?auto=compress&cs=tinysrgb&w=800' },
  'power-products':          { image: 'https://images.pexels.com/photos/35596450/pexels-photo-35596450.jpeg?auto=compress&cs=tinysrgb&w=800' },
  'tools':                   { image: 'https://images.pexels.com/photos/3855223/pexels-photo-3855223.jpeg?auto=compress&cs=tinysrgb&w=800' },
}

// Default initial products catalog so page renders instantly without any loading spinner
const DEFAULT_PRODUCTS = [
  {
    id: 'building-elevators',
    icon: 'elevator',
    title: 'Building Elevators',
    tagline: 'Traction, hydraulic & MRL elevator systems',
    description: 'Traction elevators for mid/high-rise buildings, hydraulic elevators for low-rise installations, and machine-room-less (MRL) elevators for modern commercial buildings. All systems include steel ropes, counterweights, regenerative drives and emergency backup.',
    long_description: 'Gigar Trading is renowned for importing high-quality building elevators and equipping them with professional installation teams. We have successfully installed elevators for government agencies and private commercial buildings across Ethiopia, with full traffic analysis, load calculations and 24/7 emergency call-out support. Every installation is backed by a multi-year Annual Maintenance Contract and genuine OEM spare parts inventory.',
    cover_image: 'https://images.pexels.com/photos/34662315/pexels-photo-34662315.jpeg?auto=compress&cs=tinysrgb&w=1200',
    features: ['Traction (6+ floors)', 'Hydraulic (2-5 floors)', 'MRL systems', '24/7 emergency support'],
  },
  {
    id: 'building-lifts',
    icon: 'lift',
    title: 'Building Lifts',
    tagline: 'Vertical mobility for any staircase',
    description: 'Stair lifts for elderly and mobility-impaired residents, curved and straight rail systems with custom 3D-measured rails. Includes seatbelts, obstruction sensors, swivel seats, battery backup and remote control call-and-send operation.',
    long_description: 'Gigar Trading supplies and installs stair lifts for residential and commercial buildings, restoring independent mobility for elderly and mobility-impaired residents. Every rail is custom 3D-measured to follow the exact geometry of your staircase — straight or curved, single-flight or multi-landing. Our team handles installation in a single day with no structural modifications, and every unit includes battery backup for power cuts, obstruction sensors, swivel seats and remote call-and-send operation.',
    cover_image: 'https://images.pexels.com/photos/13005094/pexels-photo-13005094.jpeg?auto=compress&cs=tinysrgb&w=1200',
    features: ['Straight-rail stair lifts', 'Curved-rail stair lifts', 'Battery backup', 'Same-day installation'],
  },
  {
    id: 'paint-booths',
    icon: 'spray',
    title: 'Paint Booths',
    tagline: 'Dust-free, temperature-controlled spray booths',
    description: 'OMIA vehicle paint booths with advanced downdraft ventilation, precise temperature control (20-25°C) and humidity management for professional paint finishes. Full installation includes foundation, electrical, exhaust ducting and air-balance certification.',
    long_description: 'Gigar Trading supplies and installs OMIA paint booths for professional vehicle paint shops. Each booth features advanced downdraft ventilation that removes overspray and dust, precise temperature control (20-25°C) for optimal paint flow, and humidity management to eliminate defects. We handle the full installation — foundation preparation, electrical connections, exhaust ducting and final air-balance certification — so your booth is ready for production on day one. Every installation includes operator training and a preventive maintenance contract.',
    cover_image: 'https://images.pexels.com/photos/6870314/pexels-photo-6870314.jpeg?auto=compress&cs=tinysrgb&w=1200',
    features: ['Downdraft ventilation', 'Temperature control 20-25°C', 'Humidity management', 'Air-balance certification'],
  },
  {
    id: 'facility-equipment',
    icon: 'ac',
    title: 'Facility Equipments',
    tagline: 'Air conditioning, washing machines & power systems',
    description: 'Fujitsu split, cassette and VRF air-conditioning systems, LGS duty washing machines for hotels/hospitals/laundromats, and complete facility equipment supply. Low water and energy consumption, with full preventive-maintenance contracts.',
    long_description: 'Gigar Trading equips hotels, hospitals, laundromats and office towers with the full spectrum of facility equipment — Fujitsu VRF and split air-conditioning systems, LGS heavy-duty industrial washing machines, backup generators and material-handling equipment. We design each installation around the customer\'s daily volume and energy budget, and back it with one annual maintenance contract that covers all equipment — simplified operations, lower total cost of ownership, and a single call-out number for everything.',
    cover_image: 'https://images.pexels.com/photos/6471913/pexels-photo-6471913.jpeg?auto=compress&cs=tinysrgb&w=1200',
    features: ['Fujitsu VRF systems', 'Industrial washing machines', 'Energy efficient', 'Full AMC available'],
  },
  {
    id: 'vehicle-test-equipment',
    icon: 'gauge',
    title: 'Vehicle Test Equipments',
    tagline: 'Brake, suspension, side-slip & headlight testing',
    description: 'VTEQ vehicle test lanes for inspection centers — brake testers (per-wheel force + imbalance), suspension testers, side-slip plates and headlight aligners. Complete installation includes mechanical, electrical, software commissioning and operator training.',
    long_description: 'Gigar Trading supplies and installs complete VTEQ vehicle test lanes for government and private inspection centers. Each lane includes four core measurement stations — brake testers (per-wheel force and imbalance), suspension testers, side-slip plates and headlight aligners — integrated through a unified software platform. Our engineers handle the full installation: mechanical foundations, electrical connections, software commissioning and operator training. The result is a test lane that delivers international-standard measurement accuracy under continuous daily use, with annual recertification support.',
    cover_image: 'https://images.pexels.com/photos/5506047/pexels-photo-5506047.jpeg?auto=compress&cs=tinysrgb&w=1200',
    features: ['Brake tester', 'Suspension tester', 'Side-slip plate', 'Headlight aligner'],
  },
]

const DEFAULT_CUST_STATS = {
  'building-elevators': { clients: 12, units: 148 },
  'building-lifts': { clients: 8, units: 42 },
  'paint-booths': { clients: 14, units: 36 },
  'facility-equipment': { clients: 18, units: 310 },
  'vehicle-test-equipment': { clients: 9, units: 28 },
}

const DEFAULT_SERVICES = [
  {
    id: 'supplying-and-installing',
    short_title: 'Supplying & Installing',
    line: 'Supplying & Installing Equipments',
    title: 'Equipment Supply & Installation',
    tagline: 'Importing & commissioning world-class equipment',
    description: 'Gigar Trading imports and professionally installs a complete portfolio of industrial equipment.',
    cover_image: 'https://images.pexels.com/photos/7019609/pexels-photo-7019609.jpeg?auto=compress&cs=tinysrgb&w=1200',
    highlights: [],
  },
  {
    id: 'maintenance-service',
    short_title: 'Maintenance',
    line: 'Maintenance Service',
    title: 'Maintenance Service',
    tagline: 'Preventive maintenance + emergency call-out',
    description: MAINTENANCE_DESC,
    cover_image: MAINTENANCE_IMAGE,
    highlights: MAINTENANCE_HIGHLIGHTS,
  },
  {
    id: 'technical-consultancy',
    short_title: 'Technical Consultancy',
    line: 'Technical Consultancy',
    title: 'Technical Consultancy',
    tagline: 'Workshop layout + equipment sizing + cost analysis',
    description: CONSULTANCY_DESC,
    cover_image: CONSULTANCY_IMAGE,
    highlights: CONSULTANCY_HIGHLIGHTS,
  },
  {
    id: 'vehicle-inspection-test',
    short_title: 'Vehicle Inspection Test',
    line: 'Vehicle Inspection Test',
    title: 'Vehicle Inspection Test',
    tagline: 'Brake · Suspension · Side-slip · Headlight alignment',
    description: VEHICLE_INSPECTION_DESC,
    cover_image: VEHICLE_INSPECTION_IMAGE,
    highlights: VEHICLE_INSPECTION_HIGHLIGHTS,
  },
]

export default function Services() {
  const [services, setServices] = useState(() => {
    try {
      const cached = localStorage.getItem('gigar_cached_services')
      if (cached) {
        const parsed = JSON.parse(cached)
        if (Array.isArray(parsed) && parsed.length > 0) return parsed
      }
    } catch (_) {}
    return DEFAULT_SERVICES
  })

  const [products, setProducts] = useState(() => {
    try {
      const cached = localStorage.getItem('gigar_cached_products')
      if (cached) {
        const parsed = JSON.parse(cached)
        if (Array.isArray(parsed) && parsed.length > 0) return parsed
      }
    } catch (_) {}
    return DEFAULT_PRODUCTS
  })

  const [custStats, setCustStats] = useState(() => {
    try {
      const cached = localStorage.getItem('gigar_cached_cust_stats')
      if (cached) {
        const parsed = JSON.parse(cached)
        if (parsed && typeof parsed === 'object') return parsed
      }
    } catch (_) {}
    return DEFAULT_CUST_STATS
  })

  // Always initialize active service line to the first service tab and category
  const [activeLine, setActiveLine] = useState('supplying-and-installing')
  const [activeCat, setActiveCat]   = useState('building-elevators')
  const location = useLocation()

  // Quietly fetch freshest services, products & stats in the background
  useEffect(() => {
    publicApi.services()
      .then((s) => {
        if (s.data?.services && Array.isArray(s.data.services) && s.data.services.length > 0) {
          setServices(s.data.services)
          try { localStorage.setItem('gigar_cached_services', JSON.stringify(s.data.services)) } catch (_) {}
        }
      })
      .catch(() => {})

    publicApi.products()
      .then((p) => {
        if (p.data?.products && Array.isArray(p.data.products) && p.data.products.length > 0) {
          setProducts(p.data.products)
          try { localStorage.setItem('gigar_cached_products', JSON.stringify(p.data.products)) } catch (_) {}
        }
      })
      .catch(() => {})

    publicApi.customerStats()
      .then((cs) => {
        if (cs.data?.stats) {
          setCustStats(cs.data.stats)
          try { localStorage.setItem('gigar_cached_cust_stats', JSON.stringify(cs.data.stats)) } catch (_) {}
        }
      })
      .catch(() => {})
  }, [])

  const serviceTabs = [
    ...services.map((s) => ({
      id: s.id,
      short: s.short_title || s.line || s.title,
      full: s.line || s.title,
    })),
    { id: 'products', short: 'Products', full: 'Products' },
  ]

  // Whenever navigating to /services via navbar or changing routes:
  // always reset to the first service line and first equipment category (unless explicit #hash is given)
  useEffect(() => {
    if (location.hash) {
      const id = location.hash.replace(/^#/, '')
      if (serviceTabs.some((l) => l.id === id) || SERVICE_LINES.some((l) => l.id === id)) {
        setActiveLine(id)
        return
      }
    }
    setActiveLine('supplying-and-installing')
    setActiveCat('building-elevators')
  }, [location.pathname, location.hash, services.length])

  // Listen for reset events (e.g. clicking the Services navbar item while already on /services)
  useEffect(() => {
    const handleReset = () => {
      setActiveLine('supplying-and-installing')
      setActiveCat('building-elevators')
      window.scrollTo(0, 0)
    }
    window.addEventListener('gigar:reset-services', handleReset)
    return () => window.removeEventListener('gigar:reset-services', handleReset)
  }, [])

  const sidebarProducts = products.filter((p) =>
    p.in_sidebar !== undefined ? p.in_sidebar : (SIDEBAR_CATEGORIES.includes(p.id) && p.long_description),
  )
  const activeProduct = products.find((p) => p.id === activeCat) || sidebarProducts[0] || products[0]
  const cs = activeProduct ? (custStats[activeProduct.id] || { clients: 0, units: 0 }) : { clients: 0, units: 0 }
  const activeServiceIndex = serviceTabs.findIndex((t) => t.id === activeLine)
  const activeService = services.find((s) => s.id === activeLine)

  return (
    <>
      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-gigar-navy py-16 text-white lg:py-20">
        <div className="absolute inset-0 -z-10">
          <img src="https://images.pexels.com/photos/7019609/pexels-photo-7019609.jpeg?auto=compress&cs=tinysrgb&w=1600" alt="" className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/30 to-transparent" />
        </div>
        <div className="container-page">
          <AnimatedSection>
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-gigar-gold ring-1 ring-white/20">
              Our Services
            </span>
            <h1 className="mt-5 max-w-3xl font-display text-3xl font-extrabold leading-tight sm:text-4xl lg:text-5xl">
              Five service lines, one trusted partner
            </h1>
            <p className="mt-4 max-w-2xl text-base text-white/80 sm:text-lg">
              From equipment supply and installation to lifetime maintenance, engineering consultancy and vehicle inspection — Gigar Trading delivers end-to-end industrial solutions across Ethiopia.
            </p>
          </AnimatedSection>
        </div>
      </section>

      {/* Horizontal service-line tabs */}
      <section className="sticky top-16 z-30 border-b border-gigar-navy/10 bg-white/95 backdrop-blur lg:top-24 xl:top-28">
        <div className="container-page">
          <div className="flex gap-2 overflow-x-auto py-3 hide-scrollbar">
            {serviceTabs.map((line, i) => {
              const isActive = activeLine === line.id
              return (
                <button
                  key={line.id}
                  onClick={() => setActiveLine(line.id)}
                  className={`flex flex-shrink-0 items-center gap-3 rounded-full px-5 py-2.5 text-sm font-bold transition ${
                    isActive
                      ? 'bg-gigar-red text-white shadow-gigar-glow'
                      : 'bg-gigar-navy/5 text-gigar-navy hover:bg-gigar-navy/10'
                  }`}
                >
                  <span className={`flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-extrabold ${
                    isActive ? 'bg-white text-gigar-red' : 'bg-gigar-navy/10 text-gigar-navy'
                  }`}>
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="whitespace-nowrap">{line.short}</span>
                </button>
              )
            })}
          </div>
        </div>
      </section>

      {/* Body — depends on which service line is active */}
      {activeLine === 'supplying-and-installing' ? (
        // SUPPLYING & INSTALLING EQUIPMENTS — left vertical list of 5 product
        // categories + right content panel showing the active category.
        <section className="py-10 lg:py-16">
          <div className="container-page">
            <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
              {/* LEFT — vertical list on the page's left margin */}
              <aside className="lg:sticky lg:top-44 xl:top-48 lg:self-start">
                <div className="rounded-2xl border border-gigar-navy/10 bg-white p-3 shadow-gigar-soft">
                  <div className="px-3 py-2 text-[10px] font-bold uppercase tracking-[0.2em] text-gigar-navy/50">
                    Equipment categories
                  </div>
                  <ul className="space-y-1">
                    {sidebarProducts.map((p, i) => {
                      const stat = custStats[p.id] || { clients: 0, units: 0 }
                      const isActive = activeCat === p.id
                      return (
                        <li key={p.id}>
                          <button
                            onClick={() => setActiveCat(p.id)}
                            className={`group flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition ${
                              isActive ? 'bg-gigar-red text-white shadow-gigar-glow' : 'hover:bg-gigar-navy/5 text-gigar-navy'
                            }`}
                          >
                            <span className={`flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full text-sm font-extrabold transition ${
                              isActive ? 'bg-white text-gigar-red' : 'bg-gigar-navy/10 text-gigar-navy group-hover:bg-gigar-red group-hover:text-white'
                            }`}>
                              {String(i + 1).padStart(2, '0')}
                            </span>
                            <div className="min-w-0 flex-1">
                              <div className={`truncate text-sm font-bold ${isActive ? 'text-white' : 'text-gigar-navy'}`}>
                                {p.title}
                              </div>
                              <div className={`mt-0.5 truncate text-[11px] ${isActive ? 'text-white/80' : 'text-gigar-navy/60'}`}>
                                <span className="inline-flex items-center gap-0.5">
                                  <FiUsers className="h-3 w-3" />
                                  <strong>{stat.clients}+</strong> clients
                                </span>
                                <span className="mx-1.5 opacity-50">·</span>
                                <strong>{(stat.units || 0).toLocaleString()}</strong> installed
                              </div>
                            </div>
                          </button>
                        </li>
                      )
                    })}
                  </ul>

                  <div className="mt-3 border-t border-gigar-navy/10 p-3">
                    <a href="tel:+251115518267" className="flex items-center justify-center gap-2 rounded-xl bg-gigar-red px-3 py-2.5 text-xs font-bold text-white transition hover:bg-gigar-redDark">
                      <FiPhone className="h-3.5 w-3.5" /> Talk to our team
                    </a>
                  </div>
                </div>
              </aside>

              {/* RIGHT — active category detail panel */}
              <div>
                <AnimatePresence mode="wait">
                  {activeProduct && (
                    <motion.div
                      key={activeProduct.id}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.4 }}
                    >
                      <div className="mb-4">
                        <span className="text-xs font-bold uppercase tracking-[0.2em] text-gigar-red">
                          Equipment category
                        </span>
                        <h2 className="mt-1 font-display text-3xl font-extrabold text-gigar-navy sm:text-4xl">
                          {activeProduct.title}
                        </h2>
                        <p className="mt-1 text-sm font-semibold text-gigar-navy/60">{activeProduct.tagline}</p>
                      </div>

                      {(activeProduct.cover_image || PRODUCT_IMAGES[activeProduct.id]?.image) && (
                        <div className="relative h-72 overflow-hidden rounded-2xl shadow-gigar-glow sm:h-96">
                          <SmartImage
                            src={
                              activeProduct.cover_image
                                ? getMediaPath(activeProduct.cover_image)
                                : PRODUCT_IMAGES[activeProduct.id]?.image
                            }
                            alt={activeProduct.title}
                            fallbackSeed={activeProduct.id}
                            className="h-full w-full object-cover"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-gigar-navy/70 via-transparent to-transparent" />
                        </div>
                      )}

                      <div className="mt-6 grid grid-cols-2 gap-4">
                        <div className="rounded-2xl bg-gigar-red/10 p-5 text-gigar-red">
                          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider">
                            <FiUsers className="h-4 w-4" /> Clients
                          </div>
                          <div className="mt-2 font-display text-4xl font-extrabold sm:text-5xl">
                            {cs.clients}+
                          </div>
                          <div className="mt-1 text-xs text-gigar-navy/70">
                            organizations trust Gigar for {activeProduct.title.toLowerCase()}
                          </div>
                        </div>
                        <div className="rounded-2xl bg-gigar-gold/15 p-5 text-gigar-navy">
                          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider">
                            <FiCheckCircle className="h-4 w-4" /> Quantity Installed
                          </div>
                          <div className="mt-2 font-display text-4xl font-extrabold sm:text-5xl">
                            {(cs.units || 0).toLocaleString()}+
                          </div>
                          <div className="mt-1 text-xs text-gigar-navy/70">
                            units installed across all projects
                          </div>
                        </div>
                      </div>

                      {activeProduct.long_description && (
                        <div className="mt-8 rounded-2xl border border-gigar-navy/10 bg-white p-6 shadow-gigar-soft sm:p-8">
                          <h3 className="font-display text-lg font-bold text-gigar-navy">
                            About {activeProduct.title}
                          </h3>
                          <p className="mt-3 text-base leading-relaxed text-gigar-navy/80">
                            {activeProduct.long_description}
                          </p>
                          {activeProduct.features && activeProduct.features.length > 0 && (
                            <div className="mt-6 grid gap-3 sm:grid-cols-2">
                              {activeProduct.features.map((f) => (
                                <div key={f} className="flex items-start gap-2.5 rounded-xl border border-gigar-navy/10 bg-gigar-mist p-3">
                                  <FiCheckCircle className="mt-0.5 h-5 w-5 flex-shrink-0 text-gigar-red" />
                                  <span className="text-sm font-medium text-gigar-navy/85">{f}</span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}

                      <div className="mt-8 flex flex-wrap gap-3">
                        <Link to="/contact" className="btn-primary">
                          Get a quote <FiArrowRight />
                        </Link>
                        <Link to="/customers" className="btn-outline">
                          See {activeProduct.title.toLowerCase()} customers <FiChevronRight />
                        </Link>
                        <a href="tel:+251115518267" className="btn-outline">
                          <FiPhone /> +251 115 51 82 67
                        </a>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </section>
      ) : activeLine === 'products' ? (
        // PRODUCTS tab — full product catalog grid + TechnicalSpecs card.
        <section className="py-12 lg:py-16">
          <div className="container-page">
            <motion.div key="products-tab" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
              <div className="mb-6 flex items-center gap-4">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gigar-red text-xl font-extrabold text-white shadow-gigar-glow">05</span>
                <div>
                  <span className="text-xs font-bold uppercase tracking-[0.2em] text-gigar-red">Service line</span>
                  <h2 className="font-display text-3xl font-extrabold text-gigar-navy sm:text-4xl">Products</h2>
                </div>
              </div>
              <p className="mb-6 max-w-3xl text-base leading-relaxed text-gigar-navy/80">
                Building elevators, lifts, paint booths, vehicle test equipment, facility equipment and more — supplied, installed and serviced by certified Gigar technicians across Ethiopia.
              </p>
              <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
                  {products.map((p, i) => {
                    const imgMeta = PRODUCT_IMAGES[p.id] || { image: 'https://images.pexels.com/photos/5506047/pexels-photo-5506047.jpeg?auto=compress&cs=tinysrgb&w=800' }
                    const fallbackImg = imgMeta.image || imgMeta
                    const img = p.cover_image ? getMediaPath(p.cover_image) : fallbackImg
                    return (
                      <motion.div key={p.id || p.title} initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.15 }} transition={{ duration: 0.5, delay: i * 0.06 }} whileHover={{ y: -8 }} className="group flex flex-col overflow-hidden rounded-2xl border border-gigar-navy/10 bg-white shadow-gigar-soft transition-all hover:border-gigar-red/30 hover:shadow-gigar-glow">
                        <div className="relative h-56 overflow-hidden">
                          <SmartImage src={img} alt={p.title} fallbackSeed={p.id} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
                          <div className="absolute inset-0 bg-gradient-to-t from-gigar-navy/85 via-gigar-navy/30 to-transparent" />
                          <span className="absolute right-4 top-4 rounded-full bg-gigar-red/90 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur">{p.id.split('-')[0]}</span>
                          <div className="absolute inset-x-0 bottom-0 p-5">
                            <h3 className="font-display text-xl font-bold text-white drop-shadow-md">{p.title}</h3>
                            <p className="mt-1 text-sm font-semibold text-gigar-gold drop-shadow">{p.tagline}</p>
                          </div>
                        </div>
                        <div className="flex flex-1 flex-col p-6">
                          <p className="flex-1 text-sm leading-relaxed text-gigar-navy/75">{p.description}</p>
                          {p.features && p.features.length > 0 && (
                            <div className="mt-4 grid grid-cols-2 gap-2">
                              {p.features.map((f) => (
                                <div key={f} className="flex items-start gap-1.5 rounded-lg bg-gigar-mist px-2.5 py-1.5 text-xs font-medium text-gigar-navy/80">
                                  <FiCheckCircle className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-gigar-red" /> {f}
                                </div>
                              ))}
                            </div>
                          )}
                          <div className="mt-6 flex items-center justify-between border-t border-gigar-navy/10 pt-4">
                            <Link to="/contact" className="inline-flex items-center gap-1.5 text-sm font-semibold text-gigar-red transition-all hover:gap-2.5">Request a quote <FiArrowRight className="h-4 w-4" /></Link>
                          </div>
                        </div>
                      </motion.div>
                    )
                  })}
                </div>
              <div className="mt-16"><TechnicalSpecs /></div>
            </motion.div>
          </div>
        </section>
      ) : (
        // MAINTENANCE / TECHNICAL CONSULTANCY / VEHICLE INSPECTION TEST
        <section className="py-12 lg:py-16">
          <div className="container-page">
            <motion.div
              key={activeLine}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="mx-auto max-w-4xl"
            >
              <div className="mb-6 flex items-center gap-4">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gigar-red text-xl font-extrabold text-white shadow-gigar-glow">
                  {String((activeServiceIndex >= 0 ? activeServiceIndex : 1) + 1).padStart(2, '0')}
                </span>
                <div>
                  <span className="text-xs font-bold uppercase tracking-[0.2em] text-gigar-red">
                    Service line
                  </span>
                  <h2 className="font-display text-3xl font-extrabold text-gigar-navy sm:text-4xl">
                    {activeService?.title || activeService?.line || (activeLine === 'maintenance-service' ? 'Maintenance Service' : activeLine === 'technical-consultancy' ? 'Technical Consultancy' : 'Vehicle Inspection Test')}
                  </h2>
                </div>
              </div>

              {/* Cover image — loaded from services table in DB with static fallback */}
              {(() => {
                const fallbackImg =
                  activeLine === 'maintenance-service' ? MAINTENANCE_IMAGE :
                  activeLine === 'technical-consultancy' ? CONSULTANCY_IMAGE :
                  VEHICLE_INSPECTION_IMAGE
                const coverSrc = activeService?.cover_image
                  ? getMediaPath(activeService.cover_image)
                  : fallbackImg
                const subtitle =
                  activeService?.tagline ||
                  (activeLine === 'maintenance-service'
                    ? 'Preventive maintenance + emergency call-out'
                    : activeLine === 'technical-consultancy'
                    ? 'Workshop layout + equipment sizing + cost analysis'
                    : 'Brake · Suspension · Side-slip · Headlight alignment')
                const bannerTitle =
                  activeService?.line || activeService?.title || 'Gigar Service Line'

                return coverSrc ? (
                  <div className="relative mb-6 h-56 overflow-hidden rounded-2xl shadow-gigar-soft sm:h-72">
                    <SmartImage src={coverSrc} alt={bannerTitle} fallbackSeed={activeLine} className="h-full w-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-gigar-navy/80 via-transparent to-transparent" />
                    <div className="absolute bottom-4 left-5">
                      <div className="font-display text-xl font-bold text-white drop-shadow">{bannerTitle}</div>
                      <div className="text-xs font-semibold text-gigar-gold drop-shadow">{subtitle}</div>
                    </div>
                  </div>
                ) : null
              })()}

              <p className="text-base leading-relaxed text-gigar-navy/80">
                {activeService?.description || (activeLine === 'maintenance-service' ? MAINTENANCE_DESC : activeLine === 'technical-consultancy' ? CONSULTANCY_DESC : VEHICLE_INSPECTION_DESC)}
              </p>

              <div className="mt-8 grid gap-3 sm:grid-cols-2">
                {(activeService?.highlights?.length
                  ? activeService.highlights
                  : (activeLine === 'maintenance-service'
                    ? MAINTENANCE_HIGHLIGHTS
                    : activeLine === 'technical-consultancy'
                    ? CONSULTANCY_HIGHLIGHTS
                    : VEHICLE_INSPECTION_HIGHLIGHTS)
                ).map((h) => (
                  <div key={h} className="flex items-start gap-2.5 rounded-xl border border-gigar-navy/10 bg-gigar-mist p-4">
                    <FiCheckCircle className="mt-0.5 h-5 w-5 flex-shrink-0 text-gigar-red" />
                    <span className="text-sm font-medium text-gigar-navy/85">{h}</span>
                  </div>
                ))}
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link to="/contact" className="btn-primary">
                  Get a quote <FiArrowRight />
                </Link>
                <a href="tel:+251115518267" className="btn-outline">
                  <FiPhone /> +251 115 51 82 67
                </a>
              </div>
            </motion.div>
          </div>
        </section>
      )}

      {/* Bottom CTA */}
      <section className="bg-gigar-mist py-16">
        <div className="container-page">
          <AnimatedSection className="rounded-3xl bg-gradient-to-r from-gigar-navy to-gigar-red p-8 text-center text-white sm:p-12">
            <h2 className="font-display text-2xl font-extrabold sm:text-3xl">
              Ready to start your next project?
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-white/85">
              Our team handles everything from initial consultation to lifetime maintenance — get in touch today.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-4">
              <a href="/contact" className="btn-primary !bg-white !text-gigar-red hover:!bg-gigar-gold hover:!text-gigar-navy">
                Contact us <FiArrowRight />
              </a>
              <a href="tel:+251115518267" className="btn-ghost">
                <FiPhone /> +251 115 51 82 67
              </a>
            </div>
          </AnimatedSection>
        </div>
      </section>
    </>
  )
}
