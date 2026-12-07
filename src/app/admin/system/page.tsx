import { Server, Activity, Cpu, HardDrive } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default function SystemPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">System Health</h2>
        <p className="text-slate-500 mt-1">Live monitoring of infrastructure and microservices.</p>
      </div>
      <div className="grid grid-cols-3 gap-6">
        <Card><CardContent className="p-6 flex flex-col items-center"><Cpu className="w-8 h-8 text-blue-500 mb-3"/><h3 className="text-2xl font-bold">12%</h3><p className="text-slate-500 text-sm">CPU Load</p></CardContent></Card>
        <Card><CardContent className="p-6 flex flex-col items-center"><HardDrive className="w-8 h-8 text-indigo-500 mb-3"/><h3 className="text-2xl font-bold">4.2 GB</h3><p className="text-slate-500 text-sm">Memory Usage</p></CardContent></Card>
        <Card><CardContent className="p-6 flex flex-col items-center"><Activity className="w-8 h-8 text-emerald-500 mb-3"/><h3 className="text-2xl font-bold">99.99%</h3><p className="text-slate-500 text-sm">Uptime</p></CardContent></Card>
      </div>
      <Card>
        <CardHeader><CardTitle className="text-md">Service Status</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="flex justify-between items-center p-4 bg-slate-50 rounded-lg"><span className="font-medium text-sm">Next.js Web Server</span><span className="text-xs px-2 py-1 bg-emerald-100 text-emerald-700 rounded-full font-bold">Operational</span></div>
          <div className="flex justify-between items-center p-4 bg-slate-50 rounded-lg"><span className="font-medium text-sm">MongoDB Database</span><span className="text-xs px-2 py-1 bg-emerald-100 text-emerald-700 rounded-full font-bold">Operational</span></div>
          <div className="flex justify-between items-center p-4 bg-slate-50 rounded-lg"><span className="font-medium text-sm">Session Authentication API</span><span className="text-xs px-2 py-1 bg-emerald-100 text-emerald-700 rounded-full font-bold">Operational</span></div>
          <div className="flex justify-between items-center p-4 bg-slate-50 rounded-lg"><span className="font-medium text-sm">AI Copilot Engine</span><span className="text-xs px-2 py-1 bg-amber-100 text-amber-700 rounded-full font-bold">Degraded Performance</span></div>
        </CardContent>
      </Card>
    </div>
  )
}