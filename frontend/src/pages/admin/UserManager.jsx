import { useState, useEffect, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  FiUsers, FiUserPlus, FiEdit3, FiTrash2, FiSlash, FiCheckCircle,
  FiAlertTriangle, FiSearch, FiFilter, FiLock, FiMail, FiUser,
  FiShield, FiX, FiClock, FiCheck, FiKey,
} from 'react-icons/fi'
import toast from 'react-hot-toast'
import AdminShell from '../../components/AdminShell'
import Loader from '../../components/Loader'
import { adminApi } from '../../api/client'
import { useAuth } from '../../context/AuthContext'

const EMPTY_FORM = {
  name: '',
  username: '',
  email: '',
  password: '',
  role: 'staff',
  status: 'active',
}

export default function AdminUserManager() {
  const { user: currentUser, isAdmin } = useAuth()
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)

  // Filtering & Search
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')

  // Modals & Forms
  const [modalMode, setModalMode] = useState(null) // null | 'new' | 'edit'
  const [editingUser, setEditingUser] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [saving, setSaving] = useState(false)

  // Ban Modal
  const [banTarget, setBanTarget] = useState(null)
  const [banReason, setBanReason] = useState('')
  const [banning, setBanning] = useState(false)

  // Delete Modal
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  // Fetch Users
  const fetchUsers = async () => {
    setLoading(true)
    try {
      const { data } = await adminApi.listUsers({ per_page: 100 })
      // Laravel pagination returns data.data
      setUsers(data.data || data || [])
    } catch (err) {
      toast.error('Failed to load user accounts.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (isAdmin) {
      fetchUsers()
    } else {
      setLoading(false)
    }
  }, [isAdmin])

  if (!isAdmin) {
    return (
      <AdminShell title="User Management" subtitle="Administrator privileges required">
        <div className="rounded-2xl border border-rose-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-100 text-rose-700">
            <FiShield className="h-6 w-6" />
          </div>
          <h3 className="mt-4 text-lg font-bold text-slate-900">Access Restricted</h3>
          <p className="mt-2 text-sm text-slate-600">Only administrators have permission to view and manage team accounts.</p>
        </div>
      </AdminShell>
    )
  }

  // Filtered List
  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      const q = search.trim().toLowerCase()
      const matchSearch =
        !q ||
        u.name?.toLowerCase().includes(q) ||
        u.username?.toLowerCase().includes(q) ||
        u.email?.toLowerCase().includes(q)

      const matchRole = roleFilter === 'all' || u.role === roleFilter
      const matchStatus = statusFilter === 'all' || u.status === statusFilter

      return matchSearch && matchRole && matchStatus
    })
  }, [users, search, roleFilter, statusFilter])

  // Aggregate Stats
  const stats = useMemo(() => {
    const total = users.length
    const active = users.filter((u) => u.status === 'active').length
    const banned = users.filter((u) => u.status === 'banned').length
    const admins = users.filter((u) => u.role === 'admin').length
    return { total, active, banned, admins }
  }, [users])

  // Open Create Modal
  const handleOpenCreate = () => {
    setEditingUser(null)
    setForm(EMPTY_FORM)
    setModalMode('new')
  }

  // Open Edit Modal
  const handleOpenEdit = (user) => {
    setEditingUser(user)
    setForm({
      name: user.name || '',
      username: user.username || '',
      email: user.email || '',
      password: '', // blank means keep current password
      role: user.role || 'staff',
      status: user.status || 'active',
    })
    setModalMode('edit')
  }

  // Close User Form Modal
  const handleCloseModal = () => {
    setModalMode(null)
    setEditingUser(null)
    setForm(EMPTY_FORM)
  }

  // Save User (Create or Update)
  const handleSaveUser = async (e) => {
    e.preventDefault()
    setSaving(true)

    try {
      const payload = {
        name: form.name.trim(),
        username: form.username.trim(),
        email: form.email.trim(),
        role: form.role,
        status: form.status,
      }
      if (form.password) {
        payload.password = form.password
      }

      if (modalMode === 'new') {
        if (!form.password) {
          toast.error('Password is required for new accounts.')
          setSaving(false)
          return
        }
        const { data } = await adminApi.createUser(payload)
        toast.success(data.message || 'User created successfully!')
      } else {
        const { data } = await adminApi.updateUser(editingUser.id, payload)
        toast.success(data.message || 'User updated successfully!')
      }

      handleCloseModal()
      fetchUsers()
    } catch (err) {
      const errors = err?.response?.data?.errors
      if (errors) {
        const first = Object.values(errors)[0]
        toast.error(Array.isArray(first) ? first[0] : first)
      } else {
        toast.error(err?.response?.data?.message || 'Failed to save user.')
      }
    } finally {
      setSaving(false)
    }
  }

  // Open Ban Modal or Direct Unban
  const handleToggleBanClick = (user) => {
    if (user.id === currentUser?.id) {
      toast.error('You cannot ban your own account.')
      return
    }

    if (user.status === 'banned') {
      // Unban immediately
      handleConfirmUnban(user)
    } else {
      // Open modal to enter optional reason
      setBanTarget(user)
      setBanReason('')
    }
  }

  const handleConfirmBan = async () => {
    if (!banTarget) return
    setBanning(true)
    try {
      const { data } = await adminApi.toggleBanUser(banTarget.id, banReason.trim())
      toast.success(data.message || `User @${banTarget.username || banTarget.name} has been banned.`)
      setBanTarget(null)
      fetchUsers()
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to ban user.')
    } finally {
      setBanning(false)
    }
  }

  const handleConfirmUnban = async (user) => {
    try {
      const { data } = await adminApi.toggleBanUser(user.id)
      toast.success(data.message || `User @${user.username || user.name} is now active.`)
      fetchUsers()
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to unban user.')
    }
  }

  // Open Delete Confirmation
  const handleDeleteClick = (user) => {
    if (user.id === currentUser?.id) {
      toast.error('You cannot delete your own account.')
      return
    }
    setDeleteTarget(user)
  }

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      const { data } = await adminApi.deleteUser(deleteTarget.id)
      toast.success(data.message || 'User deleted successfully.')
      setDeleteTarget(null)
      fetchUsers()
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to delete user.')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <AdminShell
      title="User Management"
      subtitle="Manage system administrators, staff access, user credentials, and security permissions."
      action={
        <button
          onClick={handleOpenCreate}
          className="flex items-center gap-2 rounded-xl bg-gigar-red px-4 py-2.5 text-sm font-bold text-white shadow-gigar-glow transition hover:bg-gigar-redHover"
        >
          <FiUserPlus className="h-4 w-4" /> Add User
        </button>
      }
    >
      {/* Aggregate Stats Cards */}
      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Total Users</span>
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
              <FiUsers className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-2 text-2xl font-black text-slate-900">{stats.total}</div>
        </div>

        <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/50 p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-emerald-700">
            <span>Active</span>
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
              <FiCheckCircle className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-2 text-2xl font-black text-emerald-900">{stats.active}</div>
        </div>

        <div className="rounded-2xl border border-rose-200/80 bg-rose-50/50 p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-rose-700">
            <span>Banned / Suspended</span>
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-rose-100 text-rose-700">
              <FiSlash className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-2 text-2xl font-black text-rose-900">{stats.banned}</div>
        </div>

        <div className="rounded-2xl border border-amber-200/80 bg-amber-50/50 p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-amber-700">
            <span>Administrators</span>
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-100 text-amber-700">
              <FiShield className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-2 text-2xl font-black text-amber-900">{stats.admins}</div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm md:flex-row md:items-center md:justify-between">
        <div className="relative flex-1">
          <FiSearch className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, @username, or email..."
            className="w-full rounded-xl border border-slate-300 bg-slate-50 pl-10 pr-4 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-gigar-red focus:bg-white focus:outline-none focus:ring-2 focus:ring-gigar-red/20"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Role Filter */}
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 focus:border-gigar-red focus:bg-white focus:outline-none"
          >
            <option value="all">All Roles</option>
            <option value="admin">Admin</option>
            <option value="staff">Staff</option>
            <option value="guest">Guest</option>
          </select>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 focus:border-gigar-red focus:bg-white focus:outline-none"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active Only</option>
            <option value="banned">Banned Only</option>
          </select>

          {(search || roleFilter !== 'all' || statusFilter !== 'all') && (
            <button
              onClick={() => {
                setSearch('')
                setRoleFilter('all')
                setStatusFilter('all')
              }}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 transition"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Users Table */}
      {loading ? (
        <Loader label="Loading users..." />
      ) : filteredUsers.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
            <FiUsers className="h-7 w-7" />
          </div>
          <h3 className="mt-4 text-base font-bold text-slate-900">No users found</h3>
          <p className="mt-1 text-xs text-slate-500">
            {search || roleFilter !== 'all' || statusFilter !== 'all'
              ? 'Try adjusting your search criteria or filters.'
              : 'Get started by creating your first team member or admin account.'}
          </p>
          <button
            onClick={handleOpenCreate}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-gigar-red px-4 py-2 text-xs font-bold text-white shadow-gigar-glow hover:bg-gigar-redHover"
          >
            <FiUserPlus className="h-3.5 w-3.5" /> Add New User
          </button>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-700">
              <thead className="border-b border-slate-200 bg-slate-50/75 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">User</th>
                  <th className="px-4 py-3.5">Username</th>
                  <th className="px-4 py-3.5">Role</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5">Created</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredUsers.map((u) => {
                  const isSelf = u.id === currentUser?.id
                  const isBanned = u.status === 'banned'
                  const initials = (u.name || u.username || 'U')
                    .split(' ')
                    .map((n) => n[0])
                    .join('')
                    .slice(0, 2)
                    .toUpperCase()

                  return (
                    <tr
                      key={u.id}
                      className={`transition-colors hover:bg-slate-50/70 ${
                        isBanned ? 'bg-rose-50/30' : ''
                      }`}
                    >
                      {/* Name & Email */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div
                            className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl text-xs font-extrabold ${
                              u.role === 'admin'
                                ? 'bg-amber-100 text-amber-900'
                                : 'bg-slate-200 text-slate-800'
                            }`}
                          >
                            {initials}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-slate-900">{u.name}</span>
                              {isSelf && (
                                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                                  You
                                </span>
                              )}
                            </div>
                            <span className="block text-xs text-slate-500">{u.email}</span>
                          </div>
                        </div>
                      </td>

                      {/* Username */}
                      <td className="px-4 py-4">
                        <code className="rounded-lg bg-slate-100 px-2 py-1 font-mono text-xs font-bold text-slate-800">
                          @{u.username || '—'}
                        </code>
                      </td>

                      {/* Role Badge */}
                      <td className="px-4 py-4">
                        {u.role === 'admin' ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-800 ring-1 ring-amber-200">
                            <FiShield className="h-3 w-3" /> Admin
                          </span>
                        ) : u.role === 'staff' ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2.5 py-1 text-xs font-bold text-sky-800 ring-1 ring-sky-200">
                            Staff
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                            Guest
                          </span>
                        )}
                      </td>

                      {/* Status Badge */}
                      <td className="px-4 py-4">
                        {isBanned ? (
                          <div className="group relative inline-block">
                            <span className="inline-flex cursor-help items-center gap-1.5 rounded-full bg-rose-50 px-2.5 py-1 text-xs font-bold text-rose-700 ring-1 ring-rose-200">
                              <span className="h-1.5 w-1.5 rounded-full bg-rose-600" />
                              Banned
                            </span>
                            {u.ban_reason && (
                              <div className="pointer-events-none absolute bottom-full left-0 z-20 mb-1.5 hidden w-48 rounded-lg bg-slate-900 p-2 text-[11px] font-normal text-white shadow-xl group-hover:block">
                                <span className="font-bold text-rose-400">Reason: </span>
                                {u.ban_reason}
                              </div>
                            )}
                          </div>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            Active
                          </span>
                        )}
                      </td>

                      {/* Created Date */}
                      <td className="px-4 py-4 text-xs text-slate-500">
                        {u.created_at ? new Date(u.created_at).toLocaleDateString() : '—'}
                      </td>

                      {/* Actions */}
                      <td className="px-5 py-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Edit Button */}
                          <button
                            onClick={() => handleOpenEdit(u)}
                            title="Edit User"
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
                          >
                            <FiEdit3 className="h-4 w-4" />
                          </button>

                          {/* Ban / Unban Button */}
                          <button
                            onClick={() => handleToggleBanClick(u)}
                            disabled={isSelf}
                            title={
                              isSelf
                                ? 'You cannot ban your own account'
                                : isBanned
                                ? 'Unban User'
                                : 'Ban / Suspend User'
                            }
                            className={`flex h-8 w-8 items-center justify-center rounded-lg border transition ${
                              isSelf
                                ? 'cursor-not-allowed border-slate-200 bg-slate-50 text-slate-300'
                                : isBanned
                                ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                : 'border-rose-200 bg-white text-rose-600 hover:bg-rose-50'
                            }`}
                          >
                            {isBanned ? (
                              <FiCheck className="h-4 w-4" />
                            ) : (
                              <FiSlash className="h-4 w-4" />
                            )}
                          </button>

                          {/* Delete Button */}
                          <button
                            onClick={() => handleDeleteClick(u)}
                            disabled={isSelf}
                            title={isSelf ? 'You cannot delete your own account' : 'Delete User'}
                            className={`flex h-8 w-8 items-center justify-center rounded-lg border transition ${
                              isSelf
                                ? 'cursor-not-allowed border-slate-200 bg-slate-50 text-slate-300'
                                : 'border-slate-200 bg-white text-rose-600 hover:bg-rose-50 hover:border-rose-200'
                            }`}
                          >
                            <FiTrash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* =========================================================================
          CREATE / EDIT USER MODAL
         ========================================================================= */}
      <AnimatePresence>
        {modalMode && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={handleCloseModal}
              className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 16 }}
              className="relative w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl sm:p-8"
            >
              <div className="mb-6 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-red-50 text-gigar-red">
                    {modalMode === 'new' ? (
                      <FiUserPlus className="h-5 w-5" />
                    ) : (
                      <FiEdit3 className="h-5 w-5" />
                    )}
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-slate-900">
                      {modalMode === 'new' ? 'Add New User' : `Edit User: ${editingUser?.name}`}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {modalMode === 'new'
                        ? 'Fill in the information to grant account access'
                        : 'Update credentials, roles, or permissions'}
                    </p>
                  </div>
                </div>
                <button
                  onClick={handleCloseModal}
                  className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                >
                  <FiX className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleSaveUser} className="space-y-4">
                {/* Full Name */}
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-700">
                    Full Name <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <FiUser className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                      placeholder="e.g. Solomon Kebede"
                      className="w-full rounded-xl border border-slate-300 bg-slate-50 pl-10 pr-4 py-2.5 text-sm text-slate-900 focus:border-gigar-red focus:bg-white focus:outline-none focus:ring-2 focus:ring-gigar-red/20"
                    />
                  </div>
                </div>

                {/* Username */}
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-700">
                    Username <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 font-mono font-bold text-slate-400">
                      @
                    </span>
                    <input
                      type="text"
                      required
                      value={form.username}
                      onChange={(e) =>
                        setForm((f) => ({
                          ...f,
                          username: e.target.value.toLowerCase().replace(/[^a-z0-9_.-]/g, ''),
                        }))
                      }
                      placeholder="solomon"
                      className="w-full rounded-xl border border-slate-300 bg-slate-50 pl-10 pr-4 py-2.5 text-sm font-medium text-slate-900 focus:border-gigar-red focus:bg-white focus:outline-none focus:ring-2 focus:ring-gigar-red/20"
                    />
                  </div>
                  <span className="mt-1 block text-[11px] text-slate-400">
                    Lowercase letters, numbers, hyphens, and underscores only.
                  </span>
                </div>

                {/* Email */}
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-700">
                    Email Address <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <FiMail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                      placeholder="solomon@gigartrading.com"
                      className="w-full rounded-xl border border-slate-300 bg-slate-50 pl-10 pr-4 py-2.5 text-sm text-slate-900 focus:border-gigar-red focus:bg-white focus:outline-none focus:ring-2 focus:ring-gigar-red/20"
                    />
                  </div>
                </div>

                {/* Password */}
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-700">
                    Password {modalMode === 'new' ? <span className="text-rose-500">*</span> : <span className="text-slate-400 font-normal">(Leave blank to keep unchanged)</span>}
                  </label>
                  <div className="relative">
                    <FiLock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="password"
                      required={modalMode === 'new'}
                      minLength={8}
                      value={form.password}
                      onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                      placeholder={modalMode === 'new' ? 'Minimum 8 characters' : '••••••••'}
                      className="w-full rounded-xl border border-slate-300 bg-slate-50 pl-10 pr-4 py-2.5 text-sm text-slate-900 focus:border-gigar-red focus:bg-white focus:outline-none focus:ring-2 focus:ring-gigar-red/20"
                    />
                  </div>
                </div>

                {/* Role and Status Grid */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-700">Role</label>
                    <select
                      value={form.role}
                      onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
                      className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm font-semibold text-slate-900 focus:border-gigar-red focus:bg-white focus:outline-none"
                    >
                      <option value="admin">Administrator</option>
                      <option value="staff">Staff Member</option>
                      <option value="guest">Guest</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-700">Status</label>
                    <select
                      value={form.status}
                      onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
                      className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm font-semibold text-slate-900 focus:border-gigar-red focus:bg-white focus:outline-none"
                    >
                      <option value="active">Active</option>
                      <option value="banned">Banned</option>
                    </select>
                  </div>
                </div>

                {/* Form Buttons */}
                <div className="mt-6 flex items-center justify-end gap-3 pt-3">
                  <button
                    type="button"
                    onClick={handleCloseModal}
                    className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex items-center gap-2 rounded-xl bg-gigar-red px-5 py-2.5 text-sm font-bold text-white shadow-gigar-glow hover:bg-gigar-redHover disabled:opacity-60"
                  >
                    {saving ? 'Saving…' : modalMode === 'new' ? 'Create User' : 'Save Changes'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* =========================================================================
          BAN USER MODAL
         ========================================================================= */}
      <AnimatePresence>
        {banTarget && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setBanTarget(null)}
              className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-md rounded-3xl border border-rose-200 bg-white p-6 shadow-2xl"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-100 text-rose-700">
                <FiSlash className="h-6 w-6" />
              </div>
              <h3 className="mt-4 text-lg font-bold text-slate-900">
                Ban User @{banTarget.username || banTarget.name}?
              </h3>
              <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                Banning this account will immediately revoke all active sessions and tokens, preventing the user from signing in.
              </p>

              <div className="mt-4">
                <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-700">
                  Reason for ban (Optional)
                </label>
                <textarea
                  rows={3}
                  value={banReason}
                  onChange={(e) => setBanReason(e.target.value)}
                  placeholder="e.g. Account suspended due to policy violation or security audit"
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 p-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-rose-500 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="mt-6 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setBanTarget(null)}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={banning}
                  onClick={handleConfirmBan}
                  className="flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white shadow hover:bg-rose-700 disabled:opacity-60"
                >
                  {banning ? 'Banning…' : 'Confirm & Ban'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* =========================================================================
          DELETE USER MODAL
         ========================================================================= */}
      <AnimatePresence>
        {deleteTarget && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDeleteTarget(null)}
              className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-md rounded-3xl border border-rose-200 bg-white p-6 shadow-2xl"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-100 text-rose-700">
                <FiAlertTriangle className="h-6 w-6" />
              </div>
              <h3 className="mt-4 text-lg font-bold text-slate-900">
                Delete User {deleteTarget.name}?
              </h3>
              <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                Are you sure you want to delete user <code className="font-mono font-bold text-slate-800">@{deleteTarget.username}</code> ({deleteTarget.email})? This action cannot be undone.
              </p>

              <div className="mt-6 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setDeleteTarget(null)}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={deleting}
                  onClick={handleConfirmDelete}
                  className="flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white shadow hover:bg-rose-700 disabled:opacity-60"
                >
                  {deleting ? 'Deleting…' : 'Delete Permanently'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </AdminShell>
  )
}
