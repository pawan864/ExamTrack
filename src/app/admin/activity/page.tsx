import dbConnect from '@/lib/mongodb'
import Activity from '@/models/Activity'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

export default async function AdminActivityPage() {
  await dbConnect()

  const activities = await Activity.find()
    .sort({ createdAt: -1 })
    .limit(100)
    .populate('userId', 'name email')
    .lean()

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Activity Log</h2>
        <p className="text-slate-500 dark:text-slate-400 mt-2">View the most recent 100 events across the platform.</p>
      </div>

      <Card className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800">
        <CardHeader className="border-b border-slate-100 dark:border-slate-800/50">
          <CardTitle className="text-lg font-bold text-slate-900 dark:text-white">Event Stream</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-slate-500 uppercase bg-slate-50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-800/50">
                <tr>
                  <th className="px-6 py-4 font-semibold">Time</th>
                  <th className="px-6 py-4 font-semibold">User</th>
                  <th className="px-6 py-4 font-semibold">Action</th>
                  <th className="px-6 py-4 font-semibold">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50">
                {activities.map((activity: any) => (
                  <tr key={activity._id.toString()} className="hover:bg-slate-50 dark:hover:bg-slate-900/50 transition-colors">
                    <td className="px-6 py-4 text-slate-500 whitespace-nowrap">
                      {new Date(activity.createdAt).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 font-medium text-slate-900 dark:text-white">
                      {activity.userId ? (
                        <div>
                          <div>{activity.userId.name}</div>
                          <div className="text-xs text-slate-500 font-normal">{activity.userId.email}</div>
                        </div>
                      ) : (
                        <span className="text-slate-400 italic">Unknown/Deleted User</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant="outline" className="bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700">
                        {activity.action}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-slate-600 dark:text-slate-400">{activity.details || '-'}</td>
                  </tr>
                ))}
                {activities.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-6 py-8 text-center text-slate-500">No activity recorded yet.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
