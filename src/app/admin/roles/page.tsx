import { ShieldCheck, Search, SlidersHorizontal, MoreHorizontal } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default function RolesPage() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Roles & Permissions</h2>
          <p className="text-slate-500 mt-1">Configure RBAC policies and access levels.</p>
        </div>
        <button className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium">Create Role</button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {['Super Admin', 'Faculty Lead', 'Guest Proctor'].map((role, i) => (
          <Card key={i} className="bg-white dark:bg-slate-900">
            <CardHeader className="pb-2 border-b border-slate-100 dark:border-slate-800/50">
              <CardTitle className="text-md font-bold flex items-center justify-between">
                {role}
                <MoreHorizontal className="w-4 h-4 text-slate-400" />
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              <div className="space-y-2 text-sm text-slate-600">
                <div className="flex justify-between"><span>Users Assigned:</span><span className="font-semibold">{Math.floor(Math.random()*50)+1}</span></div>
                <div className="flex justify-between"><span>Permissions:</span><span className="font-semibold">{10 + i * 15} modules</span></div>
              </div>
              <button className="mt-4 w-full py-1.5 text-xs font-semibold text-indigo-600 bg-indigo-50 rounded">Edit Policy</button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}