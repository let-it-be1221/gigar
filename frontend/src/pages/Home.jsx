import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  FiArrowRight, FiCheckCircle, FiAward, FiTruck,
  FiShield, FiHeadphones, FiZap,
  FiGlobe, FiUsers, FiTrendingUp,
} from 'react-icons/fi'
import HeroCarousel from '../components/HeroCarousel'
import BlogCard from '../components/BlogCard'
import FeaturedCustomers from '../components/FeaturedCustomers'
import SpecsCard from '../components/SpecsCard'
import AnimatedSection from '../components/AnimatedSection'
import Loader from '../components/Loader'
import SmartImage from '../components/SmartImage'
import { publicApi } from '../api/client'
import { getMediaPath } from '../utils/format'

// ----- About content (also lives on /about — mirrored on home so visitors
//       see the company story without leaving the home page) -----

const ABOUT_STORY = [
  'Gigar Trading was founded in 1995 E.C. in Addis Ababa with a simple mission: bring high-quality, reliable industrial equipment to Ethiopian businesses. What started as a small spare-parts shop on Ledeta Street has grown into one of the country\'s most respected suppliers of garage equipment, lifts, escalators, paint booths and heavy machinery.',
  'Our team has installed equipment for hundreds of workshops, vehicle inspection centers, commercial buildings and industrial facilities across the country. Every project — large or small — is backed by the same commitment to quality, professionalism and after-sales support that has defined us since day one.',
  'Today, we are the authorized distributor for world-renowned brands including BendPak, Fujitsu, OMIA, VTEQ and Electrolux. Our technical center in Addis Ababa houses our engineering team, training facilities and after-sales workshop — keeping our customers productive for decades to come.',
]

const VISION_MISSION = [
  { icon: FiGlobe, title: 'Our Vision', text: "To be Ethiopia's most trusted industrial equipment partner — setting the national benchmark for quality, safety and after-sales service." },
  { icon: FiTrendingUp, title: 'Our Mission', text: 'To import, supply and install world-class equipment with full local support — empowering workshops, facilities and businesses to operate at their best.' },
  { icon: FiUsers, title: 'Our People', text: "A multidisciplinary team of certified engineers, technicians and customer-care specialists committed to your project's success." },
]

const TIMELINE = [
  { year: '1995', title: 'Founded in Addis Ababa', text: 'Gigar Trading opens its doors, supplying spare parts and basic workshop equipment.' },
  { year: '1996', title: 'Brand Partnerships', text: 'Becomes authorized distributor for leading international brands.' },
  { year: '2008', title: 'Technical Center Opens', text: 'Launched our dedicated Technical Center on Ledeta Street for installations and service.' },
  { year: '2018', title: 'Elevator Division', text: 'Expanded into building elevators, escalators and stair lifts.' },
  { year: '2024', title: 'GPS & Heavy Equipment', text: 'Launched GPS speed-limit device certification and heavy-equipment distribution.' },
]


const WHY_US = [
  { icon: FiAward, title: '20+ Years of Trust', text: 'Serving Ethiopian industry since 1995 E.C. with consistent, certified quality.' },
  { icon: FiShield, title: 'Authorized Distributor', text: 'Official partner of BendPak, Fujitsu, OMIA, VTEQ and Electrolux.' },
  { icon: FiTruck, title: 'Full Installation', text: 'From site survey to commissioning — our team handles the entire project.' },
  { icon: FiHeadphones, title: '24/7 After-Sales', text: 'Maintenance contracts and emergency call-out support across the country.' },
]

const PROCESS_STEPS = [
  { step: '01', title: 'Consultation', text: 'Tell us about your workshop or facility — our engineers will recommend the right equipment.' },
  { step: '02', title: 'Site Survey', text: 'We visit your location, take measurements and prepare a detailed proposal.' },
  { step: '03', title: 'Supply & Install', text: 'Equipment is imported, delivered and professionally installed by certified technicians.' },
  { step: '04', title: 'After-Sales', text: 'Training, warranty support and annual maintenance keep your equipment running for decades.' },
]

// Sample brand logos — authorized OEM brand partners.
const BRAND_LOGOS = [
  { name: 'BendPak', image: '/images/brands/bendpack.png', category: 'Vehicle Lifts' },
  { name: 'Fujitsu', image: '/images/brands/fujitsu.png', category: 'VRF & AC' },
  { name: 'VTEQ', image: '/images/brands/vteq.png', category: 'Test Lines' },
  { name: 'LGS', image: '/images/brands/lgs.png', category: 'Elevators' },
  { name: 'Hazet', image: '/images/brands/hazet.png', category: 'Special Tools' },
  { name: 'Hitachi', image: '/images/brands/hitache.png', category: 'Machinery' },
  { name: 'Virtus', image: '/images/brands/virtus.png', category: 'Automotive' },
  { name: 'Aote', image: '/images/brands/aote.png', category: 'Hoists & Lifts' },
  { name: 'Weite', image: '/images/brands/weite.png', category: 'Safety Systems' },
]

// Sample service line cover images — admin can swap by editing this map.
const SERVICE_IMAGES = {
  'supplying-and-installing': 'https://images.pexels.com/photos/7019609/pexels-photo-7019609.jpeg?auto=compress&cs=tinysrgb&w=800',
  'maintenance-service': 'https://images.pexels.com/photos/3855223/pexels-photo-3855223.jpeg?auto=compress&cs=tinysrgb&w=800',
  'technical-consultancy': 'https://images.pexels.com/photos/6615086/pexels-photo-6615086.jpeg?auto=compress&cs=tinysrgb&w=800',
  'vehicle-inspection': 'https://images.unsplash.com/photo-1613214149922-f1809c99b414?w=800&q=80&auto=format&fit=crop',
}

// Sample product images — these match the products in the API catalog.
// Each entry: { image }. The `image` is the displayed photo. Admin can swap
// each by editing this map or by updating PublicController::products() on
// the backend. (No emoji icons per user request — text + image only.)
const PRODUCT_IMAGES = {
  'building-elevators': { image: 'https://images.pexels.com/photos/34662315/pexels-photo-34662315.jpeg?auto=compress&cs=tinysrgb&w=800' },
  'building-lifts': { image: 'https://images.pexels.com/photos/13005094/pexels-photo-13005094.jpeg?auto=compress&cs=tinysrgb&w=800' },
  'escalators': { image: 'https://images.pexels.com/photos/29027880/pexels-photo-29027880.jpeg?auto=compress&cs=tinysrgb&w=800' },
  'paint-booths': { image: 'https://images.pexels.com/photos/6870314/pexels-photo-6870314.jpeg?auto=compress&cs=tinysrgb&w=800' },
  'vehicle-test-equipment': { image: 'https://images.pexels.com/photos/5506047/pexels-photo-5506047.jpeg?auto=compress&cs=tinysrgb&w=800' },
  'facility-equipment': { image: 'https://images.pexels.com/photos/6471913/pexels-photo-6471913.jpeg?auto=compress&cs=tinysrgb&w=800' },
  'car-lifts': { image: 'https://images.pexels.com/photos/7019609/pexels-photo-7019609.jpeg?auto=compress&cs=tinysrgb&w=800' },
  'gps-speed-limit': { image: 'https://images.pexels.com/photos/6044782/pexels-photo-6044782.jpeg?auto=compress&cs=tinysrgb&w=800' },
  'heavy-equipment': { image: 'https://images.pexels.com/photos/30751525/pexels-photo-30751525.jpeg?auto=compress&cs=tinysrgb&w=800' },
  'fuel-dispensers': { image: 'https://images.pexels.com/photos/34636185/pexels-photo-34636185.jpeg?auto=compress&cs=tinysrgb&w=800' },
  'power-products': { image: 'https://images.pexels.com/photos/35596450/pexels-photo-35596450.jpeg?auto=compress&cs=tinysrgb&w=800' },
  'tools': { image: 'https://images.pexels.com/photos/3855223/pexels-photo-3855223.jpeg?auto=compress&cs=tinysrgb&w=800' },
}

export default function Home() {
  const [services, setServices] = useState([])
  const [products, setProducts] = useState([])
  const [featured, setFeatured] = useState([])
  const [custStats, setCustStats] = useState({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Single combined call to /public/home — replaces the 4 parallel calls
    // we used to make (services, products, featuredPosts, customerStats).
    // Backend caches the response for 5 minutes.
    publicApi.home()
      .then(({ data }) => {
        setServices(data.services || [])
        setProducts(data.products || [])
        setFeatured(data.featured_posts || [])
        setCustStats(data.customer_stats || {})
      })
      .catch(() => {
        setServices([])
        setProducts([])
        setFeatured([])
        setCustStats({})
      })
      .finally(() => setLoading(false))
  }, [])

  return (
    <>
      {/* HERO CAROUSEL */}
      <HeroCarousel />

      {/* BRANDS SECTION — Authorized Global Partners & OEM Brands */}
      <section className="relative border-y border-gigar-navy/10 bg-gradient-to-b from-gigar-mist/70 via-white to-gigar-mist/50 py-12 lg:py-16">
        <div className="container-page">
          <div className="mx-auto mb-10 max-w-3xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-gigar-red/10 px-3.5 py-1 text-xs font-black uppercase tracking-wider text-gigar-red">
              <span className="h-1.5 w-1.5 rounded-full bg-gigar-red animate-pulse" />
              Direct OEM Partnerships
            </span>
            <h2 className="mt-3 font-display text-2xl font-black uppercase tracking-tight text-gigar-navy sm:text-3xl lg:text-4xl">
              Global Partners &amp; OEM Brands
            </h2>
            <div className="mx-auto mt-2 h-1 w-16 rounded-full bg-gradient-to-r from-gigar-red to-gigar-gold" />
            <p className="mx-auto mt-3 max-w-2xl text-sm font-semibold leading-relaxed text-gigar-navy/80 sm:text-base">
              Direct authorized distributor and certified technical service provider for world-class automotive, vertical transportation, and industrial machinery brands.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-9 sm:gap-4">
            {BRAND_LOGOS.map((b, i) => (
              <motion.div
                key={b.name}
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.04, duration: 0.35 }}
                whileHover={{ y: -6, scale: 1.05 }}
                className="group relative flex flex-col items-center justify-between overflow-hidden rounded-2xl border border-gigar-navy/10 bg-white p-3.5 shadow-sm transition-all duration-300 hover:border-gigar-red/40 hover:bg-gradient-to-b hover:from-white hover:to-red-50/20 hover:shadow-xl hover:shadow-gigar-red/10 hover:ring-2 hover:ring-gigar-red/30"
              >
                {/* Fancy light-sweep shimmer effect on hover */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-y-full -left-full w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/70 to-transparent opacity-0 transition-all duration-700 ease-out group-hover:left-[200%] group-hover:opacity-100"
                />

                {/* Logo container with clear display and fancy hover scale */}
                <div className="flex h-16 w-full items-center justify-center p-1 sm:h-20">
                  <SmartImage
                    src={b.image}
                    alt={`${b.name} logo`}
                    fallbackSeed={b.name.toLowerCase()}
                    className="max-h-full max-w-[105px] object-contain opacity-95 transition-all duration-300 ease-out group-hover:scale-115 group-hover:opacity-100 group-hover:drop-shadow-md"
                  />
                </div>

                {/* Brand label and category */}
                <div className="mt-2 text-center">
                  <span className="block text-xs font-black uppercase tracking-wider text-gigar-navy transition-colors duration-200 group-hover:text-gigar-red">
                    {b.name}
                  </span>
                  {b.category && (
                    <span className="mt-0.5 block text-[10px] font-semibold text-gigar-navy/50 transition-colors duration-200 group-hover:text-gigar-navy/80">
                      {b.category}
                    </span>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* SERVICE LINES — the 3 core services */}
      <section id="services" className="relative py-20 lg:py-28">
        <div className="container-page">
          <AnimatedSection className="mx-auto mb-14 max-w-3xl text-center">
            <span className="section-eyebrow">
              <FiZap className="h-3.5 w-3.5" /> Our Services
            </span>
            <h2 className="mt-4 font-display text-3xl font-extrabold text-gigar-navy sm:text-4xl">
              Three ways we power your operation
            </h2>
            <p className="mt-4 text-base leading-relaxed text-gigar-navy/70">
              From equipment supply and installation to lifetime maintenance and engineering consultancy — Gigar Trading is your full-service industrial partner.
            </p>
          </AnimatedSection>

          {loading ? (
            <div className="grid gap-6 md:grid-cols-3">
              {[0, 1, 2].map((i) => <div key={i} className="h-96 rounded-2xl shimmer" />)}
            </div>
          ) : services.length === 0 ? null : (
            <div className="grid gap-6 md:grid-cols-3">
              {services.map((s, i) => {
                const img = s.cover_image
                  ? getMediaPath(s.cover_image)
                  : (SERVICE_IMAGES[s.id] || 'https://images.pexels.com/photos/5506047/pexels-photo-5506047.jpeg?auto=compress&cs=tinysrgb&w=800')
                return (
                  <motion.div
                    key={s.id || s.title}
                    initial={{ opacity: 0, y: 28 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.5, delay: i * 0.1 }}
                    whileHover={{ y: -8 }}
                    className="group relative flex flex-col overflow-hidden rounded-2xl border border-gigar-navy/10 bg-white shadow-gigar-soft transition-all hover:border-gigar-red/30 hover:shadow-gigar-glow"
                  >
                    {/* Cover image */}
                    <div className="relative h-44 overflow-hidden">
                      <SmartImage
                        src={img}
                        alt={s.title}
                        fallbackSeed={s.id}
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-gigar-navy/90 via-gigar-navy/40 to-transparent" />
                      {/* Service-line index badge (no emoji) */}
                      <div className="absolute left-4 top-4 flex h-12 w-12 items-center justify-center rounded-full bg-white/95 font-display text-base font-extrabold text-gigar-red shadow-gigar-soft backdrop-blur transition-transform duration-300 group-hover:scale-110">
                        {String(i + 1).padStart(2, '0')}
                      </div>
                      {/* Service line label */}
                      <div className="absolute inset-x-0 bottom-0 p-4">
                        <span className="inline-flex items-center gap-1 rounded-full bg-gigar-red px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
                          {s.line || s.title}
                        </span>
                        <h3 className="mt-2 font-display text-xl font-bold text-white drop-shadow-md">{s.title}</h3>
                        <p className="mt-0.5 text-xs font-semibold text-gigar-gold drop-shadow">{s.tagline}</p>
                      </div>
                    </div>
                    {/* Body */}
                    <div className="flex flex-1 flex-col p-6">
                      <p className="text-sm leading-relaxed text-gigar-navy/75">{s.description}</p>
                      {s.highlights && s.highlights.length > 0 && (
                        <ul className="mt-4 space-y-2">
                          {s.highlights.map((h) => (
                            <li key={h} className="flex items-start gap-2 text-sm text-gigar-navy/80">
                              <FiCheckCircle className="mt-0.5 h-4 w-4 flex-shrink-0 text-gigar-red" /> {h}
                            </li>
                          ))}
                        </ul>
                      )}
                      <Link to={`/services#${s.id || ''}`} className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-gigar-red hover:gap-2.5 transition-all">
                        Learn more <FiArrowRight className="h-4 w-4" />
                      </Link>
                    </div>
                  </motion.div>
                )
              })}
            </div>
          )}

          <AnimatedSection className="mt-12 text-center">
            <Link to="/services" className="btn-primary">
              See all services <FiArrowRight />
            </Link>
          </AnimatedSection>
        </div>
      </section>

      {/* FEATURED PRODUCTS — image cards with hover zoom + overlay */}
      <section className="bg-gigar-mist py-20 lg:py-28">
        <div className="container-page">
          <AnimatedSection className="mx-auto mb-14 max-w-3xl text-center">
            <span className="section-eyebrow">Our Products</span>
            <h2 className="mt-4 font-display text-3xl font-extrabold text-gigar-navy sm:text-4xl">
              Equipment we supply, install & maintain
            </h2>
            <p className="mt-4 text-gigar-navy/70">
              Building elevators, lifts, paint booths, vehicle test equipment, facility equipment and more — backed by authorized distributor partnerships.
            </p>
          </AnimatedSection>

          {loading ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {[0, 1, 2, 3].map((i) => <div key={i} className="h-80 rounded-2xl shimmer" />)}
            </div>
          ) : products.length === 0 ? null : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {products.slice(0, 8).map((p, i) => {
                const imgMeta = PRODUCT_IMAGES[p.id] || { image: 'https://images.pexels.com/photos/5506047/pexels-photo-5506047.jpeg?auto=compress&cs=tinysrgb&w=800' }
                const img = p.cover_image ? getMediaPath(p.cover_image) : imgMeta.image
                const cs = custStats[p.id] || { clients: 0, units: 0 }
                return (
                  <motion.div
                    key={p.id || p.title}
                    initial={{ opacity: 0, y: 28 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.5, delay: i * 0.07 }}
                    whileHover={{ y: -8 }}
                    className="group relative flex flex-col overflow-hidden rounded-2xl border border-gigar-navy/10 bg-white shadow-gigar-soft transition-all hover:border-gigar-red/30 hover:shadow-gigar-glow"
                  >
                    {/* Image with hover zoom + overlay */}
                    <div className="relative aspect-[4/3] overflow-hidden">
                      <SmartImage
                        src={img}
                        alt={p.title}
                        fallbackSeed={p.id}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                      {/* Dark gradient overlay for text legibility */}
                      <div className="absolute inset-0 bg-gradient-to-t from-gigar-navy/80 via-gigar-navy/20 to-transparent opacity-70 transition-opacity duration-300 group-hover:opacity-90" />
                      {/* Client count + units installed badges (top-right) */}
                      <div className="absolute right-3 top-3 flex flex-col gap-1">
                        <span className="rounded-full bg-gigar-red px-2 py-0.5 text-[10px] font-bold text-white shadow">
                          {cs.clients}+ clients
                        </span>
                        <span className="rounded-full bg-gigar-gold px-2 py-0.5 text-[10px] font-bold text-gigar-navy shadow">
                          {(cs.units || 0).toLocaleString()} installed
                        </span>
                      </div>
                      {/* Title overlay on image (appears on hover) */}
                      <div className="absolute inset-x-0 bottom-0 p-4">
                        <h3 className="font-display text-base font-bold text-white drop-shadow-md line-clamp-2">{p.title}</h3>
                        <p className="mt-0.5 text-[11px] font-semibold uppercase tracking-wider text-gigar-gold drop-shadow">{p.tagline}</p>
                      </div>
                    </div>
                    {/* Description */}
                    <div className="flex flex-1 flex-col p-4">
                      <p className="text-xs leading-relaxed text-gigar-navy/70 line-clamp-3">{p.description}</p>
                      {p.features && p.features.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {p.features.slice(0, 2).map((f) => (
                            <span key={f} className="rounded-md bg-gigar-red/8 px-2 py-0.5 text-[10px] font-semibold text-gigar-red">
                              {f}
                            </span>
                          ))}
                        </div>
                      )}
                      <Link to="/services#products" className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-gigar-red transition-all hover:gap-2">
                        View details <FiArrowRight className="h-3 w-3" />
                      </Link>
                    </div>
                  </motion.div>
                )
              })}
            </div>
          )}

          <AnimatedSection className="mt-12 text-center">
            <Link to="/services#products" className="btn-primary">
              View all products <FiArrowRight />
            </Link>
          </AnimatedSection>
        </div>
      </section>

      {/* ----- ABOUT: Our Story (mirrored from /about) ----- */}
      <section id="about" className="py-20 lg:py-28">
        <div className="container-page grid items-center gap-12 lg:grid-cols-2">
          <AnimatedSection>
            <span className="section-eyebrow">About Us</span>
            <h2 className="mt-4 font-display text-3xl font-extrabold text-gigar-navy sm:text-4xl">
              From a small spare-parts shop to a national technical center
            </h2>
            <div className="mt-6 space-y-4 text-base leading-relaxed text-gigar-navy/80">
              {ABOUT_STORY.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
            <Link to="/about" className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-gigar-red hover:gap-2.5 transition-all">
              Read the full story <FiArrowRight className="h-4 w-4" />
            </Link>
          </AnimatedSection>

          <AnimatedSection delay={0.2}>
            <div className="grid grid-cols-2 gap-4">
              <SmartImage
                src="https://images.pexels.com/photos/34662315/pexels-photo-34662315.jpeg?auto=compress&cs=tinysrgb&w=800"
                alt="Modern building passenger elevator"
                fallbackSeed="about-building"
                className="col-span-2 h-64 w-full rounded-2xl object-cover shadow-gigar-soft transition-transform duration-500 hover:scale-[1.02]"
              />
              <SmartImage
                src="https://images.pexels.com/photos/7019609/pexels-photo-7019609.jpeg?auto=compress&cs=tinysrgb&w=600"
                alt="BendPak car lifts & garage equipment"
                fallbackSeed="about-equipment"
                className="h-40 w-full rounded-xl object-cover shadow-gigar-soft transition-transform duration-500 hover:scale-[1.02]"
              />
              <SmartImage
                src="https://images.pexels.com/photos/34636185/pexels-photo-34636185.jpeg?auto=compress&cs=tinysrgb&w=600"
                alt="Fuel dispensers & lubrication systems"
                fallbackSeed="about-test"
                className="h-40 w-full rounded-xl object-cover shadow-gigar-soft transition-transform duration-500 hover:scale-[1.02]"
              />
            </div>
          </AnimatedSection>
        </div>
      </section>

      {/* ----- ABOUT: Vision / Mission / People ----- */}
      <section className="bg-gigar-mist py-20 lg:py-28">
        <div className="container-page">
          <AnimatedSection className="mx-auto mb-12 max-w-3xl text-center">
            <span className="section-eyebrow">Vision · Mission · People</span>
            <h2 className="mt-4 font-display text-3xl font-extrabold text-gigar-navy sm:text-4xl">
              Why Ethiopian businesses trust Gigar Trading
            </h2>
          </AnimatedSection>
          <div className="grid gap-8 lg:grid-cols-3">
            {VISION_MISSION.map((card, i) => (
              <motion.div
                key={card.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                whileHover={{ y: -6 }}
                className="card-soft p-8"
              >
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gigar-red/10 text-gigar-red">
                  <card.icon className="h-7 w-7" />
                </div>
                <h3 className="mt-5 font-display text-xl font-bold text-gigar-navy">{card.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-gigar-navy/70">{card.text}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ----- ABOUT: Timeline (light section — breaks up the dark Why-Choose-Us block) ----- */}
      <section className="py-20 lg:py-28">
        <div className="container-page">
          <AnimatedSection className="mx-auto mb-16 max-w-3xl text-center">
            <span className="section-eyebrow">
              <FiAward className="h-3.5 w-3.5" /> Our Journey
            </span>
            <h2 className="mt-4 font-display text-3xl font-extrabold text-gigar-navy sm:text-4xl">
              Four decades of growth
            </h2>
            <p className="mt-3 text-gigar-navy/70">
              From a small spare-parts shop on Ledeta Street in 1995 to one of Ethiopia's most trusted industrial equipment suppliers.
            </p>
          </AnimatedSection>
          <div className="relative mx-auto max-w-4xl">
            <div className="absolute left-4 top-0 h-full w-px bg-gigar-navy/15 sm:left-1/2 sm:-translate-x-1/2" />
            {TIMELINE.map((t, i) => (
              <motion.div
                key={t.year}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 0.5, delay: i * 0.05 }}
                className={`relative mb-10 flex gap-6 sm:w-1/2 ${i % 2 === 0 ? 'sm:pr-12 sm:text-right' : 'sm:ml-auto sm:pl-12'
                  }`}
              >
                <div className={`absolute top-2 h-3 w-3 rounded-full bg-gigar-red ring-4 ring-white ${i % 2 === 0 ? 'right-0 sm:-right-1.5' : 'left-0 sm:-left-1.5'
                  }`} />
                <div className="card-soft p-5 text-left">
                  <div className="font-display text-xl font-extrabold text-gigar-gold">{t.year}</div>
                  <h3 className="mt-1 font-display text-lg font-bold text-gigar-navy">{t.title}</h3>
                  <p className="mt-2 text-sm text-gigar-navy/70">{t.text}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* SPECS CARD — Building Elevators technical briefing */}
      <SpecsCard />

      {/* WHY CHOOSE US — deep warm navy background for premium contrast */}
      <section className="relative overflow-hidden bg-gigar-navyDark py-20 text-white lg:py-28">
        <div className="pointer-events-none absolute right-0 top-0 h-96 w-96 rounded-full bg-gigar-redHover/10 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 left-0 h-96 w-96 rounded-full bg-gigar-gold/15 blur-3xl" />

        <div className="container-page relative">
          <AnimatedSection className="mx-auto mb-16 max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-gigar-gold ring-1 ring-white/20">
              Why Gigar
            </span>
            <h2 className="mt-4 font-display text-3xl font-extrabold sm:text-4xl">
              The trusted industrial partner for Ethiopian businesses
            </h2>
            <p className="mt-4 text-white/80">
              For nearly four decades, organizations across Ethiopia have relied on Gigar Trading
              for premium equipment, expert installation and unwavering after-sales support.
            </p>
          </AnimatedSection>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {WHY_US.map((item, i) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                whileHover={{ y: -6 }}
                className="group rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm transition-all hover:border-gigar-gold/40 hover:bg-white/10"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10 text-gigar-gold transition-all group-hover:bg-gigar-gold group-hover:text-gigar-navyDark">
                  <item.icon className="h-6 w-6" />
                </div>
                <h3 className="mt-5 font-display text-lg font-bold text-white">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/75">{item.text}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* PROCESS / HOW WE WORK */}
      <section className="py-20 lg:py-28">
        <div className="container-page">
          <AnimatedSection className="mx-auto mb-16 max-w-3xl text-center">
            <span className="section-eyebrow">How we work</span>
            <h2 className="mt-4 font-display text-3xl font-extrabold text-gigar-navy sm:text-4xl">
              A clear path from enquiry to operational equipment
            </h2>
            <p className="mt-4 text-gigar-navy/70">
              Our four-step process keeps every project transparent, predictable and on schedule —
              so your equipment is installed right the first time.
            </p>
          </AnimatedSection>

          <div className="relative">
            {/* Progress line */}
            <div className="absolute left-0 top-12 hidden h-0.5 w-full bg-gigar-navy/10 lg:block">
              <motion.div
                className="h-full bg-gradient-to-r from-gigar-red to-gigar-gold"
                initial={{ width: 0 }}
                whileInView={{ width: '100%' }}
                viewport={{ once: true }}
                transition={{ duration: 1.2 }}
              />
            </div>

            <div className="grid gap-8 lg:grid-cols-4">
              {PROCESS_STEPS.map((s, i) => (
                <motion.div
                  key={s.step}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: i * 0.15 }}
                  className="relative"
                >
                  <div className="relative z-10 mx-auto flex h-24 w-24 items-center justify-center rounded-full border-4 border-white bg-gigar-red font-display text-2xl font-extrabold text-white shadow-gigar-glow">
                    {s.step}
                  </div>
                  <h3 className="mt-5 text-center font-display text-lg font-bold text-gigar-navy">{s.title}</h3>
                  <p className="mt-2 text-center text-sm leading-relaxed text-gigar-navy/70">{s.text}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FEATURED BLOG */}
      <section className="bg-gigar-mist py-20 lg:py-28">
        <div className="container-page">
          <AnimatedSection className="mb-12 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <span className="section-eyebrow">Latest from the blog</span>
              <h2 className="mt-4 font-display text-3xl font-extrabold text-gigar-navy sm:text-4xl">
                News, projects & technical insights
              </h2>
              <p className="mt-4 text-gigar-navy/70">
                Read the latest product launches, installation walkthroughs and technical guides
                from our team in Addis Ababa.
              </p>
            </div>
            <Link to="/blog" className="btn-outline whitespace-nowrap">
              All posts <FiArrowRight />
            </Link>
          </AnimatedSection>

          {loading ? (
            <div className="grid gap-6 lg:grid-cols-2">
              {[0, 1].map((i) => (
                <div key={i} className="h-72 rounded-2xl shimmer" />
              ))}
            </div>
          ) : featured.length > 0 ? (
            <div className="grid gap-6 lg:grid-cols-2">
              {featured.slice(0, 2).map((p, i) => (
                <BlogCard key={p.id} post={p} index={i} />
              ))}
              {featured.slice(2, 4).length > 0 && (
                <div className="grid gap-6 sm:grid-cols-2 lg:col-span-2">
                  {featured.slice(2, 4).map((p, i) => (
                    <BlogCard key={p.id} post={p} index={i} compact />
                  ))}
                </div>
              )}
            </div>
          ) : (
            <p className="text-center text-gigar-navy/60">
              No blog posts yet — please check back soon.{' '}
              <Link to="/blog" className="font-semibold text-gigar-red hover:underline">Browse all posts →</Link>
            </p>
          )}
        </div>
      </section>

      {/* TRUSTED CUSTOMERS */}
      <FeaturedCustomers />

      {/* STATS BANNER — refined graphite & navy strip matching header/footer tone */}
      <section className="relative overflow-hidden border-y border-white/10 bg-gradient-to-r from-gigar-navy via-gigar-graphite to-gigar-navy py-16 text-white">
        <div className="container-page relative">
          <div className="grid gap-8 text-center md:grid-cols-4">
            {[
              { v: '1995', l: 'Year established' },
              { v: '20+', l: 'Years of experience' },
              { v: '12', l: 'Global brand partners' },
              { v: '500+', l: 'Projects delivered' },
            ].map((s, i) => (
              <motion.div
                key={s.l}
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="flex flex-col items-center"
              >
                <div className="font-display text-5xl font-extrabold tracking-tight text-white sm:text-6xl drop-shadow-sm">{s.v}</div>
                <div className="mt-2 text-xs font-bold uppercase tracking-widest text-gigar-gold">{s.l}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 lg:py-28">
        <div className="container-page">
          <AnimatedSection className="relative overflow-hidden rounded-3xl bg-gigar-navy px-6 py-12 text-center text-white sm:px-12 sm:py-16">
            <div className="pointer-events-none absolute -top-24 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-gigar-red/30 blur-3xl" />
            <div className="relative">
              <h2 className="font-display text-3xl font-extrabold sm:text-4xl">
                Let's build your next project together
              </h2>
              <p className="mx-auto mt-4 max-w-2xl text-white/70">
                Tell us about your workshop, building or industrial project — our team will design
                a complete equipment supply and installation package tailored to your needs.
              </p>
              <div className="mt-8 flex flex-wrap justify-center gap-4">
                <Link to="/contact" className="btn-primary">Get a Free Quote <FiArrowRight /></Link>
                <a href="tel:+251115518267" className="btn-ghost">Call +251 115 51 82 67</a>
              </div>
              <div className="mt-8 flex flex-wrap justify-center gap-6 text-sm text-white/70">
                {['Free consultation', 'Site survey included', '5-year warranty', 'Nationwide delivery'].map((f) => (
                  <span key={f} className="inline-flex items-center gap-1.5">
                    <FiCheckCircle className="h-4 w-4 text-gigar-gold" /> {f}
                  </span>
                ))}
              </div>
            </div>
          </AnimatedSection>
        </div>
      </section>
    </>
  )
}
