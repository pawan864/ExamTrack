'use client'

import { useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Ban, Trash2, CheckCircle, Edit, X } from 'lucide-react'
import { toggleUserBlockStatus, deleteUser, updateUserRole, updateStudentProfile } from './actions'

export default function UserTableClient({ users, currentAdminId, faculties }: { users: any[], currentAdminId: string, faculties: any[] }) {
  const [loadingId, setLoadingId] = useState<string | null>(null)
  const [editingStudent, setEditingStudent] = useState<any | null>(null)

  const handleToggleBlock = async (userId: string, currentStatus: string) => {
    setLoadingId(userId)
    try {
      await toggleUserBlockStatus(userId, currentStatus)
    } catch (e) {
      alert('Error updating user status')
    }
    setLoadingId(null)
  }

  const handleDelete = async (userId: string) => {
    if (!confirm('Are you sure you want to delete this user completely?')) return
    setLoadingId(userId)
    try {
      await deleteUser(userId)
    } catch (e) {
      alert('Error deleting user')
    }
    setLoadingId(null)
  }

  const handleRoleChange = async (userId: string, newRole: string) => {
    setLoadingId(userId)
    try {
      await updateUserRole(userId, newRole)
    } catch (e) {
      alert('Error updating role')
    }
    setLoadingId(null)
  }

  const handleUpdateProfile = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!editingStudent) return
    setLoadingId(editingStudent._id)
    const formData = new FormData(e.currentTarget)
    
    try {
      await updateStudentProfile(editingStudent._id, {
        name: formData.get('name'),
        mobile: formData.get('mobile'),
        feesStatus: formData.get('feesStatus'),
        feesAmount: Number(formData.get('feesAmount') || 0),
        section: formData.get('section'),
        assignedFacultyId: formData.get('assignedFacultyId') || null
      })
      setEditingStudent(null)
    } catch (e) {
      alert('Error updating profile')
    }
    setLoadingId(null)
  }

  return (
    <div className="overflow-x-auto relative min-h-[400px]">
      <table className="w-full text-sm text-left">
        <thead className="text-xs text-slate-500 uppercase bg-slate-50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-800/50">
          <tr>
            <th className="px-6 py-4 font-semibold">User Details</th>
            <th className="px-6 py-4 font-semibold">Role</th>
            <th className="px-6 py-4 font-semibold">Student Info</th>
            <th className="px-6 py-4 font-semibold">Status</th>
            <th className="px-6 py-4 font-semibold text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50">
          {users.map((user: any) => {
            const isSelf = user._id === currentAdminId
            const isBlocked = user.status === 'blocked'

            return (
              <tr key={user._id} className={`hover:bg-slate-50 dark:hover:bg-slate-900/50 transition-colors ${loadingId === user._id ? 'opacity-50 pointer-events-none' : ''}`}>
                <td className="px-6 py-4">
                  <div className="font-medium text-slate-900 dark:text-white">{user.name}</div>
                  <div className="text-slate-500 text-xs mt-0.5">
                    {(!user.email || user.email.includes('noemail_')) ? '' : user.email} 
                    {(!user.email || user.email.includes('noemail_')) && user.mobile ? user.mobile : (user.mobile ? ` | ${user.mobile}` : '')}
                    {(!user.email || user.email.includes('noemail_')) && !user.mobile ? 'No Contact Info' : ''}
                  </div>
                  {(user.facultyId || user.adminId) && (
                    <div className="text-slate-400 text-xs mt-0.5">ID: {user.facultyId || user.adminId}</div>
                  )}
                </td>
                <td className="px-6 py-4">
                  <select 
                    disabled={isSelf}
                    value={user.role}
                    onChange={(e) => handleRoleChange(user._id, e.target.value)}
                    className="bg-transparent border border-slate-200 dark:border-slate-700 rounded text-xs px-2 py-1 outline-none focus:border-indigo-500 disabled:opacity-50"
                  >
                    <option value="student">Student</option>
                    <option value="faculty">Faculty</option>
                    <option value="admin">Admin</option>
                  </select>
                </td>
                <td className="px-6 py-4">
                  {user.role === 'student' ? (
                    <div className="text-xs space-y-1">
                      <div><span className="text-slate-500">Sec:</span> {user.section || 'N/A'}</div>
                      <div><span className="text-slate-500">Fees:</span> {user.feesStatus} ({user.feesAmount})</div>
                      {user.assignedFacultyId && (
                        <div><span className="text-slate-500">Faculty:</span> {faculties.find(f => f._id === user.assignedFacultyId)?.name || 'Unknown'}</div>
                      )}
                    </div>
                  ) : (
                    <span className="text-slate-400 text-xs">-</span>
                  )}
                </td>
                <td className="px-6 py-4">
                  {isBlocked ? (
                    <Badge variant="outline" className="bg-red-50 text-red-600 border-red-200 dark:bg-red-900/20 dark:border-red-800">Blocked</Badge>
                  ) : (
                    <Badge variant="outline" className="bg-emerald-50 text-emerald-600 border-emerald-200 dark:bg-emerald-900/20 dark:border-emerald-800">Active</Badge>
                  )}
                </td>
                <td className="px-6 py-4 text-right space-x-2">
                  {user.role === 'student' && !isSelf && (
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => setEditingStudent(user)}
                      className="h-8 px-2 text-indigo-600 hover:text-indigo-700"
                    >
                      <Edit className="w-4 h-4 mr-1" />
                      Manage
                    </Button>
                  )}
                  {!isSelf && (
                    <>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => handleToggleBlock(user._id, user.status)}
                        className={`h-8 px-2 ${isBlocked ? 'text-emerald-600 hover:text-emerald-700' : 'text-amber-600 hover:text-amber-700'}`}
                      >
                        {isBlocked ? <CheckCircle className="w-4 h-4 mr-1" /> : <Ban className="w-4 h-4 mr-1" />}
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
                </td>
              </tr>
            )
          })}
          {users.length === 0 && (
            <tr>
              <td colSpan={5} className="px-6 py-8 text-center text-slate-500">No users found.</td>
            </tr>
          )}
        </tbody>
      </table>

      {/* Edit Student Modal */}
      {editingStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-xl shadow-xl overflow-hidden border border-slate-200 dark:border-slate-800">
            <div className="flex justify-between items-center p-4 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-lg font-bold">Manage Student: {editingStudent.name}</h3>
              <button onClick={() => setEditingStudent(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleUpdateProfile} className="p-4 space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-semibold">Name</label>
                <Input name="name" defaultValue={editingStudent.name} required />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold">Mobile Number</label>
                <Input name="mobile" defaultValue={editingStudent.mobile} placeholder="e.g. +91 9876543210" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-semibold">Fees Status</label>
                  <select name="feesStatus" defaultValue={editingStudent.feesStatus} className="w-full border border-slate-200 rounded-md p-2 text-sm outline-none dark:bg-slate-800 dark:border-slate-700">
                    <option value="Paid">Paid</option>
                    <option value="Pending">Pending</option>
                    <option value="Overdue">Overdue</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold">Fees Amount (₹)</label>
                  <Input type="number" name="feesAmount" defaultValue={editingStudent.feesAmount} />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold">Section / Batch</label>
                <Input name="section" defaultValue={editingStudent.section} placeholder="e.g. Section A" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold">Assigned Faculty</label>
                <select name="assignedFacultyId" defaultValue={editingStudent.assignedFacultyId || ''} className="w-full border border-slate-200 rounded-md p-2 text-sm outline-none dark:bg-slate-800 dark:border-slate-700">
                  <option value="">-- No Faculty Assigned --</option>
                  {faculties.map((f: any) => (
                    <option key={f._id} value={f._id}>{f.name} (ID: {f.facultyId || 'N/A'})</option>
                  ))}
                </select>
              </div>
              <div className="pt-4 flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setEditingStudent(null)}>Cancel</Button>
                <Button type="submit" className="bg-indigo-600 text-white hover:bg-indigo-700">Save Changes</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
