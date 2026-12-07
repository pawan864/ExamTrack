'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { saveResult } from '../actions'

type Result = {
  score: number | null
  maxScore: number | null
  attempts: number
  remarks: string | null
}

export function ResultForm({ examId, result }: { examId: string, result: Result | null }) {
  return (
    <Card className="mt-6 border-blue-100 dark:border-blue-900 shadow-sm">
      <CardHeader className="bg-blue-50/50 dark:bg-blue-950/20 pb-4">
        <CardTitle>Exam Result</CardTitle>
        <CardDescription>Record your score and attempts once you have appeared for the exam.</CardDescription>
      </CardHeader>
      <CardContent className="pt-6">
        <form action={(formData) => saveResult(examId, formData)} className="space-y-4">
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="score">Marks Obtained</Label>
              <Input 
                id="score" 
                name="score" 
                type="number" 
                step="0.01" 
                defaultValue={result?.score ?? ''} 
                placeholder="e.g. 85" 
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="maxScore">Maximum Marks</Label>
              <Input 
                id="maxScore" 
                name="maxScore" 
                type="number" 
                step="0.01" 
                defaultValue={result?.maxScore ?? ''} 
                placeholder="e.g. 100" 
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="attempts">Attempt Number</Label>
              <Input 
                id="attempts" 
                name="attempts" 
                type="number" 
                min="1"
                defaultValue={result?.attempts ?? 1} 
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="remarks">Remarks / Notes</Label>
            <Input 
              id="remarks" 
              name="remarks" 
              defaultValue={result?.remarks ?? ''} 
              placeholder="e.g. Cleared cutoff by 5 marks!" 
            />
          </div>

          <div className="pt-2 flex justify-end">
            <Button type="submit">Save Result</Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
