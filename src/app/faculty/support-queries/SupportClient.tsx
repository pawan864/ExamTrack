'use client'

import { useState } from 'react'
import { LifeBuoy, Plus, MessageSquare, CheckCircle, Clock, AlertCircle, Paperclip, Send, UploadCloud, X } from 'lucide-react'
import { createTicket, addMessageToTicket, resolveTicket } from '@/app/actions/support'
import { UploadButton } from '@/lib/uploadthing'
import Image from 'next/image'

export default function SupportClient({ initialTickets, userId }: { initialTickets: any[], userId: string }) {
  const [tickets, setTickets] = useState(initialTickets)
  const [showNew, setShowNew] = useState(false)
  const [activeTicket, setActiveTicket] = useState<any | null>(null)
  
  // New ticket state
  const [subject, setSubject] = useState('')
  const [content, setContent] = useState('')
  const [priority, setPriority] = useState('Medium')
  const [imageUrl, setImageUrl] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Reply state
  const [replyContent, setReplyContent] = useState('')
  const [replyImageUrl, setReplyImageUrl] = useState('')
  const [isReplying, setIsReplying] = useState(false)

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    const formData = new FormData()
    formData.append('subject', subject)
    formData.append('content', content)
    formData.append('priority', priority)
    if (imageUrl) formData.append('imageUrl', imageUrl)
    
    const res = await createTicket(formData)
    if (res.success) {
      window.location.reload()
    }
    setIsSubmitting(false)
  }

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
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden flex flex-col h-[700px]">
        {/* Ticket Header */}
        <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center bg-slate-50/50 dark:bg-slate-800/20 shrink-0">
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

  if (showNew) {
    return (
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 max-w-3xl">
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-bold text-xl text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <LifeBuoy className="w-6 h-6 text-indigo-500" /> New Support Ticket
          </h3>
          <button onClick={() => setShowNew(false)} className="text-slate-500 hover:text-slate-800 dark:hover:text-white">Cancel</button>
        </div>

        <form onSubmit={handleCreate} className="space-y-5">
          <div className="space-y-2">
            <label className="text-sm font-semibold">Subject / Issue Summary</label>
            <input 
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-3 text-slate-900 dark:text-white outline-none focus:border-indigo-500 transition-colors"
              placeholder="e.g. Cannot view grading for Physics Exam"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-semibold">Priority</label>
              <select 
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-3 text-slate-900 dark:text-white outline-none focus:border-indigo-500 transition-colors"
              >
                <option value="Low">Low - General Question</option>
                <option value="Medium">Medium - Feature Issue</option>
                <option value="High">High - System Blocked</option>
                <option value="Urgent">Urgent - Critical Outage</option>
              </select>
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-semibold">Screenshot (Optional)</label>
              <div className="flex items-center gap-3">
                {imageUrl ? (
                  <div className="flex items-center gap-2 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 px-3 py-2 rounded-lg text-sm border border-emerald-200 dark:border-emerald-800 flex-1">
                    <CheckCircle className="w-4 h-4" /> Image Attached
                    <button type="button" onClick={() => setImageUrl('')} className="ml-auto text-red-500"><X className="w-4 h-4"/></button>
                  </div>
                ) : (
                  <div className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-1.5 flex items-center justify-center">
                    <UploadButton
                      endpoint="syllabusUploader"
                      onClientUploadComplete={(res) => {
                        if (res?.[0]) setImageUrl(res[0].url)
                      }}
                      appearance={{
                        button: "ut-uploading:cursor-not-allowed bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-300 w-full rounded-md text-sm h-8",
                        allowedContent: "hidden"
                      }}
                      content={{
                        button({ ready }) {
                          if (ready) return <div className="flex items-center gap-2"><UploadCloud className="w-4 h-4" /> Upload Image</div>
                          return "Loading..."
                        }
                      }}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold">Detailed Description</label>
            <textarea 
              required
              rows={6}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-3 text-slate-900 dark:text-white outline-none focus:border-indigo-500 transition-colors resize-none"
              placeholder="Please describe your issue in detail..."
            />
          </div>

          <div className="pt-2 flex justify-end">
            <button disabled={isSubmitting} type="submit" className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white px-8 py-3 rounded-lg font-bold transition-colors flex items-center gap-2 shadow-sm">
              <Send className="w-5 h-5" /> {isSubmitting ? 'Submitting...' : 'Submit Ticket'}
            </button>
          </div>
        </form>
      </div>
    )
  }

  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
      <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center">
        <div>
          <h3 className="font-bold text-lg text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-indigo-500" /> My Tickets
          </h3>
        </div>
        <button onClick={() => setShowNew(true)} className="bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 px-4 py-2 rounded-lg font-medium text-sm transition-colors flex items-center gap-2">
          <Plus className="w-4 h-4" /> Open New Ticket
        </button>
      </div>

      <div className="divide-y divide-slate-100 dark:divide-slate-800/50">
        {tickets.length === 0 ? (
          <div className="p-12 text-center">
            <div className="w-16 h-16 bg-slate-50 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
              <LifeBuoy className="w-8 h-8 text-slate-400" />
            </div>
            <h3 className="font-semibold text-slate-800 dark:text-slate-200 mb-1">No Support Tickets</h3>
            <p className="text-slate-500 text-sm max-w-sm mx-auto">You haven't opened any support requests yet. If you need assistance, create a new ticket.</p>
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
                  <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5"/> Last updated: {new Date(t.updatedAt).toLocaleDateString()}</span>
                  <span className="flex items-center gap-1"><MessageSquare className="w-3.5 h-3.5"/> {t.messages.length} messages</span>
                </div>
              </div>
              <div className="text-slate-400 group-hover:text-indigo-500 transition-colors">
                <span className="text-sm font-medium">View Thread →</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
