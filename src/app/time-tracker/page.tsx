import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Clock } from 'lucide-react'

export default function Page() {
  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <h1 className="text-3xl font-bold">Time Tracker</h1>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Clock className="w-5 h-5"/> Coming Soon</CardTitle>
        </CardHeader>
        <CardContent>Log study hours and Pomodoro sessions here.</CardContent>
      </Card>
    </div>
  )
}
