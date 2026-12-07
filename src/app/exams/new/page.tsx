import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { createExam } from '../actions'

export default function NewExamPage() {
  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Add New Exam</h1>
        <p className="text-slate-500 mt-1">Track a new exam and its syllabus.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Exam Details</CardTitle>
          <CardDescription>Enter the basic information about the exam.</CardDescription>
        </CardHeader>
        <CardContent>
          <form action={createExam} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="name">Exam Name *</Label>
              <Input id="name" name="name" required placeholder="e.g. UPSC Civil Services 2026" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Input id="description" name="description" placeholder="Brief details about the exam" />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <select id="category" name="category" className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50">
                  <option value="Government">Government</option>
                  <option value="Entrance">Entrance</option>
                  <option value="University">University</option>
                  <option value="Professional">Professional</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="status">Current Status</Label>
                <select id="status" name="status" className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50">
                  <option value="ELIGIBLE">Eligible</option>
                  <option value="PREPARING">Preparing</option>
                  <option value="UPCOMING">Upcoming</option>
                  <option value="APPEARED">Appeared</option>
                  <option value="PASSED">Passed</option>
                  <option value="FAILED">Failed</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="examDate">Exam Date</Label>
                <Input type="date" id="examDate" name="examDate" />
              </div>

              <div className="space-y-2">
                <Label htmlFor="applicationDeadline">Application Deadline</Label>
                <Input type="date" id="applicationDeadline" name="applicationDeadline" />
              </div>
            </div>

            <div className="pt-4 flex justify-end gap-2">
              <Button type="button" variant="outline">Cancel</Button>
              <Button type="submit">Save Exam</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
