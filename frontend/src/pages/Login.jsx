import { useState } from 'react'
import { Link, useNavigate, useLocation, Navigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  FiUser, FiMail, FiLock, FiEye, FiEyeOff, FiShield,
  FiArrowRight, FiArrowLeft, FiKey, FiCheckCircle, FiRefreshCw,
} from 'react-icons/fi'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'
import { authApi } from '../api/client'
import Loader from '../components/Loader'

export default function Login() {
  const { login, canAccessAdmin, loading } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from || '/admin'

  // Mode: 'login' | 'forgot' | 'reset'
  const [mode, setMode] = useState('login')

  // Login form with username & password
  const [form, setForm] = useState({ username: 'admin', password: '' })
  const [showPass, setShowPass] = useState(false)
  const [busy, setBusy] = useState(false)

  // Forgot / Reset password state
  const [forgotAccount, setForgotAccount]       = useState('admin')
  const [verifiedEmail, setVerifiedEmail]       = useState('')
  const [targetUsername, setTargetUsername]     = useState('admin')
  const [resetCode, setResetCode]               = useState('')
  const [newPassword, setNewPassword]           = useState('')
  const [confirmPassword, setConfirmPassword]   = useState('')
  const [showNewPass, setShowNewPass]           = useState(false)
  const [showConfirmPass, setShowConfirmPass]   = useState(false)
  const [devCode, setDevCode]                   = useState(null)

  if (loading) return <Loader fullscreen label="Loading…" />
  if (canAccessAdmin) return <Navigate to="/admin" replace />

  // Handle standard login
  const submitLogin = async (e) => {
    e.preventDefault()
    setBusy(true)
    try {
      const data = await login(form.username.trim(), form.password)
      toast.success(`Welcome back, ${data.user.name}!`)
      navigate(from, { replace: true })
    } catch (err) {
      const msg = err?.response?.data?.message
        || err?.response?.data?.errors?.username?.[0]
        || err?.response?.data?.errors?.email?.[0]
        || 'Invalid credentials. Please try again.'
      toast.error(msg)
    } finally {
      setBusy(false)
    }
  }

  // Handle step 1: request reset verification code
  const submitForgot = async (e) => {
    e.preventDefault()
    setBusy(true)
    try {
      const identifier = (forgotAccount || form.username || '').trim()
      if (!identifier) {
        toast.error('Please enter your username or registered email address.')
        return
      }
      const { data } = await authApi.forgotPassword(identifier)
      toast.success(data.message || 'Verification code sent!')
      setVerifiedEmail(data.email || identifier)
      setTargetUsername(data.username || identifier)
      if (data.code) {
        setDevCode(data.code)
        setResetCode(data.code) // auto-fill so test/reset is effortless in dev/demo mode
      }
      setMode('reset')
    } catch (err) {
      const msg = err?.response?.data?.message
        || err?.response?.data?.errors?.email?.[0]
        || 'Could not send verification code. Please check your username/email.'
      toast.error(msg)
    } finally {
      setBusy(false)
    }
  }

  // Handle step 2: verify code and set new password
  const submitReset = async (e) => {
    e.preventDefault()
    if (!resetCode.trim()) {
      toast.error('Please enter the 6-digit verification code.')
      return
    }
    if (newPassword.length < 8) {
      toast.error('New password must be at least 8 characters long.')
      return
    }
    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match.')
      return
    }
    setBusy(true)
    try {
      const identifier = verifiedEmail || forgotAccount || form.username
      const { data } = await authApi.resetPassword({
        email: identifier,
        code: resetCode.trim(),
        password: newPassword,
        password_confirmation: confirmPassword,
      })
      toast.success(data.message || 'Password has been reset!')

      const loginIdentifier = data.username || targetUsername || identifier

      // Automatically log the user in immediately
      try {
        const loginData = await login(loginIdentifier, newPassword)
        toast.success(`Welcome back, ${loginData.user.name}!`)
        navigate(from, { replace: true })
        return
      } catch (_) {
        // Fallback: fill password into login form and let them click sign-in
        setForm({ username: loginIdentifier, password: newPassword })
        setMode('login')
      }
    } catch (err) {
      const msg = err?.response?.data?.message
        || err?.response?.data?.errors?.code?.[0]
        || err?.response?.data?.errors?.password?.[0]
        || 'Failed to reset password. Please verify your code.'
      toast.error(msg)
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="relative flex min-h-screen flex-col items-center justify-center bg-[#F3F4F6] px-4 py-12 text-slate-800">
      {/* Centered Container */}
      <div className="relative w-full max-w-md">
        {/* Brand Logo & Title */}
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mb-8 flex flex-col items-center text-center"
        >
          <Link to="/" className="inline-block transition-transform hover:scale-105" title="Go to Home">
            <img src="/logo.png" alt="Gigar Trading" className="h-16 w-auto" />
          </Link>
          <span className="mt-3 inline-block text-xs font-bold uppercase tracking-[0.2em] text-slate-500">
            Administrative Portal
          </span>
        </motion.div>

        {/* Card with Animated Transition between Modes */}
        <AnimatePresence mode="wait">
          {mode === 'login' && (
            <motion.div
              key="mode-login"
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 16 }}
              transition={{ duration: 0.3 }}
              className="rounded-3xl border border-slate-200/90 bg-white p-8 shadow-xl sm:p-9"
            >
              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-gigar-redHover ring-1 ring-red-100">
                  <FiShield className="h-6 w-6" />
                </div>
                <div>
                  <h2 className="font-display text-2xl font-extrabold text-slate-900">Admin Login</h2>
                  <p className="text-xs font-medium text-slate-500">Authorized personnel only</p>
                </div>
              </div>

              <form onSubmit={submitLogin} className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-700">Username</label>
                  <div className="relative">
                    <FiUser className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      required
                      autoFocus
                      value={form.username}
                      onChange={(e) => setForm((f) => ({ ...f, username: e.target.value }))}
                      placeholder="admin"
                      className="w-full rounded-xl border border-slate-300 bg-slate-50 px-10 py-3 text-sm font-medium text-slate-900 placeholder:text-slate-400 transition-all focus:border-gigar-redHover focus:bg-white focus:outline-none focus:ring-2 focus:ring-gigar-redHover/20"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-700">Password</label>
                  <div className="relative">
                    <FiLock className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                    <input
                      type={showPass ? 'text' : 'password'}
                      required
                      value={form.password}
                      onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                      placeholder="••••••••"
                      className="w-full rounded-xl border border-slate-300 bg-slate-50 px-10 py-3 text-sm font-medium text-slate-900 placeholder:text-slate-400 transition-all focus:border-gigar-redHover focus:bg-white focus:outline-none focus:ring-2 focus:ring-gigar-redHover/20"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass((v) => !v)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-slate-700"
                    >
                      {showPass ? <FiEyeOff className="h-5 w-5" /> : <FiEye className="h-5 w-5" />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <label className="flex items-center gap-2 font-medium text-slate-600 cursor-pointer">
                    <input type="checkbox" defaultChecked className="h-4 w-4 rounded border-slate-300 text-gigar-redHover focus:ring-gigar-redHover" />
                    Remember me
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setForgotAccount(form.username || 'admin')
                      setMode('forgot')
                    }}
                    className="font-semibold text-gigar-redHover hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={busy}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gigar-navy py-3 text-sm font-bold text-white shadow-md transition hover:bg-gigar-navyDark disabled:opacity-70"
                >
                  {busy ? 'Signing in…' : <>Sign in <FiArrowRight className="h-4 w-4" /></>}
                </button>
              </form>


            </motion.div>
          )}

          {mode === 'forgot' && (
            <motion.div
              key="mode-forgot"
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.3 }}
              className="rounded-3xl border border-slate-200/90 bg-white p-8 shadow-xl sm:p-9"
            >
              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-700 ring-1 ring-amber-100">
                  <FiKey className="h-6 w-6" />
                </div>
                <div>
                  <h2 className="font-display text-2xl font-extrabold text-slate-900">Reset Password</h2>
                  <p className="text-xs font-medium text-slate-500">Step 1 of 2: Request verification code</p>
                </div>
              </div>

              <p className="mb-5 text-sm text-slate-600 leading-relaxed">
                Enter your account username or registered email below. We'll send a 6-digit verification code to reset your password.
              </p>

              <form onSubmit={submitForgot} className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-700">Username or Email</label>
                  <div className="relative">
                    <FiUser className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      required
                      value={forgotAccount}
                      onChange={(e) => setForgotAccount(e.target.value)}
                      placeholder="e.g. admin or info@gigartrading.com"
                      className="w-full rounded-xl border border-slate-300 bg-slate-50 px-10 py-3 text-sm font-medium text-slate-900 placeholder:text-slate-400 transition-all focus:border-gigar-redHover focus:bg-white focus:outline-none focus:ring-2 focus:ring-gigar-redHover/20"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={busy}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gigar-navy py-3 text-sm font-bold text-white shadow-md transition hover:bg-gigar-navyDark disabled:opacity-70"
                >
                  {busy ? 'Sending code…' : <>Send Verification Code <FiArrowRight className="h-4 w-4" /></>}
                </button>

                <div className="pt-2 text-center">
                  <button
                    type="button"
                    onClick={() => setMode('login')}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
                  >
                    <FiArrowLeft className="h-3.5 w-3.5" /> Back to Login
                  </button>
                </div>
              </form>
            </motion.div>
          )}

          {mode === 'reset' && (
            <motion.div
              key="mode-reset"
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.3 }}
              className="rounded-3xl border border-slate-200/90 bg-white p-8 shadow-xl sm:p-9"
            >
              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100">
                  <FiCheckCircle className="h-6 w-6" />
                </div>
                <div>
                  <h2 className="font-display text-2xl font-extrabold text-slate-900">Set New Password</h2>
                  <p className="text-xs font-medium text-slate-500">Step 2 of 2: Verify code & update password</p>
                </div>
              </div>

              {devCode && (
                <div className="mb-5 flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50/90 p-3 text-xs text-emerald-900">
                  <div>
                    <span className="font-bold">Active Reset Code: </span>
                    <code className="font-mono font-extrabold text-emerald-950 text-sm ml-1">{devCode}</code>
                  </div>
                  <button
                    type="button"
                    onClick={() => setResetCode(devCode)}
                    className="rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-emerald-700 transition"
                  >
                    Auto-Fill
                  </button>
                </div>
              )}

              <form onSubmit={submitReset} className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-700">6-Digit Verification Code</label>
                  <div className="relative">
                    <FiKey className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      required
                      maxLength={6}
                      value={resetCode}
                      onChange={(e) => setResetCode(e.target.value.replace(/\D/g, ''))}
                      placeholder="123456"
                      className="w-full tracking-widest text-center font-mono text-lg font-bold rounded-xl border border-slate-300 bg-slate-50 px-10 py-3 text-slate-900 placeholder:text-slate-400 transition-all focus:border-gigar-redHover focus:bg-white focus:outline-none focus:ring-2 focus:ring-gigar-redHover/20"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-700">New Password</label>
                  <div className="relative">
                    <FiLock className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                    <input
                      type={showNewPass ? 'text' : 'password'}
                      required
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="At least 8 characters"
                      className="w-full rounded-xl border border-slate-300 bg-slate-50 px-10 py-3 text-sm font-medium text-slate-900 placeholder:text-slate-400 transition-all focus:border-gigar-redHover focus:bg-white focus:outline-none focus:ring-2 focus:ring-gigar-redHover/20"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPass((v) => !v)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-slate-700"
                    >
                      {showNewPass ? <FiEyeOff className="h-5 w-5" /> : <FiEye className="h-5 w-5" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-700">Confirm New Password</label>
                  <div className="relative">
                    <FiLock className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                    <input
                      type={showConfirmPass ? 'text' : 'password'}
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter new password"
                      className="w-full rounded-xl border border-slate-300 bg-slate-50 px-10 py-3 text-sm font-medium text-slate-900 placeholder:text-slate-400 transition-all focus:border-gigar-redHover focus:bg-white focus:outline-none focus:ring-2 focus:ring-gigar-redHover/20"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPass((v) => !v)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-slate-700"
                    >
                      {showConfirmPass ? <FiEyeOff className="h-5 w-5" /> : <FiEye className="h-5 w-5" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={busy}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white shadow-md transition hover:bg-emerald-700 disabled:opacity-70"
                >
                  {busy ? 'Updating…' : <>Reset & Sign In <FiArrowRight className="h-4 w-4" /></>}
                </button>

                <div className="pt-2 text-center">
                  <button
                    type="button"
                    onClick={() => setMode('login')}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
                  >
                    <FiArrowLeft className="h-3.5 w-3.5" /> Back to Login
                  </button>
                </div>
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Back to public site */}
        <div className="mt-8 text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 transition hover:text-gigar-redHover"
          >
            <FiArrowLeft className="h-3.5 w-3.5" /> Return to Gigar Trading Main Website
          </Link>
        </div>
      </div>
    </section>
  )
}
