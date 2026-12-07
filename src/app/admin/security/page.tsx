import { ShieldCheck, AlertTriangle, Fingerprint, Lock } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default function SecurityPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Security Audit</h2>
        <p className="text-slate-500 mt-1">Monitor authentication logs, IP blocks, and risk scores.</p>
      </div>
      <div className="grid grid-cols-4 gap-4">
        <Card className="bg-red-50 border-red-100"><CardContent className="p-4"><AlertTriangle className="text-red-500 mb-2"/> <div className="text-2xl font-bold text-red-700">0</div><div className="text-xs text-red-600">Active Threats</div></CardContent></Card>
        <Card className="bg-emerald-50 border-emerald-100"><CardContent className="p-4"><ShieldCheck className="text-emerald-500 mb-2"/> <div className="text-2xl font-bold text-emerald-700">100%</div><div className="text-xs text-emerald-600">Compliance</div></CardContent></Card>
        <Card className="col-span-2"><CardContent className="p-4 flex items-center h-full text-slate-500 text-sm">Security logs are currently nominal. No brute force attempts detected.</CardContent></Card>
      </div>
      <Card>
        <CardHeader><CardTitle className="text-md">Recent Sign-in Attempts</CardTitle></CardHeader>
        <CardContent>
           <table className="w-full text-sm">
             <thead className="text-slate-400 border-b"><tr><th className="text-left pb-2">IP Address</th><th className="text-left pb-2">Location</th><th className="text-left pb-2">Status</th></tr></thead>
             <tbody className="divide-y">
               <tr><td className="py-3">192.168.1.1</td><td className="py-3">Localhost</td><td className="py-3 text-emerald-500">Success</td></tr>
               <tr><td className="py-3">10.174.0.106</td><td className="py-3">Internal Network</td><td className="py-3 text-emerald-500">Success</td></tr>
             </tbody>
           </table>
        </CardContent>
      </Card>
    </div>
  )
}