import { CreditCard, DollarSign, Receipt, Zap } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default function BillingPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Billing & Subscriptions</h2>
        <p className="text-slate-500 mt-1">Manage enterprise plans and usage limits.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="bg-gradient-to-br from-slate-900 to-indigo-900 text-white">
          <CardContent className="p-8">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-indigo-200 font-medium">Current Plan</p>
                <h3 className="text-3xl font-bold mt-1">Enterprise Plus</h3>
              </div>
              <div className="p-3 bg-white/10 rounded-full"><Zap className="w-6 h-6 text-yellow-400" /></div>
            </div>
            <div className="mt-8 space-y-2">
              <div className="flex justify-between text-sm"><span className="text-indigo-200">Active Students</span><span>5,000 / Unlimited</span></div>
              <div className="flex justify-between text-sm"><span className="text-indigo-200">API Calls</span><span>1.2M / 10M</span></div>
              <div className="w-full bg-white/10 rounded-full h-2 mt-2"><div className="bg-emerald-400 h-2 rounded-full w-[12%]"></div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
           <CardHeader><CardTitle className="text-md">Recent Invoices</CardTitle></CardHeader>
           <CardContent className="space-y-4">
             {[1,2,3].map(i => (
               <div key={i} className="flex justify-between items-center p-3 border rounded-lg">
                 <div className="flex items-center gap-3">
                   <Receipt className="text-slate-400 w-5 h-5"/>
                   <div><p className="text-sm font-bold">INV-2026-00{i}</p><p className="text-xs text-slate-500">Sep 0{i}, 2026</p></div>
                 </div>
                 <div className="text-right">
                   <p className="text-sm font-bold">$1,450.00</p>
                   <p className="text-xs text-emerald-500 font-medium">Paid</p>
                 </div>
               </div>
             ))}
           </CardContent>
        </Card>
      </div>
    </div>
  )
}