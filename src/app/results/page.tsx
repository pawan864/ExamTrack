import dbConnect from "@/lib/mongodb"
import Exam from "@/models/Exam"
import MockTest from "@/models/MockTest"
import { getSession } from "@/lib/auth"
import ResultsView from "@/components/ResultsView"

export default async function ResultsPage() {
  await dbConnect()
  const session = await getSession()
  if (!session?.userId) return null
  const userId = session.userId
  
  const examsWithResults = await Exam.find({ userId, result: { $exists: true } })
    .sort({ examDate: -1 })
    .lean()
    
  const mockTests = await MockTest.find({ userId, status: "completed" })
    .sort({ updatedAt: -1 })
    .lean()

  const results = examsWithResults.map((exam: any) => ({
    id: exam._id.toString(),
    examId: exam._id.toString(),
    exam: { name: exam.name },
    ...exam.result
  }))

  const averageScore = results.length > 0 
    ? results.reduce((acc, curr) => acc + (curr.percent || 0), 0) / results.filter(r => r.percent).length
    : 0

  const totalAppeared = await Exam.countDocuments({
    userId,
    status: { $in: ["APPEARED", "PASSED", "FAILED"] }
  })

  return (
    <ResultsView 
      results={results} 
      averageScore={averageScore} 
      totalAppeared={totalAppeared} 
      mockTests={mockTests} 
    />
  )
}
