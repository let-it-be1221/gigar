import { PUBLIC_BASE_URL } from '../api/client'

export function formatDate(input, opts = {}) {
  if (!input) return ''
  const d = new Date(input)
  if (isNaN(d.getTime())) return ''
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    ...opts,
  })
}

export function timeAgo(input) {
  if (!input) return ''
  const d = new Date(input)
  const diff = (Date.now() - d.getTime()) / 1000
  if (diff < 60) return 'just now'
  if (diff < 3600) return `${Math.floor(diff / 60)} min ago`
  if (diff < 86400) return `${Math.floor(diff / 3600)} h ago`
  if (diff < 86400 * 7) return `${Math.floor(diff / 86400)} d ago`
  return formatDate(input)
}

export function truncate(text, n = 140) {
  if (!text) return ''
  return text.length > n ? text.slice(0, n).trimEnd() + '…' : text
}

export function getMediaPath(url) {
  if (!url) return ''
  // Rewrite accidental local-dev storage URLs so uploaded media resolves on any deployed domain
  const localMatch = url.match(/^https?:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?\/storage\/(.+)$/i)
  const clean = localMatch ? localMatch[1] : url
  if (clean.startsWith('http://') || clean.startsWith('https://')) return clean
  if (clean.startsWith('/storage/')) return `${PUBLIC_BASE_URL}${clean}`
  return `${PUBLIC_BASE_URL}/storage/${clean.replace(/^\/+/, '')}`
}

export function toYoutubeEmbedUrl(url) {
  if (!url) return ''
  try {
    const raw = url.trim()
    // Already in embed format
    if (raw.includes('youtube.com/embed/')) return raw

    // Standard watch URL: youtube.com/watch?v=ID
    if (raw.includes('youtube.com/watch')) {
      const parsed = new URL(raw)
      const v = parsed.searchParams.get('v')
      if (v) return `https://www.youtube.com/embed/${v}`
    }

    // Shortened URL: youtu.be/ID
    if (raw.includes('youtu.be/')) {
      const parsed = new URL(raw)
      const id = parsed.pathname.replace(/^\/+/, '')
      if (id) return `https://www.youtube.com/embed/${id}`
    }

    // Shorts URL: youtube.com/shorts/ID
    if (raw.includes('youtube.com/shorts/')) {
      const parts = raw.split('/shorts/')
      if (parts[1]) {
        const id = parts[1].split('?')[0].split('/')[0]
        return `https://www.youtube.com/embed/${id}`
      }
    }
  } catch {}
  return url
}
