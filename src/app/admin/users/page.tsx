import dbConnect from '@/lib/mongodb'
import User from '@/models/User'
import { getSession } from '@/lib/auth'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import UserTableClient from './UserTableClient'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default async function AdminUsersPage() {
  await dbConnect()
  const session = await getSession()

  const rawUsers = await User.find().sort({ createdAt: -1 }).lean()
  const faculties = rawUsers.filter((u: any) => u.role === 'faculty').map((u: any) => ({
    _id: u._id.toString(),
    name: u.name,
    facultyId: u.facultyId || ''
  }))
  
  // Serialize for client component
  const users = rawUsers.map((u: any) => ({
    _id: u._id.toString(),
    name: u.name,
    email: u.email,
    mobile: u.mobile || '',
    role: u.role,
    status: u.status || 'active',
    createdAt: u.createdAt ? new Date(u.createdAt).toISOString() : new Date().toISOString(),
    facultyId: u.facultyId,
    adminId: u.adminId,
    feesStatus: u.feesStatus || 'Pending',
    feesAmount: u.feesAmount || 0,
    section: u.section || '',
    assignedFacultyId: u.assignedFacultyId ? u.assignedFacultyId.toString() : ''
  }))

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">User Management</h2>
          <p className="text-slate-500 dark:text-slate-400 mt-1 sm:mt-2 text-sm sm:text-base">View, modify, block, and manage registered users.</p>
        </div>
        <Button className="bg-indigo-600 hover:bg-indigo-700 text-white w-full sm:w-auto">
          <Plus className="w-4 h-4 mr-2" />
          Add User Manually
        </Button>
      </div>

      <Card className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800">
        <CardHeader className="border-b border-slate-100 dark:border-slate-800/50">
          <CardTitle className="text-lg font-bold text-slate-900 dark:text-white">All Users</CardTitle>
          <CardDescription>Manage your platform's students, faculty, and administrators.</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <UserTableClient users={users} currentAdminId={session?.userId || ''} faculties={faculties} />
        </CardContent>
      </Card>
    </div>
  )
}
