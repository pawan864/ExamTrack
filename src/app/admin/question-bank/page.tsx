import { Search, Plus, Filter, LayoutGrid } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default function GenericQuestionBankPage() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Question Bank</h2>
          <p className="text-slate-500 mt-1">Manage question bank configurations and data.</p>
        </div>
        <button className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium flex items-center"><Plus className="w-4 h-4 mr-2"/> Add New</button>
      </div>

      <Card className="bg-white dark:bg-slate-900">
        <CardHeader className="border-b border-slate-100 dark:border-slate-800/50 flex flex-row items-center justify-between pb-4">
          <div className="relative w-64">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
            <input type="text" placeholder="Search..." className="w-full pl-9 pr-4 py-2 text-sm border border-slate-200 rounded-md focus:outline-none focus:border-indigo-500" />
          </div>
          <div className="flex gap-2">
            <button className="p-2 border border-slate-200 rounded-md hover:bg-slate-50 text-slate-600"><Filter className="w-4 h-4"/></button>
            <button className="p-2 border border-slate-200 rounded-md hover:bg-slate-50 text-slate-600"><LayoutGrid className="w-4 h-4"/></button>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-slate-500 uppercase bg-slate-50 dark:bg-slate-900/50 border-b border-slate-100">
              <tr>
                <th className="px-6 py-4">ID</th>
                <th className="px-6 py-4">Name / Title</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Last Modified</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {[1, 2, 3, 4, 5].map((i) => (
                <tr key={i} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 font-mono text-slate-500">#QUE-00{i}</td>
                  <td className="px-6 py-4 font-medium text-slate-900">Sample Question Bank Entry {i}</td>
                  <td className="px-6 py-4"><span className="px-2 py-1 bg-emerald-50 text-emerald-600 rounded text-xs font-semibold">Active</span></td>
                  <td className="px-6 py-4 text-slate-500">2 hours ago</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  )
}
