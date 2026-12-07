import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { TrendingUp } from 'lucide-react'

export default function PerformancePage() {
  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">My Performance</h1>
          <p className="text-slate-500 mt-1">Detailed analytics and progression charts of your studies.</p>
        </div>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><TrendingUp className="w-5 h-5" /> Coming Soon</CardTitle>
          <CardDescription>Advanced performance metrics are under construction.</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-slate-600 dark:text-slate-400">
            Soon you'll be able to view detailed charts comparing your mock test scores over time, study hour analytics, and predicted exam readiness based on syllabus completion rates!
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
