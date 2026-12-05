import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  FiPlus, FiEdit3, FiTrash2, FiEye, FiEyeOff, FiImage,
  FiSave, FiLoader, FiX, FiPackage, FiGrid, FiCheckCircle,
} from 'react-icons/fi'
import toast from 'react-hot-toast'
import AdminShell from '../../components/AdminShell'
import Loader from '../../components/Loader'
import SmartImage from '../../components/SmartImage'
import { adminApi } from '../../api/client'
import { getMediaPath } from '../../utils/format'

const EMPTY_PRODUCT = {
  slug: '',
  icon: 'box',
  title: '',
  tagline: '',
  description: '',
  long_description: '',
  cover_image: '',
  features_text: '',
  in_sidebar: false,
  is_active: true,
  sort_order: 0,
}

const EMPTY_SERVICE = {
  slug: '',
  icon: 'toolbox',
  line: '',
  short_title: '',
  title: '',
  tagline: '',
  description: '',
  cover_image: '',
  highlights_text: '',
  show_on_home: true,
  is_active: true,
  sort_order: 0,
}

function clearPublicStorageCache() {
  try {
    localStorage.removeItem('gigar_cached_products')
    localStorage.removeItem('gigar_cached_services')
  } catch (_) {}
}

export default function AdminCatalogManager() {
  const [tab, setTab]             = useState('products') // 'products' | 'services'
  const [products, setProducts]   = useState([])
  const [services, setServices]   = useState([])
  const [loading, setLoading]     = useState(true)
  const [editing, setEditing]     = useState(null) // null | 'new' | object
  const [form, setForm]           = useState(EMPTY_PRODUCT)
  const [saving, setSaving]       = useState(false)
  const [uploading, setUploading] = useState(false)
  const [confirm, setConfirm]     = useState(null)
  const fileInputRef              = useRef(null)

  const fetchAll = () => {
    setLoading(true)
    Promise.all([adminApi.listProducts(), adminApi.listServices()])
      .then(([pRes, sRes]) => {
        setProducts(pRes.data?.data || [])
        setServices(sRes.data?.data || [])
      })
      .catch(() => toast.error('Could not load products & services'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchAll() }, [])

  const switchTab = (next) => {
    setTab(next)
    setEditing(null)
    setConfirm(null)
  }

  const startNew = () => {
    setForm(tab === 'products' ? EMPTY_PRODUCT : EMPTY_SERVICE)
    setEditing('new')
  }

  const startEdit = (item) => {
    if (tab === 'products') {
      setForm({
        ...EMPTY_PRODUCT,
        ...item,
        features_text: Array.isArray(item.features) ? item.features.join('\n') : '',
      })
    } else {
      setForm({
        ...EMPTY_SERVICE,
        ...item,
        highlights_text: Array.isArray(item.highlights) ? item.highlights.join('\n') : '',
      })
    }
    setEditing(item)
  }

  const cancel = () => {
    setEditing(null)
    setForm(tab === 'products' ? EMPTY_PRODUCT : EMPTY_SERVICE)
  }

  const set = (k) => (e) => {
    const v = e?.target?.type === 'checkbox' ? e.target.checked : (e?.target?.value ?? e)
    setForm((f) => ({ ...f, [k]: v }))
  }

  const uploadFile = async (file) => {
    if (!file) return
    setUploading(true)
    try {
      const { data } = await adminApi.uploadMedia(file)
      setForm((f) => ({ ...f, cover_image: data.path || data.url }))
      toast.success('Image uploaded')
    } catch (err) {
      toast.error('Upload failed: ' + (err?.response?.data?.message || err?.message || 'Check image size (<2MB)'))
    } finally {
      setUploading(false)
    }
  }

  const submit = async (e) => {
    e?.preventDefault?.()
    if (!form.title?.trim() || !form.description?.trim()) {
      toast.error('Title and description are required')
      return
    }
    if (tab === 'services' && !form.line?.trim()) {
      toast.error('Service line name is required')
      return
    }

    setSaving(true)
    try {
      if (tab === 'products') {
        const features = (form.features_text || '')
          .split('\n')
          .map((x) => x.trim())
          .filter(Boolean)
        const payload = {
          slug: form.slug?.trim() || null,
          icon: form.icon || 'box',
          title: form.title.trim(),
          tagline: form.tagline?.trim() || null,
          description: form.description.trim(),
          long_description: form.long_description?.trim() || null,
          cover_image: form.cover_image?.trim() || null,
          features,
          in_sidebar: Boolean(form.in_sidebar),
          is_active: Boolean(form.is_active),
          sort_order: Number(form.sort_order) || 0,
        }
        if (editing === 'new') {
          const { data } = await adminApi.createProduct(payload)
          setProducts((prev) => [...prev, data.product].sort((a, b) => a.sort_order - b.sort_order))
          toast.success('Product created')
        } else {
          const { data } = await adminApi.updateProduct(editing.id, payload)
          setProducts((prev) => prev.map((x) => (x.id === editing.id ? data.product : x)))
          toast.success('Product updated')
        }
      } else {
        const highlights = (form.highlights_text || '')
          .split('\n')
          .map((x) => x.trim())
          .filter(Boolean)
        const payload = {
          slug: form.slug?.trim() || null,
          icon: form.icon || 'toolbox',
          line: form.line.trim(),
          short_title: form.short_title?.trim() || null,
          title: form.title.trim(),
          tagline: form.tagline?.trim() || null,
          description: form.description.trim(),
          cover_image: form.cover_image?.trim() || null,
          highlights,
          show_on_home: Boolean(form.show_on_home),
          is_active: Boolean(form.is_active),
          sort_order: Number(form.sort_order) || 0,
        }
        if (editing === 'new') {
          const { data } = await adminApi.createService(payload)
          setServices((prev) => [...prev, data.service].sort((a, b) => a.sort_order - b.sort_order))
          toast.success('Service created')
        } else {
          const { data } = await adminApi.updateService(editing.id, payload)
          setServices((prev) => prev.map((x) => (x.id === editing.id ? data.service : x)))
          toast.success('Service updated')
        }
      }
      clearPublicStorageCache()
      cancel()
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  const toggleActive = async (item) => {
    try {
      if (tab === 'products') {
        const { data } = await adminApi.toggleProduct(item.id)
        setProducts((prev) => prev.map((x) => (x.id === item.id ? { ...x, is_active: data.is_active } : x)))
        toast.success(data.is_active ? 'Product shown on site' : 'Product hidden')
      } else {
        const { data } = await adminApi.toggleService(item.id)
        setServices((prev) => prev.map((x) => (x.id === item.id ? { ...x, is_active: data.is_active } : x)))
        toast.success(data.is_active ? 'Service shown on site' : 'Service hidden')
      }
      clearPublicStorageCache()
    } catch {
      toast.error('Could not update status')
    }
  }

  const destroy = async (item) => {
    try {
      if (tab === 'products') {
        await adminApi.deleteProduct(item.id)
        setProducts((prev) => prev.filter((x) => x.id !== item.id))
        toast.success('Product deleted')
      } else {
        await adminApi.deleteService(item.id)
        setServices((prev) => prev.filter((x) => x.id !== item.id))
        toast.success('Service deleted')
      }
      clearPublicStorageCache()
    } catch {
      toast.error('Delete failed')
    } finally {
      setConfirm(null)
    }
  }

  const items = tab === 'products' ? products : services

  return (
    <AdminShell
      title="Services & Products"
      subtitle="Manage equipment categories, service lines, descriptions, and real photos stored in the database."
      action={
        editing === null && (
          <button onClick={startNew} className="btn-primary">
            <FiPlus /> {tab === 'products' ? 'New Product' : 'New Service Line'}
          </button>
        )
      }
    >
      {/* Tabs */}
      {editing === null && (
        <div className="mb-6 flex flex-wrap gap-2">
          <button
            onClick={() => switchTab('products')}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold transition ${
              tab === 'products'
                ? 'bg-gigar-red text-white shadow-gigar-glow'
                : 'bg-white text-gigar-navy shadow-sm hover:bg-gigar-navy/5'
            }`}
          >
            <FiPackage className="h-4 w-4" />
            Products ({products.length})
          </button>
          <button
            onClick={() => switchTab('services')}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold transition ${
              tab === 'services'
                ? 'bg-gigar-red text-white shadow-gigar-glow'
                : 'bg-white text-gigar-navy shadow-sm hover:bg-gigar-navy/5'
            }`}
          >
            <FiGrid className="h-4 w-4" />
            Service Lines ({services.length})
          </button>
        </div>
      )}

      {editing === null ? (
        loading ? (
          <Loader fullscreen label="Loading catalog…" />
        ) : items.length === 0 ? (
          <div className="card-soft p-12 text-center">
            <FiPackage className="mx-auto h-14 w-14 text-gigar-navy/30" />
            <h3 className="mt-4 font-display text-xl font-bold text-gigar-navy">
              No {tab === 'products' ? 'products' : 'service lines'} yet
            </h3>
            <p className="mt-2 text-gigar-navy/60">
              Add items here to control what visitors see on the Services and Home pages.
            </p>
            <button onClick={startNew} className="mt-6 btn-primary">
              <FiPlus /> Add {tab === 'products' ? 'Product' : 'Service Line'}
            </button>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {items.map((item, i) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                className={`card-soft flex flex-col overflow-hidden ${!item.is_active ? 'opacity-60' : ''}`}
              >
                <div className="relative h-40 overflow-hidden bg-gigar-navy/5">
                  <SmartImage
                    src={getMediaPath(item.cover_image)}
                    alt={item.title}
                    fallbackSeed={item.slug || item.title}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-gigar-navy/85 via-gigar-navy/20 to-transparent" />
                  <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                    <span className="rounded-full bg-gigar-navy/85 px-2.5 py-0.5 text-[10px] font-bold text-white backdrop-blur">
                      #{item.sort_order}
                    </span>
                    {tab === 'products' && item.in_sidebar && (
                      <span className="rounded-full bg-gigar-gold px-2.5 py-0.5 text-[10px] font-bold text-gigar-navy">
                        In Services Sidebar
                      </span>
                    )}
                    {tab === 'services' && item.show_on_home && (
                      <span className="rounded-full bg-gigar-gold px-2.5 py-0.5 text-[10px] font-bold text-gigar-navy">
                        On Home
                      </span>
                    )}
                  </div>
                  <div className="absolute bottom-3 left-4 right-4">
                    <div className="font-display text-base font-bold text-white line-clamp-1">{item.title}</div>
                    {item.tagline && <div className="text-xs text-gigar-gold line-clamp-1">{item.tagline}</div>}
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-4">
                  <p className="flex-1 text-xs leading-relaxed text-gigar-navy/70 line-clamp-3">
                    {item.description}
                  </p>
                  <div className="mt-2 text-[11px] font-mono text-gigar-navy/40 truncate">
                    slug: {item.slug}
                  </div>
                  <div className="mt-4 flex items-center gap-1 border-t border-gigar-navy/10 pt-3">
                    <button
                      onClick={() => startEdit(item)}
                      className="flex items-center gap-1.5 rounded-lg bg-gigar-navy/5 px-3 py-1.5 text-xs font-semibold text-gigar-navy hover:bg-gigar-red hover:text-white transition"
                    >
                      <FiEdit3 className="h-3.5 w-3.5" /> Edit
                    </button>
                    <button
                      onClick={() => toggleActive(item)}
                      className="flex items-center gap-1.5 rounded-lg bg-gigar-navy/5 px-3 py-1.5 text-xs font-semibold text-gigar-navy hover:bg-gigar-gold hover:text-gigar-navy transition"
                    >
                      {item.is_active ? <FiEyeOff className="h-3.5 w-3.5" /> : <FiEye className="h-3.5 w-3.5" />}
                      {item.is_active ? 'Hide' : 'Show'}
                    </button>
                    <button
                      onClick={() => setConfirm(item)}
                      className="ml-auto flex items-center gap-1.5 rounded-lg bg-gigar-navy/5 px-3 py-1.5 text-xs font-semibold text-gigar-navy hover:bg-red-600 hover:text-white transition"
                    >
                      <FiTrash2 className="h-3.5 w-3.5" /> Delete
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )
      ) : (
        /* Editor Form */
        <div className="card-soft p-6 sm:p-8">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h3 className="font-display text-xl font-bold text-gigar-navy">
                {editing === 'new'
                  ? `Add new ${tab === 'products' ? 'product category' : 'service line'}`
                  : `Edit "${editing.title}"`}
              </h3>
              <p className="text-sm text-gigar-navy/70">
                Upload a photo from your device or paste an image URL. Changes update the live site immediately.
              </p>
            </div>
            <button
              onClick={cancel}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-gigar-navy/5 text-gigar-navy hover:bg-gigar-navy/10"
            >
              <FiX />
            </button>
          </div>

          <form onSubmit={submit} className="grid gap-6 lg:grid-cols-3">
            <div className="space-y-4 lg:col-span-2">
              {tab === 'services' && (
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-sm font-semibold text-gigar-navy">
                      Service Line Name <span className="text-gigar-red">*</span>
                    </label>
                    <input
                      className="input-field"
                      value={form.line}
                      onChange={set('line')}
                      placeholder="e.g. Maintenance Service"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-semibold text-gigar-navy">
                      Short Tab Label
                    </label>
                    <input
                      className="input-field"
                      value={form.short_title}
                      onChange={set('short_title')}
                      placeholder="e.g. Maintenance"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-gigar-navy">
                  Title <span className="text-gigar-red">*</span>
                </label>
                <input
                  className="input-field"
                  value={form.title}
                  onChange={set('title')}
                  placeholder={tab === 'products' ? 'e.g. Building Elevators' : 'e.g. Preventive & Emergency Maintenance'}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-gigar-navy">Tagline</label>
                  <input
                    className="input-field"
                    value={form.tagline}
                    onChange={set('tagline')}
                    placeholder="Short subtitle shown under the title"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-gigar-navy">
                    Slug / ID (for customer stats &amp; URLs)
                  </label>
                  <input
                    className="input-field font-mono text-sm"
                    value={form.slug}
                    onChange={set('slug')}
                    placeholder="auto-generated if empty"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-gigar-navy">
                  Short Description <span className="text-gigar-red">*</span>
                </label>
                <textarea
                  rows="3"
                  className="input-field"
                  value={form.description}
                  onChange={set('description')}
                  placeholder="Summary shown on Home & Products cards…"
                />
              </div>

              {tab === 'products' && (
                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-gigar-navy">
                    Full Description (shown on Services Supplying &amp; Installing panel)
                  </label>
                  <textarea
                    rows="4"
                    className="input-field"
                    value={form.long_description}
                    onChange={set('long_description')}
                    placeholder="Detailed overview shown when visitors select this category in Services…"
                  />
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-gigar-navy">
                  {tab === 'products' ? 'Key Features' : 'Service Highlights'} (one per line)
                </label>
                <textarea
                  rows="4"
                  className="input-field font-mono text-sm"
                  value={tab === 'products' ? form.features_text : form.highlights_text}
                  onChange={set(tab === 'products' ? 'features_text' : 'highlights_text')}
                  placeholder={'Traction (6+ floors)\nHydraulic (2-5 floors)\n24/7 emergency support'}
                />
              </div>
            </div>

            {/* Right column — Image Upload & Options */}
            <div className="space-y-5">
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-gigar-navy">Cover Photo</label>
                <div
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault()
                    const f = e.dataTransfer.files?.[0]
                    if (f) uploadFile(f)
                  }}
                  className="relative h-44 cursor-pointer overflow-hidden rounded-xl border-2 border-dashed border-gigar-navy/15 bg-gigar-mist transition hover:border-gigar-red hover:bg-gigar-red/5"
                >
                  {uploading ? (
                    <div className="flex h-full flex-col items-center justify-center">
                      <FiLoader className="h-7 w-7 animate-spin text-gigar-red" />
                      <span className="mt-2 text-xs font-semibold text-gigar-navy/70">Uploading photo…</span>
                    </div>
                  ) : form.cover_image ? (
                    <SmartImage
                      src={getMediaPath(form.cover_image)}
                      alt="Cover preview"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full flex-col items-center justify-center px-4 text-center">
                      <FiImage className="h-8 w-8 text-gigar-red" />
                      <span className="mt-1.5 text-xs font-semibold text-gigar-navy">
                        Click or drag photo to upload to database storage
                      </span>
                    </div>
                  )}
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => uploadFile(e.target.files?.[0])}
                />
                <input
                  className="input-field mt-2 text-xs"
                  value={form.cover_image}
                  onChange={set('cover_image')}
                  placeholder="Or paste image path / URL"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-gigar-navy">Sort Order</label>
                <input
                  type="number"
                  className="input-field"
                  value={form.sort_order}
                  onChange={set('sort_order')}
                />
              </div>

              {tab === 'products' ? (
                <label className="flex cursor-pointer items-center gap-3 rounded-xl bg-gigar-gold/10 p-3 text-sm font-semibold text-gigar-navy">
                  <input
                    type="checkbox"
                    checked={Boolean(form.in_sidebar)}
                    onChange={set('in_sidebar')}
                    className="h-4 w-4 accent-gigar-gold"
                  />
                  Show in Services Sidebar
                </label>
              ) : (
                <label className="flex cursor-pointer items-center gap-3 rounded-xl bg-gigar-gold/10 p-3 text-sm font-semibold text-gigar-navy">
                  <input
                    type="checkbox"
                    checked={Boolean(form.show_on_home)}
                    onChange={set('show_on_home')}
                    className="h-4 w-4 accent-gigar-gold"
                  />
                  Show on Home Page
                </label>
              )}

              <label className="flex cursor-pointer items-center gap-3 rounded-xl bg-gigar-mist p-3 text-sm font-semibold text-gigar-navy">
                <input
                  type="checkbox"
                  checked={Boolean(form.is_active)}
                  onChange={set('is_active')}
                  className="h-4 w-4 accent-gigar-red"
                />
                <FiCheckCircle className="h-4 w-4 text-gigar-red" /> Active (visible on site)
              </label>

              <div className="flex gap-2 pt-2">
                <button type="submit" disabled={saving || uploading} className="btn-primary flex-1">
                  <FiSave /> {saving ? 'Saving…' : 'Save'}
                </button>
                <button type="button" onClick={cancel} className="btn-outline">Cancel</button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Delete confirm */}
      <AnimatePresence>
        {confirm && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setConfirm(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-gigar-navy/60 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.92, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="mx-4 w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
            >
              <h3 className="font-display text-xl font-bold text-gigar-navy">
                Delete this {tab === 'products' ? 'product' : 'service'}?
              </h3>
              <p className="mt-2 text-sm text-gigar-navy/70">
                You&apos;re about to permanently delete <strong className="text-gigar-navy">&quot;{confirm.title}&quot;</strong>. This cannot be undone.
              </p>
              <div className="mt-6 flex justify-end gap-3">
                <button onClick={() => setConfirm(null)} className="btn-outline">Cancel</button>
                <button onClick={() => destroy(confirm)} className="btn-primary !bg-red-600 hover:!bg-red-700">
                  <FiTrash2 /> Delete
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </AdminShell>
  )
}
