'use client'

import { useState } from 'react'
import { LifeBuoy, Search, MessageSquare, CheckCircle, Clock, Send, Paperclip, UploadCloud, X } from 'lucide-react'
import { addMessageToTicket, resolveTicket } from '@/app/actions/support'
import { UploadButton } from '@/lib/uploadthing'
import Image from 'next/image'

export default function AdminSupportClient({ initialTickets, userId }: { initialTickets: any[], userId: string }) {
  const [tickets, setTickets] = useState(initialTickets)
  const [activeTicket, setActiveTicket] = useState<any | null>(null)
  
  // Reply state
  const [replyContent, setReplyContent] = useState('')
  const [replyImageUrl, setReplyImageUrl] = useState('')
  const [isReplying, setIsReplying] = useState(false)

  const handleReply = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!activeTicket) return
    setIsReplying(true)
    
    const formData = new FormData()
    formData.append('content', replyContent)
    if (replyImageUrl) formData.append('imageUrl', replyImageUrl)
    
    const res = await addMessageToTicket(activeTicket._id, formData)
    if (res.success) {
      window.location.reload()
    }
    setIsReplying(false)
  }

  const handleResolve = async () => {
    if (!activeTicket) return
    await resolveTicket(activeTicket._id)
    window.location.reload()
  }

  if (activeTicket) {
    return (
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden flex flex-col h-[calc(100dvh-10rem)] min-h-[480px] max-h-[700px]">
        {/* Ticket Header */}
        <div className="p-4 sm:p-6 border-b border-slate-200 dark:border-slate-800 flex flex-wrap justify-between items-center gap-3 bg-slate-50/50 dark:bg-slate-800/20 shrink-0">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <button onClick={() => setActiveTicket(null)} className="text-sm font-medium text-slate-500 hover:text-slate-900 dark:hover:text-white mr-2">← Back</button>
              <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                activeTicket.status === 'Resolved' ? 'bg-emerald-100 text-emerald-700' :
                activeTicket.status === 'In Progress' ? 'bg-blue-100 text-blue-700' : 'bg-amber-100 text-amber-700'
              }`}>
                {activeTicket.status}
              </span>
              <span className="text-xs text-slate-500 font-medium">Priority: {activeTicket.priority}</span>
            </div>
            <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">{activeTicket.subject}</h2>
            <div className="text-xs text-slate-500 mt-1">Creator: {activeTicket.creatorName}</div>
          </div>
          {activeTicket.status !== 'Resolved' && (
            <button onClick={handleResolve} className="bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 px-4 py-2 rounded-lg font-medium text-sm transition-colors flex items-center gap-2">
              <CheckCircle className="w-4 h-4" /> Mark Resolved
            </button>
          )}
        </div>

        {/* Chat History */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/30 dark:bg-[#0b1120]">
          {activeTicket.messages.map((msg: any, i: number) => {
            const isMe = msg.senderId === userId
            return (
              <div key={i} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-bold text-slate-500">{msg.senderName} ({msg.senderRole})</span>
                  <span className="text-[10px] text-slate-400">{new Date(msg.createdAt).toLocaleString()}</span>
                </div>
                <div className={`p-4 rounded-2xl max-w-2xl shadow-sm ${
                  isMe ? 'bg-indigo-600 text-white rounded-tr-sm' : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 rounded-tl-sm'
                }`}>
                  <p className="whitespace-pre-wrap">{msg.content}</p>
                  {msg.imageUrl && (
                    <div className="mt-3 relative rounded-lg overflow-hidden border border-black/10 dark:border-white/10">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={msg.imageUrl} alt="Attached" className="max-w-full h-auto max-h-64 object-contain bg-black/5" />
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>

        {/* Reply Box */}
        {activeTicket.status !== 'Resolved' ? (
          <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shrink-0">
            {replyImageUrl && (
              <div className="mb-3 relative inline-block">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={replyImageUrl} alt="Attachment" className="h-20 w-auto rounded-md border border-slate-200" />
                <button onClick={() => setReplyImageUrl('')} className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 shadow-sm"><X className="w-3 h-3" /></button>
              </div>
            )}
            <form onSubmit={handleReply} className="flex items-end gap-3">
              <div className="flex-1 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 focus-within:border-indigo-500 transition-colors flex flex-col p-2">
                <textarea 
                  value={replyContent}
                  onChange={(e) => setReplyContent(e.target.value)}
                  placeholder="Type your reply here..."
                  className="w-full bg-transparent resize-none outline-none p-2 text-slate-900 dark:text-white min-h-[60px]"
                  required
                />
                <div className="flex justify-between items-center px-2 pt-2 border-t border-slate-200 dark:border-slate-700/50 mt-1">
                  <div>
                    {!replyImageUrl && (
                      <UploadButton
                        endpoint="syllabusUploader"
                        onClientUploadComplete={(res) => {
                          if (res?.[0]) setReplyImageUrl(res[0].url)
                        }}
                        appearance={{
                          button: "ut-uploading:cursor-not-allowed bg-transparent text-slate-500 hover:text-indigo-600 focus-within:ring-0 after:bg-transparent h-6 px-2 text-xs",
                          allowedContent: "hidden"
                        }}
                        content={{
                          button({ ready }) {
                            if (ready) return <div className="flex items-center gap-1"><Paperclip className="w-3.5 h-3.5" /> Attach Image</div>
                            return "Loading..."
                          }
                        }}
                      />
                    )}
                  </div>
                </div>
              </div>
              <button disabled={isReplying || !replyContent.trim()} type="submit" className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white w-12 h-12 rounded-xl flex items-center justify-center shrink-0 transition-colors shadow-sm">
                <Send className="w-5 h-5" />
              </button>
            </form>
          </div>
        ) : (
          <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-center text-slate-500 text-sm">
            This ticket has been marked as resolved.
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
      <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center">
        <div>
          <h3 className="font-bold text-lg text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <LifeBuoy className="w-5 h-5 text-indigo-500" /> Support Queue
          </h3>
        </div>
      </div>

      <div className="divide-y divide-slate-100 dark:divide-slate-800/50">
        {tickets.length === 0 ? (
          <div className="p-12 text-center">
            <div className="w-16 h-16 bg-slate-50 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8 text-emerald-400" />
            </div>
            <h3 className="font-semibold text-slate-800 dark:text-slate-200 mb-1">All Caught Up!</h3>
            <p className="text-slate-500 text-sm max-w-sm mx-auto">There are no pending support tickets at this time.</p>
          </div>
        ) : (
          tickets.map((t) => (
            <div key={t._id} onClick={() => setActiveTicket(t)} className="p-5 hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors cursor-pointer flex justify-between items-center group">
              <div>
                <div className="flex items-center gap-3 mb-1">
                  <h4 className="font-semibold text-slate-800 dark:text-slate-200 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">{t.subject}</h4>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                    t.status === 'Resolved' ? 'bg-emerald-100 text-emerald-700' :
                    t.status === 'In Progress' ? 'bg-blue-100 text-blue-700' : 'bg-amber-100 text-amber-700'
                  }`}>
                    {t.status}
                  </span>
                </div>
                <div className="flex items-center gap-4 text-xs text-slate-500">
                  <span className="font-medium text-slate-700 dark:text-slate-300">From: {t.creatorName}</span>
                  <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5"/> Last updated: {new Date(t.updatedAt).toLocaleDateString()}</span>
                  <span className="flex items-center gap-1"><MessageSquare className="w-3.5 h-3.5"/> {t.messages.length} messages</span>
                </div>
              </div>
              <div className="text-slate-400 group-hover:text-indigo-500 transition-colors">
                <span className="text-sm font-medium">Respond →</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
