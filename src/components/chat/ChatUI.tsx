'use client'

import { useState, useRef, useEffect } from 'react'
import { Send, User as UserIcon } from 'lucide-react'
import { sendSectionMessage } from '@/app/actions/chat'

export default function ChatUI({ 
  messages: initialMessages, 
  facultyId, 
  section, 
  userId, 
  role 
}: { 
  messages: any[], 
  facultyId: string, 
  section: string, 
  userId: string, 
  role: string 
}) {
  const [content, setContent] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  // Auto scroll to bottom
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [initialMessages])

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!content.trim()) return
    
    setIsSubmitting(true)
    const res = await sendSectionMessage(facultyId, section, content, role)
    if (res.success) {
      setContent('')
    }
    setIsSubmitting(false)
  }

  return (
    <div className="flex flex-col h-full w-full bg-slate-50/50 dark:bg-[#0b1120]">
      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {initialMessages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center text-slate-500">
            <div className="bg-slate-100 dark:bg-slate-800 p-4 rounded-full mb-3">
              <MessageSquare className="w-6 h-6 text-slate-400" />
            </div>
            <p>No messages in Section {section} yet.<br/>Start the conversation!</p>
          </div>
        ) : (
          initialMessages.map((msg: any) => {
            const isMe = msg.senderId === userId
            const isFaculty = msg.senderRole === 'faculty'

            return (
              <div key={msg._id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                <div className="flex items-center gap-2 mb-1">
                  <span className={`text-xs font-bold ${isFaculty ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-500'}`}>
                    {msg.senderName} {isFaculty && '(Faculty)'}
                  </span>
                  <span className="text-[10px] text-slate-400">{new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
                <div className={`p-3.5 rounded-2xl max-w-[85%] sm:max-w-[75%] shadow-sm ${
                  isMe 
                    ? (isFaculty ? 'bg-indigo-600 text-white rounded-tr-sm' : 'bg-emerald-600 text-white rounded-tr-sm') 
                    : (isFaculty ? 'bg-indigo-50 dark:bg-indigo-900/30 border border-indigo-200 dark:border-indigo-800 text-slate-800 dark:text-slate-200 rounded-tl-sm' : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 rounded-tl-sm')
                }`}>
                  <p className="whitespace-pre-wrap text-sm">{msg.content}</p>
                </div>
              </div>
            )
          })
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 shrink-0">
        <form onSubmit={handleSend} className="flex items-end gap-3 max-w-4xl mx-auto">
          <div className="flex-1 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 focus-within:border-indigo-500 transition-colors flex flex-col p-1 shadow-sm">
            <textarea 
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder={`Message Section ${section}...`}
              className="w-full bg-transparent resize-none outline-none p-3 text-slate-900 dark:text-white min-h-[44px] max-h-[120px] text-sm"
              rows={1}
              required
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  handleSend(e)
                }
              }}
            />
          </div>
          <button 
            disabled={isSubmitting || !content.trim()} 
            type="submit" 
            className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 transition-colors shadow-sm text-white ${
              role === 'faculty' ? 'bg-indigo-600 hover:bg-indigo-700' : 'bg-emerald-600 hover:bg-emerald-700'
            } disabled:opacity-50`}
          >
            <Send className="w-5 h-5 ml-1" />
          </button>
        </form>
      </div>
    </div>
  )
}
import { MessageSquare } from 'lucide-react'
