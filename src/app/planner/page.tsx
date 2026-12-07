import dbConnect from '@/lib/mongodb'
import Plan from '@/models/Plan'
import { getSession } from '@/lib/auth'
import { PlannerDashboardClient } from './PlannerDashboardClient'

export default async function PlannerPage() {
  await dbConnect()
  const session = await getSession()
  if (!session?.userId) return null

  // Fetch all plans for the user
  const allPlansRaw = await Plan.find({ userId: session.userId }).sort({ date: 1, createdAt: -1 }).lean()
  // Serialize to plain JS objects to bypass Next.js Server-to-Client component boundary limitations
  const allPlans = JSON.parse(JSON.stringify(allPlansRaw))
  
  // Group plans by date logic
  const now = new Date()
  
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  
  const tomorrow = new Date(today)
  tomorrow.setDate(tomorrow.getDate() + 1)

  const todayPlans = allPlans.filter((p: any) => {
    const d = new Date(p.date)
    return d >= today && d < tomorrow
  })

  const upcomingPlans = allPlans.filter((p: any) => {
    const d = new Date(p.date)
    return d >= tomorrow
  })

  const pastPlans = allPlans.filter((p: any) => {
    const d = new Date(p.date)
    return d < today
  }).sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime())

  return <PlannerDashboardClient todayPlans={todayPlans} upcomingPlans={upcomingPlans} pastPlans={pastPlans} />
}
