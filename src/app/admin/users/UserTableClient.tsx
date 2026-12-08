'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Ban,
  Trash2,
  CheckCircle,
  Edit,
  X,
  Search,
  Plus,
  Eye,
  EyeOff,
  UserCog,
  ShieldAlert,
  GraduationCap,
  Users,
  KeyRound,
  Loader2,
} from 'lucide-react'
import {
  toggleUserBlockStatus,
  deleteUser,
  updateUserRole,
  updateCompleteUserProfile,
  createUserByAdmin,
} from './actions'
import { updateUrlQuery } from '@/lib/url-state'

export default function UserTableClient({
  users: initialUsers,
  currentAdminId,
  faculties,
  initialSearch = '',
  initialRoleFilter = 'ALL',
}: {
  users: any[]
  currentAdminId: string
  faculties: any[]
  initialSearch?: string
  initialRoleFilter?: 'ALL' | 'student' | 'faculty' | 'admin'
}) {
  const router = useRouter()
  const [users, setUsers] = useState<any[]>(initialUsers)
  const [loadingId, setLoadingId] = useState<string | null>(null)
  const [search, setSearch] = useState(initialSearch)
  const [roleFilter, setRoleFilter] = useState<'ALL' | 'student' | 'faculty' | 'admin'>(
    initialRoleFilter
  )

  // Full Profile View/Edit modal state
  const [editingUser, setEditingUser] = useState<any | null>(null)
  const [editRole, setEditRole] = useState<'student' | 'faculty' | 'admin'>('student')
  const [newPassword, setNewPassword] = useState('')
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  // Add User modal state
  const [showAddModal, setShowAddModal] = useState(false)
  const [addRole, setAddRole] = useState<'student' | 'faculty' | 'admin'>('student')
  const [addPasswordVisible, setAddPasswordVisible] = useState(false)
  const [addError, setAddError] = useState<string | null>(null)
  const [isCreating, setIsCreating] = useState(false)

  const handleRoleFilterChange = (next: 'ALL' | 'student' | 'faculty' | 'admin') => {
    setRoleFilter(next)
    updateUrlQuery({ role: next === 'ALL' ? null : next })
  }

  const handleSearchChange = (value: string) => {
    setSearch(value)
    updateUrlQuery({ search: value.trim() ? value : null })
  }

  const openProfileEditor = (user: any) => {
    setEditingUser(user)
    setEditRole(user.role || 'student')
    setNewPassword('')
    setShowNewPassword(false)
    setSaveError(null)
  }

  const handleToggleBlock = async (userId: string, currentStatus: string) => {
    setLoadingId(userId)
    try {
      await toggleUserBlockStatus(userId, currentStatus)
      setUsers((prev) =>
        prev.map((u) =>
          u._id === userId ? { ...u, status: currentStatus === 'blocked' ? 'active' : 'blocked' } : u
        )
      )
      router.refresh()
    } catch (e: any) {
      alert(e?.message || 'Error updating user status')
    }
    setLoadingId(null)
  }

  const handleDelete = async (userId: string) => {
    if (!confirm('Are you sure you want to delete this user completely?')) return
    setLoadingId(userId)
    try {
      await deleteUser(userId)
      setUsers((prev) => prev.filter((u) => u._id !== userId))
      router.refresh()
    } catch (e: any) {
      alert(e?.message || 'Error deleting user')
    }
    setLoadingId(null)
  }

  const handleRoleChange = async (userId: string, newRole: string) => {
    setLoadingId(userId)
    try {
      await updateUserRole(userId, newRole)
      setUsers((prev) =>
        prev.map((u) =>
          u._id === userId
            ? { ...u, role: newRole, originalRole: u.originalRole || u.role }
            : u
        )
      )
      router.refresh()
    } catch (e: any) {
      alert(e?.message || 'Error updating role')
    }
    setLoadingId(null)
  }

  const handleUpdateCompleteProfile = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!editingUser) return
    setSaveError(null)
    setIsSaving(true)

    const formData = new FormData(e.currentTarget)
    const payload = {
      name: formData.get('name'),
      email: formData.get('email'),
      mobile: formData.get('mobile'),
      role: editRole,
      status: formData.get('status'),
      profilePhoto: formData.get('profilePhoto'),
      needsPasswordChange: formData.get('needsPasswordChange') === 'on',
      newPassword,
      studentId: formData.get('studentId'),
      section: formData.get('section'),
      batch: formData.get('batch'),
      feesStatus: formData.get('feesStatus'),
      feesAmount: Number(formData.get('feesAmount') || 0),
      assignedFacultyId: formData.get('assignedFacultyId') || null,
      facultyId: formData.get('facultyId'),
      adminId: formData.get('adminId'),
      sectionsTaught: formData.get('sectionsTaught'),
      batchesTaught: formData.get('batchesTaught'),
      subjectsTaught: formData.get('subjectsTaught'),
      strictProctoring: formData.get('strictProctoring') === 'on',
      maxTabSwitches: Number(formData.get('maxTabSwitches') || 3),
      showResultsImmediately: formData.get('showResultsImmediately') === 'on',
      allowDirectMessaging: formData.get('allowDirectMessaging') === 'on',
    }

    try {
      const res = await updateCompleteUserProfile(editingUser._id, payload)
      if (res.error || !res.user) {
        setSaveError(res.error || 'Error updating profile')
      } else {
        setUsers((prev) => prev.map((u) => (u._id === editingUser._id ? res.user : u)))
        setEditingUser(null)
        router.refresh()
      }
    } catch (err: any) {
      setSaveError(err?.message || 'Failed to save changes.')
    } finally {
      setIsSaving(false)
    }
  }

  const handleAddUser = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setAddError(null)
    setIsCreating(true)
    const formData = new FormData(e.currentTarget)

    try {
      const res = await createUserByAdmin({
        name: formData.get('name'),
        email: formData.get('email'),
        mobile: formData.get('mobile'),
        password: formData.get('password'),
        role: addRole,
        studentId: formData.get('studentId'),
        facultyId: formData.get('facultyId'),
        adminId: formData.get('adminId'),
        section: formData.get('section'),
        batch: formData.get('batch'),
        sectionsTaught: formData.get('sectionsTaught'),
        batchesTaught: formData.get('batchesTaught'),
        subjectsTaught: formData.get('subjectsTaught'),
      })

      if (res.error || !res.user) {
        setAddError(res.error || 'Failed to create user.')
      } else {
        setUsers((prev) => [res.user, ...prev])
        setShowAddModal(false)
        router.refresh()
      }
    } catch (err: any) {
      setAddError(err?.message || 'Failed to create user.')
    } finally {
      setIsCreating(false)
    }
  }

  const filteredUsers = users.filter((u) => {
    const matchesRole = roleFilter === 'ALL' || u.role === roleFilter
    const q = search.trim().toLowerCase()
    if (!q) return matchesRole

    const haystack = [
      u.name,
      u.email,
      u.mobile,
      u.studentId,
      u.facultyId,
      u.adminId,
      u.section,
      u.batch,
      ...(u.sectionsTaught || []),
      ...(u.batchesTaught || []),
      ...(u.subjectsTaught || []),
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase()

    return matchesRole && haystack.includes(q)
  })

  const counts = {
    ALL: users.length,
    student: users.filter((u) => u.role === 'student').length,
    faculty: users.filter((u) => u.role === 'faculty').length,
    admin: users.filter((u) => u.role === 'admin').length,
  }

  return (
    <div className="relative min-h-[420px]">
      {/* Toolbar */}
      <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800/60 flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-slate-50/50 dark:bg-slate-900/30">
        <div className="flex flex-wrap gap-1.5 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl w-full lg:w-fit">
          {(['ALL', 'student', 'faculty', 'admin'] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => handleRoleFilterChange(r)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                roleFilter === r
                  ? 'bg-white dark:bg-slate-900 text-indigo-600 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {r === 'ALL'
                ? `All (${counts.ALL})`
                : r === 'student'
                  ? `Students (${counts.student})`
                  : r === 'faculty'
                    ? `Faculty (${counts.faculty})`
                    : `Admins (${counts.admin})`}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 sm:w-72">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <Input
              value={search}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Search name, email, STU/FAC ID..."
              className="pl-9 bg-white dark:bg-slate-900"
            />
          </div>
          <Button
            type="button"
            onClick={() => {
              setAddError(null)
              setAddRole('student')
              setAddPasswordVisible(false)
              setShowAddModal(true)
            }}
            className="bg-indigo-600 hover:bg-indigo-700 text-white shrink-0"
          >
            <Plus className="w-4 h-4 mr-1.5" /> Add User Manually
          </Button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="text-xs text-slate-500 uppercase bg-slate-50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-800/50">
            <tr>
              <th className="px-6 py-4 font-semibold">User Details</th>
              <th className="px-6 py-4 font-semibold">Role</th>
              <th className="px-6 py-4 font-semibold">Academic / Portal Info</th>
              <th className="px-6 py-4 font-semibold">Status</th>
              <th className="px-6 py-4 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50">
            {filteredUsers.map((user: any) => {
              const isSelf = user._id === currentAdminId
              const isBlocked = user.status === 'blocked'

              return (
                <tr
                  key={user._id}
                  className={`hover:bg-slate-50 dark:hover:bg-slate-900/50 transition-colors ${
                    loadingId === user._id ? 'opacity-50 pointer-events-none' : ''
                  }`}
                >
                  <td className="px-6 py-4">
                    <div className="font-semibold text-slate-900 dark:text-white">{user.name}</div>
                    <div className="text-slate-500 text-xs mt-0.5">
                      {!user.email || user.email.includes('noemail_') ? '' : user.email}
                      {(!user.email || user.email.includes('noemail_')) && user.mobile
                        ? user.mobile
                        : user.mobile
                          ? ` | ${user.mobile}`
                          : ''}
                      {(!user.email || user.email.includes('noemail_')) && !user.mobile
                        ? 'No Contact Info'
                        : ''}
                    </div>
                    {(user.studentId || user.facultyId || user.adminId) && (
                      <div className="text-slate-400 font-mono text-xs mt-0.5">
                        ID: {user.studentId || user.facultyId || user.adminId}
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    {(() => {
                      const originalRole = user.originalRole || user.role
                      const roleChanged = user.role !== originalRole
                      return (
                        <div>
                          <select
                            disabled={isSelf}
                            value={user.role}
                            onChange={(e) => handleRoleChange(user._id, e.target.value)}
                            className={`bg-transparent border rounded text-xs px-2 py-1 outline-none focus:border-indigo-500 disabled:opacity-50 ${
                              roleChanged
                                ? 'border-indigo-300 dark:border-indigo-700 font-semibold'
                                : 'border-slate-200 dark:border-slate-700'
                            }`}
                          >
                            {(['student', 'faculty', 'admin'] as const).map((opt) => {
                              const isOrig = originalRole === opt
                              const label =
                                opt === 'student' ? 'Student' : opt === 'faculty' ? 'Faculty' : 'Admin'
                              return (
                                <option
                                  key={opt}
                                  value={opt}
                                  className={isOrig ? 'text-red-600 font-bold bg-red-50' : ''}
                                  style={
                                    isOrig
                                      ? { color: '#dc2626', fontWeight: 700, backgroundColor: '#fef2f2' }
                                      : undefined
                                  }
                                >
                                  {label}
                                  {isOrig ? ' (User Role)' : ''}
                                </option>
                              )
                            })}
                          </select>
                          {roleChanged && (
                            <div className="mt-1 text-[11px] font-semibold text-red-600 dark:text-red-400">
                              User Role: <span className="capitalize">{originalRole}</span>
                            </div>
                          )}
                        </div>
                      )
                    })()}
                  </td>
                  <td className="px-6 py-4">
                    {user.role === 'student' ? (
                      <div className="text-xs space-y-1">
                        <div>
                          <span className="text-slate-500">Sec / Batch:</span>{' '}
                          {user.section || 'N/A'}
                          {user.batch ? ` / ${user.batch}` : ''}
                        </div>
                        <div>
                          <span className="text-slate-500">Fees:</span> {user.feesStatus} (₹
                          {user.feesAmount})
                        </div>
                        {user.assignedFacultyId && (
                          <div>
                            <span className="text-slate-500">Faculty:</span>{' '}
                            {faculties.find((f) => f._id === user.assignedFacultyId)?.name || 'Assigned'}
                          </div>
                        )}
                      </div>
                    ) : user.role === 'faculty' ? (
                      <div className="text-xs space-y-1">
                        <div>
                          <span className="text-slate-500">Sections:</span>{' '}
                          {user.sectionsTaught?.length ? user.sectionsTaught.join(', ') : 'None'}
                        </div>
                        <div>
                          <span className="text-slate-500">Batches:</span>{' '}
                          {user.batchesTaught?.length ? user.batchesTaught.join(', ') : 'None'}
                        </div>
                        <div>
                          <span className="text-slate-500">Subjects:</span>{' '}
                          {user.subjectsTaught?.length ? user.subjectsTaught.join(', ') : 'None'}
                        </div>
                      </div>
                    ) : (
                      <span className="text-slate-400 text-xs">System Administrator</span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    {isBlocked ? (
                      <Badge
                        variant="outline"
                        className="bg-red-50 text-red-600 border-red-200 dark:bg-red-900/20 dark:border-red-800"
                      >
                        Blocked
                      </Badge>
                    ) : (
                      <Badge
                        variant="outline"
                        className="bg-emerald-50 text-emerald-600 border-emerald-200 dark:bg-emerald-900/20 dark:border-emerald-800"
                      >
                        Active
                      </Badge>
                    )}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="inline-flex flex-wrap justify-end gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => openProfileEditor(user)}
                        className="h-8 px-2.5 text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 dark:hover:bg-indigo-950/30"
                      >
                        <UserCog className="w-4 h-4 mr-1" />
                        Full Profile
                      </Button>
                      {!isSelf && (
                        <>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleToggleBlock(user._id, user.status)}
                            className={`h-8 px-2 ${
                              isBlocked
                                ? 'text-emerald-600 hover:text-emerald-700'
                                : 'text-amber-600 hover:text-amber-700'
                            }`}
                          >
                            {isBlocked ? (
                              <CheckCircle className="w-4 h-4 mr-1" />
                            ) : (
                              <Ban className="w-4 h-4 mr-1" />
                            )}
                            {isBlocked ? 'Unblock' : 'Block'}
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDelete(user._id)}
                            className="h-8 px-2 text-red-600 hover:text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="w-4 h-4 mr-1" />
                            Delete
                          </Button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              )
            })}
            {filteredUsers.length === 0 && (
              <tr>
                <td colSpan={5} className="px-6 py-10 text-center text-slate-500">
                  No users matched your filter/search.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Complete Profile & Full Access Editor Modal */}
      {editingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col max-h-[92vh]">
            <div className="flex justify-between items-start gap-4 p-5 border-b border-slate-100 dark:border-slate-800 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-11 h-11 rounded-xl bg-indigo-100 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 font-bold flex items-center justify-center shrink-0">
                  {editingUser.name?.charAt(0)?.toUpperCase() || 'U'}
                </div>
                <div className="min-w-0">
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white truncate">
                    Complete Profile: {editingUser.name}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Joined {new Date(editingUser.createdAt).toLocaleDateString()} &bull; Mongo ID:{' '}
                    <span className="font-mono">{editingUser._id}</span>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              key={editingUser._id}
              onSubmit={handleUpdateCompleteProfile}
              className="p-5 overflow-y-auto space-y-6"
            >
              {/* Section 1: Core Identity & Credentials */}
              <div className="space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Edit className="w-3.5 h-3.5" /> Identity, Contact &amp; Security
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                      Full Name *
                    </label>
                    <Input name="name" defaultValue={editingUser.name} required />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                      Email Address
                    </label>
                    <Input
                      name="email"
                      type="email"
                      defaultValue={editingUser.email}
                      placeholder="user@example.com"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                      Mobile Number
                    </label>
                    <Input
                      name="mobile"
                      defaultValue={editingUser.mobile}
                      placeholder="+91 9876543210"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                      Profile Photo URL
                    </label>
                    <Input
                      name="profilePhoto"
                      defaultValue={editingUser.profilePhoto}
                      placeholder="https://..."
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                      Portal Role
                    </label>
                    <select
                      name="role"
                      value={editRole}
                      disabled={editingUser._id === currentAdminId}
                      onChange={(e) => setEditRole(e.target.value as any)}
                      className="w-full h-10 border border-slate-200 dark:border-slate-700 rounded-md px-3 text-sm outline-none bg-white dark:bg-slate-800 disabled:opacity-60"
                    >
                      {(['student', 'faculty', 'admin'] as const).map((opt) => {
                        const orig = editingUser.originalRole || editingUser.role
                        const isOrig = orig === opt
                        const label =
                          opt === 'student' ? 'Student' : opt === 'faculty' ? 'Faculty' : 'Admin'
                        return (
                          <option
                            key={opt}
                            value={opt}
                            className={isOrig ? 'text-red-600 font-bold bg-red-50' : ''}
                            style={
                              isOrig
                                ? { color: '#dc2626', fontWeight: 700, backgroundColor: '#fef2f2' }
                                : undefined
                            }
                          >
                            {label}
                            {isOrig ? ' (User Role)' : ''}
                          </option>
                        )
                      })}
                    </select>
                    {(editingUser.originalRole || editingUser.role) !== editRole && (
                      <p className="text-[11px] font-semibold text-red-600 dark:text-red-400">
                        User&apos;s original role:{' '}
                        <span className="capitalize">
                          {editingUser.originalRole || editingUser.role}
                        </span>
                      </p>
                    )}
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                      Account Status
                    </label>
                    <select
                      name="status"
                      defaultValue={editingUser.status || 'active'}
                      disabled={editingUser._id === currentAdminId}
                      className="w-full h-10 border border-slate-200 dark:border-slate-700 rounded-md px-3 text-sm outline-none bg-white dark:bg-slate-800 disabled:opacity-60"
                    >
                      <option value="active">Active</option>
                      <option value="blocked">Blocked</option>
                    </select>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                      <KeyRound className="w-3.5 h-3.5 text-amber-500" />
                      Set New Password (leave blank to keep current password)
                    </label>
                    <div className="relative">
                      <Input
                        type={showNewPassword ? 'text' : 'password'}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="Enter new password (min 6 chars)"
                        className="pr-11 bg-white dark:bg-slate-900"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPassword((p) => !p)}
                        className="absolute inset-y-0 right-0 px-3 text-slate-400 hover:text-slate-600"
                      >
                        {showNewPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>
                  <label className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      name="needsPasswordChange"
                      defaultChecked={editingUser.needsPasswordChange}
                      className="rounded border-slate-300"
                    />
                    Force user to change password on next login
                  </label>
                </div>
              </div>

              {/* Section 2: Student Details */}
              {editRole === 'student' && (
                <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-blue-600 flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5" /> Student Academic &amp; Fee Details
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                        Student ID
                      </label>
                      <Input
                        name="studentId"
                        defaultValue={editingUser.studentId}
                        placeholder="e.g. STU123456"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                        Assigned Faculty
                      </label>
                      <select
                        name="assignedFacultyId"
                        defaultValue={editingUser.assignedFacultyId || ''}
                        className="w-full h-10 border border-slate-200 dark:border-slate-700 rounded-md px-3 text-sm outline-none bg-white dark:bg-slate-800"
                      >
                        <option value="">-- No Faculty Assigned --</option>
                        {faculties.map((f: any) => (
                          <option key={f._id} value={f._id}>
                            {f.name} (ID: {f.facultyId || 'N/A'})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                        Section
                      </label>
                      <Input
                        name="section"
                        defaultValue={editingUser.section}
                        placeholder="e.g. Section A"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                        Batch
                      </label>
                      <Input
                        name="batch"
                        defaultValue={editingUser.batch}
                        placeholder="e.g. Batch 2026"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                        Fees Status
                      </label>
                      <select
                        name="feesStatus"
                        defaultValue={editingUser.feesStatus || 'Pending'}
                        className="w-full h-10 border border-slate-200 dark:border-slate-700 rounded-md px-3 text-sm outline-none bg-white dark:bg-slate-800"
                      >
                        <option value="Paid">Paid</option>
                        <option value="Pending">Pending</option>
                        <option value="Overdue">Overdue</option>
                      </select>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                        Fees Amount (₹)
                      </label>
                      <Input
                        type="number"
                        name="feesAmount"
                        defaultValue={editingUser.feesAmount ?? 0}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Section 3: Faculty Details */}
              {editRole === 'faculty' && (
                <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-600 flex items-center gap-1.5">
                    <GraduationCap className="w-3.5 h-3.5" /> Faculty Teaching &amp; Proctoring Settings
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                        Faculty ID
                      </label>
                      <Input
                        name="facultyId"
                        defaultValue={editingUser.facultyId}
                        placeholder="e.g. FAC1024"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                        Max Allowed Tab Switches
                      </label>
                      <Input
                        type="number"
                        min={1}
                        name="maxTabSwitches"
                        defaultValue={editingUser.facultyPreferences?.maxTabSwitches ?? 3}
                      />
                    </div>
                    <div className="space-y-1.5 sm:col-span-2">
                      <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                        Sections Taught (comma-separated)
                      </label>
                      <Input
                        name="sectionsTaught"
                        defaultValue={(editingUser.sectionsTaught || []).join(', ')}
                        placeholder="e.g. Section A, Section B"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                        Batches Taught (comma-separated)
                      </label>
                      <Input
                        name="batchesTaught"
                        defaultValue={(editingUser.batchesTaught || []).join(', ')}
                        placeholder="e.g. Batch 1, Batch 2"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                        Subjects Taught (comma-separated)
                      </label>
                      <Input
                        name="subjectsTaught"
                        defaultValue={(editingUser.subjectsTaught || []).join(', ')}
                        placeholder="e.g. Physics, Mathematics"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                    <label className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        name="strictProctoring"
                        defaultChecked={editingUser.facultyPreferences?.strictProctoring}
                        className="rounded border-slate-300"
                      />
                      Strict Proctoring
                    </label>
                    <label className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        name="showResultsImmediately"
                        defaultChecked={editingUser.facultyPreferences?.showResultsImmediately ?? true}
                        className="rounded border-slate-300"
                      />
                      Instant Results
                    </label>
                    <label className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        name="allowDirectMessaging"
                        defaultChecked={editingUser.facultyPreferences?.allowDirectMessaging ?? true}
                        className="rounded border-slate-300"
                      />
                      Direct Messaging
                    </label>
                  </div>
                </div>
              )}

              {/* Section 4: Admin Details */}
              {editRole === 'admin' && (
                <div className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-800">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-purple-600 flex items-center gap-1.5">
                    <ShieldAlert className="w-3.5 h-3.5" /> Administrator Credentials
                  </h4>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                      Admin ID
                    </label>
                    <Input
                      name="adminId"
                      defaultValue={editingUser.adminId}
                      placeholder="e.g. ADMIN01"
                    />
                  </div>
                </div>
              )}

              {saveError && (
                <div className="text-sm text-red-600 dark:text-red-400 font-medium bg-red-50 dark:bg-red-950/40 p-3 rounded-lg border border-red-200 dark:border-red-900/50">
                  {saveError}
                </div>
              )}

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-2 shrink-0">
                <Button type="button" variant="outline" onClick={() => setEditingUser(null)}>
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isSaving}
                  className="bg-indigo-600 text-white hover:bg-indigo-700 gap-1.5"
                >
                  {isSaving && <Loader2 className="w-4 h-4 animate-spin" />}
                  {isSaving ? 'Saving Profile...' : 'Save Complete Profile'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add User Manually Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="flex justify-between items-center p-5 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-lg font-bold">Add User Manually</h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddUser} className="p-5 space-y-4 max-h-[80vh] overflow-y-auto">
              <div className="grid grid-cols-3 gap-2 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
                {(['student', 'faculty', 'admin'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setAddRole(r)}
                    className={`py-2 rounded-lg text-xs font-semibold capitalize cursor-pointer ${
                      addRole === r
                        ? 'bg-white dark:bg-slate-900 text-indigo-600 shadow-sm'
                        : 'text-slate-500'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold">Full Name *</label>
                  <Input name="name" required placeholder="John Doe" />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold">Email</label>
                  <Input name="email" type="email" placeholder="user@example.com" />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold">Mobile</label>
                  <Input name="mobile" placeholder="+91 9876543210" />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold">Password *</label>
                  <div className="relative">
                    <Input
                      name="password"
                      type={addPasswordVisible ? 'text' : 'password'}
                      required
                      minLength={6}
                      placeholder="Min 6 chars"
                      className="pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setAddPasswordVisible((p) => !p)}
                      className="absolute inset-y-0 right-0 px-2.5 text-slate-400"
                    >
                      {addPasswordVisible ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {addRole === 'student' && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">Student ID (optional)</label>
                    <Input name="studentId" placeholder="Auto if empty" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">Section</label>
                    <Input name="section" placeholder="Section A" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">Batch</label>
                    <Input name="batch" placeholder="Batch 2026" />
                  </div>
                </div>
              )}

              {addRole === 'faculty' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">Faculty ID (optional)</label>
                    <Input name="facultyId" placeholder="Auto if empty" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">Subjects (comma-separated)</label>
                    <Input name="subjectsTaught" placeholder="Physics, Math" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">Sections Taught</label>
                    <Input name="sectionsTaught" placeholder="Section A, Section B" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">Batches Taught</label>
                    <Input name="batchesTaught" placeholder="Batch 1" />
                  </div>
                </div>
              )}

              {addRole === 'admin' && (
                <div className="space-y-1">
                  <label className="text-xs font-semibold">Admin ID</label>
                  <Input name="adminId" placeholder="e.g. ADMIN02" />
                </div>
              )}

              {addError && (
                <div className="text-xs text-red-600 bg-red-50 dark:bg-red-950/40 p-2.5 rounded-lg border border-red-200">
                  {addError}
                </div>
              )}

              <div className="pt-2 flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setShowAddModal(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={isCreating} className="bg-indigo-600 text-white">
                  {isCreating ? 'Creating...' : 'Create User'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
