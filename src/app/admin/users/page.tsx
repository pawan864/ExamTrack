import dbConnect from '@/lib/mongodb'
import User from '@/models/User'
import { getSession } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import UserTableClient from './UserTableClient'

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; role?: string }>
}) {
  await dbConnect()
  const session = await getSession()
  if (!session?.userId) redirect('/login')

  const [{ search, role }, rawUsers] = await Promise.all([
    searchParams,
    User.find().select('-password').sort({ createdAt: -1 }).lean(),
  ])

  const faculties = rawUsers
    .filter((u: any) => u.role === 'faculty')
    .map((u: any) => ({
      _id: u._id.toString(),
      name: u.name,
      facultyId: u.facultyId || '',
    }))

  const users = rawUsers.map((u: any) => ({
    _id: u._id.toString(),
    name: u.name || '',
    email: u.email || '',
    mobile: u.mobile || '',
    role: u.role || 'student',
    originalRole: u.originalRole || u.role || 'student',
    status: u.status || 'active',
    needsPasswordChange: Boolean(u.needsPasswordChange),
    profilePhoto: u.profilePhoto || '',
    studentId: u.studentId || '',
    facultyId: u.facultyId || '',
    adminId: u.adminId || '',
    feesStatus: u.feesStatus || 'Pending',
    feesAmount: typeof u.feesAmount === 'number' ? u.feesAmount : 0,
    section: u.section || '',
    batch: u.batch || '',
    assignedFacultyId: u.assignedFacultyId ? u.assignedFacultyId.toString() : '',
    sectionsTaught: Array.isArray(u.sectionsTaught) ? u.sectionsTaught : [],
    batchesTaught: Array.isArray(u.batchesTaught) ? u.batchesTaught : [],
    subjectsTaught: Array.isArray(u.subjectsTaught) ? u.subjectsTaught : [],
    facultyPreferences: {
      strictProctoring: Boolean(u.facultyPreferences?.strictProctoring),
      maxTabSwitches:
        typeof u.facultyPreferences?.maxTabSwitches === 'number'
          ? u.facultyPreferences.maxTabSwitches
          : 3,
      showResultsImmediately: u.facultyPreferences?.showResultsImmediately ?? true,
      allowDirectMessaging: u.facultyPreferences?.allowDirectMessaging ?? true,
    },
    createdAt: u.createdAt ? new Date(u.createdAt).toISOString() : new Date().toISOString(),
    updatedAt: u.updatedAt ? new Date(u.updatedAt).toISOString() : new Date().toISOString(),
  }))

  const initialRoleFilter =
    role === 'student' || role === 'faculty' || role === 'admin' ? role : 'ALL'

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          User Management
        </h2>
        <p className="text-slate-500 dark:text-slate-400 mt-1 text-sm sm:text-base">
          Full administrative access to inspect and update any Student, Faculty, or Admin complete profile.
        </p>
      </div>

      <Card className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800">
        <CardHeader className="border-b border-slate-100 dark:border-slate-800/50">
          <CardTitle className="text-lg font-bold text-slate-900 dark:text-white">
            All Users Directory
          </CardTitle>
          <CardDescription>
            View complete details, reset credentials, assign sections/faculty, and update permissions.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <UserTableClient
            users={users}
            currentAdminId={session?.userId || ''}
            faculties={faculties}
            initialSearch={search || ''}
            initialRoleFilter={initialRoleFilter}
          />
        </CardContent>
      </Card>
    </div>
  )
}
