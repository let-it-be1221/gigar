import { useEffect, useState } from 'react'
import {
  FiMail, FiInbox, FiSettings, FiTrash2, FiCheck, FiCheckCircle,
  FiAlertCircle, FiSend, FiPlus, FiX, FiRefreshCw, FiSearch, FiPhone,
  FiClock, FiLock, FiExternalLink,
} from 'react-icons/fi'
import toast from 'react-hot-toast'
import AdminShell from '../../components/AdminShell'
import Loader from '../../components/Loader'
import { adminApi } from '../../api/client'
import { formatDate } from '../../utils/format'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const PRESETS = [
  {
    label: 'Corporate / Plesk SMTP',
    mailer: 'smtp',
    smtp_port: 587,
    smtp_encryption: 'tls',
    hint: 'Usually mail.yourdomain.com (port 587 TLS or 465 SSL)',
  },
  {
    label: 'Corporate SSL (465)',
    mailer: 'smtp',
    smtp_port: 465,
    smtp_encryption: 'ssl',
    hint: 'Direct SSL on port 465 for cPanel / Plesk mail servers',
  },
  {
    label: 'Microsoft 365',
    mailer: 'smtp',
    smtp_host: 'smtp.office365.com',
    smtp_port: 587,
    smtp_encryption: 'tls',
    hint: 'Use your full @yourdomain.com address and app/SMTP-auth password',
  },
  {
    label: 'Google Workspace / Gmail',
    mailer: 'smtp',
    smtp_host: 'smtp.gmail.com',
    smtp_port: 587,
    smtp_encryption: 'tls',
    hint: 'Requires a Google App Password (16 characters)',
  },
]

function EmailChipInput({ label, hint, emails, onChange, placeholder }) {
  const [draft, setDraft] = useState('')

  const addDraft = () => {
    const parts = draft
      .split(/[,;\s]+/)
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean)

    if (parts.length === 0) return

    const invalid = parts.filter((e) => !EMAIL_REGEX.test(e))
    if (invalid.length > 0) {
      toast.error(`Invalid email address: ${invalid[0]}`)
      return
    }

    const merged = Array.from(new Set([...(emails || []), ...parts]))
    onChange(merged)
    setDraft('')
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      addDraft()
    }
  }

  const removeEmail = (target) => {
    onChange((emails || []).filter((e) => e !== target))
  }

  return (
    <div>
      <label className="mb-1.5 block text-sm font-semibold text-gigar-navy">{label}</label>
      <div className="flex flex-wrap gap-2 rounded-xl border border-gigar-navy/15 bg-white p-2.5 focus-within:border-gigar-red">
        {(emails || []).map((email) => (
          <span
            key={email}
            className="inline-flex items-center gap-1.5 rounded-full bg-gigar-mist px-3 py-1 text-xs font-semibold text-gigar-navy"
          >
            {email}
            <button
              type="button"
              onClick={() => removeEmail(email)}
              className="rounded-full p-0.5 text-gigar-navy/60 hover:bg-gigar-red hover:text-white"
              aria-label={`Remove ${email}`}
            >
              <FiX className="h-3 w-3" />
            </button>
          </span>
        ))}
        <input
          type="email"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={addDraft}
          placeholder={placeholder}
          className="min-w-[200px] flex-1 bg-transparent px-1.5 py-1 text-sm text-gigar-navy outline-none"
        />
        <button
          type="button"
          onClick={addDraft}
          className="inline-flex items-center gap-1 rounded-lg bg-gigar-navy/5 px-2.5 py-1 text-xs font-semibold text-gigar-navy hover:bg-gigar-navy hover:text-white"
        >
          <FiPlus className="h-3.5 w-3.5" /> Add
        </button>
      </div>
      {hint && <p className="mt-1 text-xs text-gigar-navy/60">{hint}</p>}
    </div>
  )
}

export default function AdminEmailMessagesManager() {
  const [tab, setTab] = useState('messages') // 'messages' | 'settings'

  // Inbox state
  const [messages, setMessages]       = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [totalCount, setTotalCount]   = useState(0)
  const [filter, setFilter]           = useState('all')
  const [search, setSearch]           = useState('')
  const [loadingMsgs, setLoadingMsgs] = useState(true)
  const [resendingId, setResendingId] = useState(null)
  const [confirmDelete, setConfirmDelete] = useState(null)

  // Settings state
  const [loadingCfg, setLoadingCfg]   = useState(true)
  const [savingCfg, setSavingCfg]     = useState(false)
  const [testingMail, setTestingMail] = useState(false)
  const [testEmail, setTestEmail]     = useState('')
  const [testResult, setTestResult]   = useState(null)
  const [form, setForm] = useState({
    mail_enabled: true,
    recipient_emails: ['info@gigartrading.com'],
    cc_emails: [],
    bcc_emails: [],
    mailer: 'smtp',
    smtp_host: '',
    smtp_port: 587,
    smtp_encryption: 'tls',
    smtp_username: '',
    smtp_password: '',
    has_password: false,
    clear_password: false,
    from_address: '',
    from_name: 'Gigar Trading & Technical Center',
    reply_to_visitor: true,
    subject_prefix: '[Gigar Website]',
  })

  const loadMessages = (nextFilter = filter, nextSearch = search) => {
    setLoadingMsgs(true)
    adminApi.listMessages({ status: nextFilter, search: nextSearch || undefined })
      .then(({ data }) => {
        setMessages(data?.data || [])
        setUnreadCount(data?.unread_count ?? 0)
        setTotalCount(data?.total_count ?? 0)
      })
      .catch(() => toast.error('Could not load contact messages'))
      .finally(() => setLoadingMsgs(false))
  }

  const loadSettings = () => {
    setLoadingCfg(true)
    adminApi.getEmailSettings()
      .then(({ data }) => {
        if (data?.data) {
          setForm((prev) => ({
            ...prev,
            ...data.data,
            smtp_password: '',
            clear_password: false,
          }))
          if (!testEmail && data.data.recipient_emails?.[0]) {
            setTestEmail(data.data.recipient_emails[0])
          }
        }
      })
      .catch(() => toast.error('Could not load email settings'))
      .finally(() => setLoadingCfg(false))
  }

  useEffect(() => {
    loadMessages('all', '')
    loadSettings()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleToggleRead = async (msg) => {
    try {
      const { data } = await adminApi.toggleMessageRead(msg.id)
      const updated = data?.data
      setMessages((prev) => prev.map((m) => (m.id === msg.id ? updated : m)))
      setUnreadCount((c) => (updated.is_read ? Math.max(0, c - 1) : c + 1))
    } catch {
      toast.error('Could not update read status')
    }
  }

  const handleMarkAllRead = async () => {
    try {
      await adminApi.markAllMessagesRead()
      toast.success('All messages marked as read')
      loadMessages(filter, search)
    } catch {
      toast.error('Could not mark messages as read')
    }
  }

  const handleResend = async (msg) => {
    setResendingId(msg.id)
    try {
      const { data } = await adminApi.resendMessage(msg.id)
      toast.success(data?.message || 'Message forwarded')
      setMessages((prev) => prev.map((m) => (m.id === msg.id ? data.data : m)))
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Could not forward message')
      if (err?.response?.data?.data) {
        setMessages((prev) => prev.map((m) => (m.id === msg.id ? err.response.data.data : m)))
      }
    } finally {
      setResendingId(null)
    }
  }

  const handleDelete = async (msg) => {
    try {
      await adminApi.deleteMessage(msg.id)
      toast.success('Message deleted')
      setConfirmDelete(null)
      loadMessages(filter, search)
    } catch {
      toast.error('Could not delete message')
    }
  }

  const handleSaveSettings = async (e) => {
    e.preventDefault()
    if (!form.recipient_emails || form.recipient_emails.length === 0) {
      toast.error('Add at least one recipient email address.')
      return
    }
    setSavingCfg(true)
    setTestResult(null)
    try {
      const payload = {
        ...form,
        smtp_port: form.smtp_port ? Number(form.smtp_port) : 587,
      }
      const { data } = await adminApi.updateEmailSettings(payload)
      setForm((prev) => ({
        ...prev,
        ...data.data,
        smtp_password: '',
        clear_password: false,
      }))
      toast.success(data?.message || 'Email settings saved')
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Could not save email settings')
    } finally {
      setSavingCfg(false)
    }
  }

  const handleSendTest = async () => {
    setTestingMail(true)
    setTestResult(null)
    try {
      const payload = {
        ...form,
        smtp_port: form.smtp_port ? Number(form.smtp_port) : 587,
        test_email: testEmail.trim() || undefined,
      }
      const { data } = await adminApi.sendTestEmail(payload)
      setTestResult({ ok: true, message: data?.message || 'Test email sent!' })
      toast.success('Test email sent!')
    } catch (err) {
      const msg = err?.response?.data?.message || 'Failed to send test email'
      setTestResult({ ok: false, message: msg })
      toast.error('Test email failed — see details below')
    } finally {
      setTestingMail(false)
    }
  }

  const applyPreset = (preset) => {
    setForm((prev) => ({
      ...prev,
      mailer: preset.mailer || prev.mailer,
      smtp_host: preset.smtp_host !== undefined ? preset.smtp_host : prev.smtp_host,
      smtp_port: preset.smtp_port || prev.smtp_port,
      smtp_encryption: preset.smtp_encryption || prev.smtp_encryption,
    }))
    toast.success(`Applied ${preset.label} settings`)
  }

  return (
    <AdminShell
      title="Messages & Email Configuration"
      subtitle="Read customer enquiries from the website and configure corporate email recipients and SMTP mail settings."
    >
      {/* Top Tabs */}
      <div className="mb-6 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setTab('messages')}
          className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold transition ${
            tab === 'messages'
              ? 'bg-gigar-red text-white shadow-gigar-glow'
              : 'bg-white text-gigar-navy shadow-sm hover:bg-gigar-navy/5'
          }`}
        >
          <FiInbox className="h-4 w-4" />
          Contact Inbox
          {unreadCount > 0 && (
            <span className={`rounded-full px-2 py-0.5 text-xs font-extrabold ${
              tab === 'messages' ? 'bg-white text-gigar-red' : 'bg-gigar-red text-white'
            }`}>
              {unreadCount} new
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setTab('settings')}
          className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold transition ${
            tab === 'settings'
              ? 'bg-gigar-red text-white shadow-gigar-glow'
              : 'bg-white text-gigar-navy shadow-sm hover:bg-gigar-navy/5'
          }`}
        >
          <FiSettings className="h-4 w-4" />
          Email & Corporate SMTP
        </button>
      </div>

      {/* ================= TAB 1: CONTACT INBOX ================= */}
      {tab === 'messages' && (
        <div>
          {/* Toolbar */}
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-4 shadow-gigar-soft">
            <div className="flex flex-wrap items-center gap-2">
              {[
                { id: 'all', label: `All (${totalCount})` },
                { id: 'unread', label: `Unread (${unreadCount})` },
                { id: 'read', label: 'Read' },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => {
                    setFilter(f.id)
                    loadMessages(f.id, search)
                  }}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                    filter === f.id
                      ? 'bg-gigar-navy text-white'
                      : 'bg-gigar-mist text-gigar-navy hover:bg-gigar-navy/10'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <FiSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gigar-navy/40" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && loadMessages(filter, search)}
                  placeholder="Search sender, subject..."
                  className="rounded-xl border border-gigar-navy/15 bg-gigar-mist/50 py-2 pl-9 pr-3 text-sm text-gigar-navy outline-none focus:border-gigar-red"
                />
              </div>
              <button
                type="button"
                onClick={() => loadMessages(filter, search)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-gigar-navy/15 px-3 py-2 text-xs font-bold text-gigar-navy hover:bg-gigar-navy hover:text-white"
              >
                <FiRefreshCw className="h-3.5 w-3.5" /> Refresh
              </button>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={handleMarkAllRead}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gigar-gold/20 px-3 py-2 text-xs font-bold text-gigar-navy hover:bg-gigar-gold"
                >
                  <FiCheck className="h-3.5 w-3.5" /> Mark all read
                </button>
              )}
            </div>
          </div>

          {loadingMsgs ? (
            <Loader label="Loading contact messages…" />
          ) : messages.length === 0 ? (
            <div className="card-soft p-12 text-center">
              <FiMail className="mx-auto h-10 w-10 text-gigar-navy/30" />
              <h3 className="mt-3 font-display text-lg font-bold text-gigar-navy">No enquiries yet</h3>
              <p className="mt-1 text-sm text-gigar-navy/60">
                Messages submitted via the Contact Us page will appear here and be forwarded to your configured recipients.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {messages.map((msg) => {
                const deliveredTo = msg.recipients_snapshot?.to || []
                return (
                  <div
                    key={msg.id}
                    className={`card-soft p-5 transition ${
                      !msg.is_read ? 'border-l-4 border-l-gigar-red bg-white' : 'bg-white/90'
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          {!msg.is_read && (
                            <span className="rounded-full bg-gigar-red px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                              New
                            </span>
                          )}
                          <h3 className="font-display text-lg font-bold text-gigar-navy">
                            {msg.subject || '(No subject)'}
                          </h3>
                        </div>

                        <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gigar-navy/70">
                          <span className="font-semibold text-gigar-navy">{msg.name}</span>
                          <a href={`mailto:${msg.email}`} className="inline-flex items-center gap-1 text-gigar-red hover:underline">
                            <FiMail className="h-3.5 w-3.5" /> {msg.email}
                          </a>
                          {msg.phone && (
                            <span className="inline-flex items-center gap-1">
                              <FiPhone className="h-3.5 w-3.5" /> {msg.phone}
                            </span>
                          )}
                          <span className="inline-flex items-center gap-1">
                            <FiClock className="h-3.5 w-3.5" /> {formatDate(msg.created_at)}
                          </span>
                        </div>
                      </div>

                      {/* Delivery badge */}
                      <div className="flex flex-wrap items-center gap-2">
                        {msg.mail_sent ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-800">
                            <FiCheckCircle className="h-3.5 w-3.5" />
                            Emailed {deliveredTo.length ? `to ${deliveredTo.join(', ')}` : ''}
                          </span>
                        ) : (
                          <span
                            title={msg.mail_error || 'Not emailed'}
                            className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800"
                          >
                            <FiAlertCircle className="h-3.5 w-3.5" />
                            Saved in DB (Email pending/failed)
                          </span>
                        )}
                      </div>
                    </div>

                    <p className="mt-4 whitespace-pre-wrap rounded-xl bg-gigar-mist/60 p-4 text-sm leading-relaxed text-gigar-navy/90">
                      {msg.message}
                    </p>

                    {!msg.mail_sent && msg.mail_error && (
                      <div className="mt-3 rounded-xl bg-red-50 px-3.5 py-2 text-xs text-red-700">
                        <strong>Delivery error:</strong> {msg.mail_error}
                      </div>
                    )}

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap gap-2">
                        <a
                          href={`mailto:${msg.email}?subject=${encodeURIComponent('Re: ' + (msg.subject || 'Your enquiry to Gigar Trading'))}`}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-gigar-navy px-3.5 py-2 text-xs font-bold text-white hover:bg-gigar-red transition"
                        >
                          <FiExternalLink className="h-3.5 w-3.5" /> Reply via Email
                        </a>

                        <button
                          type="button"
                          onClick={() => handleResend(msg)}
                          disabled={resendingId === msg.id}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-gigar-navy/15 px-3.5 py-2 text-xs font-bold text-gigar-navy hover:bg-gigar-mist"
                        >
                          <FiSend className="h-3.5 w-3.5" />
                          {resendingId === msg.id ? 'Forwarding…' : 'Forward to Recipients'}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleToggleRead(msg)}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-gigar-navy/15 px-3.5 py-2 text-xs font-bold text-gigar-navy hover:bg-gigar-mist"
                        >
                          <FiCheck className="h-3.5 w-3.5" />
                          {msg.is_read ? 'Mark unread' : 'Mark as read'}
                        </button>
                      </div>

                      {confirmDelete === msg.id ? (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleDelete(msg)}
                            className="rounded-xl bg-gigar-red px-3 py-1.5 text-xs font-bold text-white"
                          >
                            Confirm delete
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDelete(null)}
                            className="rounded-xl border border-gigar-navy/15 px-3 py-1.5 text-xs font-bold text-gigar-navy"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDelete(msg.id)}
                          className="inline-flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
                        >
                          <FiTrash2 className="h-3.5 w-3.5" /> Delete
                        </button>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}

      {/* ================= TAB 2: EMAIL & CORPORATE SMTP SETTINGS ================= */}
      {tab === 'settings' && (
        loadingCfg ? (
          <Loader label="Loading email settings…" />
        ) : (
          <form onSubmit={handleSaveSettings} className="space-y-6">
            {/* Recipients Card */}
            <div className="card-soft p-6 sm:p-8">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-xl font-extrabold text-gigar-navy">Recipient Addresses</h2>
                  <p className="text-sm text-gigar-navy/70">
                    Choose which corporate or team email addresses receive Contact Us enquiries and newsletter alerts.
                  </p>
                </div>
                <label className="inline-flex cursor-pointer items-center gap-2.5 rounded-full bg-gigar-mist px-4 py-2 text-xs font-bold text-gigar-navy">
                  <input
                    type="checkbox"
                    checked={form.mail_enabled}
                    onChange={(e) => setForm((f) => ({ ...f, mail_enabled: e.target.checked }))}
                    className="h-4 w-4 accent-gigar-red"
                  />
                  Enable outgoing email notifications
                </label>
              </div>

              <div className="space-y-5">
                <EmailChipInput
                  label="Primary Recipients (To) *"
                  emails={form.recipient_emails}
                  onChange={(list) => setForm((f) => ({ ...f, recipient_emails: list }))}
                  placeholder="e.g. info@gigartrading.com (press Enter)"
                  hint="Add one or multiple recipients. Press Enter or comma after each email."
                />

                <div className="grid gap-5 md:grid-cols-2">
                  <EmailChipInput
                    label="CC Recipients (Optional)"
                    emails={form.cc_emails}
                    onChange={(list) => setForm((f) => ({ ...f, cc_emails: list }))}
                    placeholder="e.g. sales@gigartrading.com"
                  />
                  <EmailChipInput
                    label="BCC Recipients (Optional)"
                    emails={form.bcc_emails}
                    onChange={(list) => setForm((f) => ({ ...f, bcc_emails: list }))}
                    placeholder="e.g. archive@gigartrading.com"
                  />
                </div>

                <div className="grid gap-5 md:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-sm font-semibold text-gigar-navy">Email Subject Prefix</label>
                    <input
                      type="text"
                      value={form.subject_prefix || ''}
                      onChange={(e) => setForm((f) => ({ ...f, subject_prefix: e.target.value }))}
                      placeholder="[Gigar Website]"
                      className="input-field"
                    />
                  </div>
                  <div className="flex items-end pb-2">
                    <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-semibold text-gigar-navy">
                      <input
                        type="checkbox"
                        checked={form.reply_to_visitor}
                        onChange={(e) => setForm((f) => ({ ...f, reply_to_visitor: e.target.checked }))}
                        className="h-4 w-4 accent-gigar-red"
                      />
                      Set Reply-To header to visitor&apos;s email address
                    </label>
                  </div>
                </div>
              </div>
            </div>

            {/* SMTP / Corporate Mail Server Card */}
            <div className="card-soft p-6 sm:p-8">
              <h2 className="font-display text-xl font-extrabold text-gigar-navy">Mail Server & Corporate SMTP</h2>
              <p className="mt-1 text-sm text-gigar-navy/70">
                Configure any corporate mail server (cPanel/Plesk webmail, Microsoft 365, Google Workspace, or custom SMTP). Leave blank to fall back to server `.env` defaults.
              </p>

              {/* Quick Presets */}
              <div className="mt-4 flex flex-wrap gap-2">
                {PRESETS.map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => applyPreset(p)}
                    title={p.hint}
                    className="rounded-xl border border-gigar-navy/15 bg-gigar-mist/70 px-3 py-1.5 text-xs font-bold text-gigar-navy hover:border-gigar-red hover:text-gigar-red"
                  >
                    Preset: {p.label}
                  </button>
                ))}
              </div>

              <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-gigar-navy">Mail Driver</label>
                  <select
                    value={form.mailer}
                    onChange={(e) => setForm((f) => ({ ...f, mailer: e.target.value }))}
                    className="input-field"
                  >
                    <option value="smtp">SMTP (Corporate / External)</option>
                    <option value="sendmail">Sendmail (Server local MTA)</option>
                    <option value="log">Log only (Testing / No send)</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-gigar-navy">From Email Address</label>
                  <input
                    type="email"
                    value={form.from_address || ''}
                    onChange={(e) => setForm((f) => ({ ...f, from_address: e.target.value }))}
                    placeholder="noreply@gigartrading.com"
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-gigar-navy">From Display Name</label>
                  <input
                    type="text"
                    value={form.from_name || ''}
                    onChange={(e) => setForm((f) => ({ ...f, from_name: e.target.value }))}
                    placeholder="Gigar Trading & Technical Center"
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-gigar-navy">SMTP Host</label>
                  <input
                    type="text"
                    value={form.smtp_host || ''}
                    onChange={(e) => setForm((f) => ({ ...f, smtp_host: e.target.value }))}
                    placeholder="mail.gigartrading.com"
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-gigar-navy">SMTP Port</label>
                  <input
                    type="number"
                    min="1"
                    max="65535"
                    value={form.smtp_port || 587}
                    onChange={(e) => setForm((f) => ({ ...f, smtp_port: e.target.value }))}
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-gigar-navy">Encryption</label>
                  <select
                    value={form.smtp_encryption || 'tls'}
                    onChange={(e) => setForm((f) => ({ ...f, smtp_encryption: e.target.value }))}
                    className="input-field"
                  >
                    <option value="tls">TLS / STARTTLS (Port 587)</option>
                    <option value="ssl">SSL (Port 465)</option>
                    <option value="none">None (Port 25 / Local relay)</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-gigar-navy">SMTP Username</label>
                  <input
                    type="text"
                    autoComplete="off"
                    value={form.smtp_username || ''}
                    onChange={(e) => setForm((f) => ({ ...f, smtp_username: e.target.value }))}
                    placeholder="info@gigartrading.com"
                    className="input-field"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1.5 flex items-center justify-between text-sm font-semibold text-gigar-navy">
                    <span>SMTP Password</span>
                    {form.has_password && !form.clear_password && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-green-700">
                        <FiLock className="h-3 w-3" /> Encrypted password saved
                      </span>
                    )}
                  </label>
                  <div className="flex flex-wrap items-center gap-3">
                    <input
                      type="password"
                      autoComplete="new-password"
                      value={form.smtp_password}
                      onChange={(e) => setForm((f) => ({ ...f, smtp_password: e.target.value, clear_password: false }))}
                      placeholder={form.has_password ? 'Leave blank to keep saved password' : 'Enter corporate SMTP or App password'}
                      className="input-field flex-1"
                    />
                    {form.has_password && (
                      <button
                        type="button"
                        onClick={() => setForm((f) => ({ ...f, smtp_password: '', clear_password: !f.clear_password }))}
                        className={`rounded-xl border px-3 py-2 text-xs font-bold ${
                          form.clear_password
                            ? 'border-gigar-red bg-gigar-red text-white'
                            : 'border-gigar-navy/15 text-gigar-navy hover:bg-gigar-mist'
                        }`}
                      >
                        {form.clear_password ? 'Will clear on save' : 'Clear saved password'}
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-gigar-navy/10 pt-5">
                <button type="submit" disabled={savingCfg} className="btn-primary">
                  {savingCfg ? 'Saving…' : 'Save Email Settings'}
                </button>
              </div>
            </div>

            {/* Live Test Card */}
            <div className="card-soft p-6 sm:p-8">
              <h2 className="font-display text-xl font-extrabold text-gigar-navy">Test Delivery</h2>
              <p className="mt-1 text-sm text-gigar-navy/70">
                Send a live test email using the configuration above before leaving this page.
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-3">
                <input
                  type="email"
                  value={testEmail}
                  onChange={(e) => setTestEmail(e.target.value)}
                  placeholder="Recipient for test (e.g. info@gigartrading.com)"
                  className="input-field max-w-md flex-1"
                />
                <button
                  type="button"
                  onClick={handleSendTest}
                  disabled={testingMail}
                  className="inline-flex items-center gap-2 rounded-full bg-gigar-navy px-5 py-2.5 text-sm font-bold text-white hover:bg-gigar-red transition disabled:opacity-60"
                >
                  <FiSend className="h-4 w-4" />
                  {testingMail ? 'Sending test…' : 'Send Test Email'}
                </button>
              </div>

              {testResult && (
                <div
                  className={`mt-4 flex items-start gap-2.5 rounded-xl p-4 text-sm ${
                    testResult.ok ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-700'
                  }`}
                >
                  {testResult.ok
                    ? <FiCheckCircle className="mt-0.5 h-5 w-5 flex-shrink-0" />
                    : <FiAlertCircle className="mt-0.5 h-5 w-5 flex-shrink-0" />}
                  <div>
                    <div className="font-bold">{testResult.ok ? 'Success' : 'SMTP Error'}</div>
                    <div className="mt-0.5 break-all">{testResult.message}</div>
                  </div>
                </div>
              )}
            </div>
          </form>
        )
      )}
    </AdminShell>
  )
}
