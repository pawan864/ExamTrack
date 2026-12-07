"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Send, Phone, Video, MoreVertical, CheckCircle2, UserCircle2 } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const contacts = [
  { id: 1, name: "Study Group A", lastMessage: "Let's meet tomorrow!", time: "10:30 AM", unread: 2, isGroup: true },
  { id: 2, name: "Dr. Smith (Mentor)", lastMessage: "Your essay looks good.", time: "Yesterday", unread: 0, isGroup: false },
  { id: 3, name: "Physics Discussion", lastMessage: "Did anyone solve Q4?", time: "Tuesday", unread: 5, isGroup: true },
  { id: 4, name: "Sarah Jenkins", lastMessage: "Thanks for the notes!", time: "Monday", unread: 0, isGroup: false },
];

const chatHistory = [
  { id: 1, text: "Hey! Are we still on for the study session?", sender: "them", time: "10:15 AM" },
  { id: 2, text: "Yes! I booked the library room.", sender: "me", time: "10:20 AM" },
  { id: 3, text: "Awesome. Should we focus on chapter 4?", sender: "them", time: "10:22 AM" },
  { id: 4, text: "Definitely. I'll bring the mock papers.", sender: "me", time: "10:25 AM" },
  { id: 5, text: "Let's meet tomorrow!", sender: "them", time: "10:30 AM" },
];

export default function MessagesModule() {
  const [activeContact, setActiveContact] = useState(contacts[0]);
  const [message, setMessage] = useState("");

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col space-y-4">
      <div>
        <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white">Messages</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">Chat with peers, mentors, and study groups.</p>
      </div>

      <div className="flex-1 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden flex shadow-sm">
        {/* Sidebar */}
        <div className="w-80 border-r border-slate-200 dark:border-slate-800 flex flex-col bg-slate-50/50 dark:bg-slate-900/50">
          <div className="p-4 border-b border-slate-200 dark:border-slate-800">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input placeholder="Search messages..." className="pl-9 bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 rounded-xl" />
            </div>
          </div>
          <div className="flex-1 overflow-y-auto">
            {contacts.map((contact) => (
              <button
                key={contact.id}
                onClick={() => setActiveContact(contact)}
                className={`w-full text-left p-4 flex items-start gap-3 transition-colors border-b border-slate-100 dark:border-slate-800/50 last:border-0 ${
                  activeContact.id === contact.id ? "bg-white dark:bg-slate-800" : "hover:bg-white/60 dark:hover:bg-slate-800/50"
                }`}
              >
                <Avatar className="w-10 h-10 border border-slate-200 dark:border-slate-700">
                  <AvatarFallback className={contact.isGroup ? "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300" : "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300"}>
                    {contact.name.substring(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-baseline mb-0.5">
                    <span className="font-semibold text-slate-900 dark:text-white truncate pr-2">{contact.name}</span>
                    <span className="text-xs text-slate-400 shrink-0">{contact.time}</span>
                  </div>
                  <p className="text-sm text-slate-500 dark:text-slate-400 truncate">{contact.lastMessage}</p>
                </div>
                {contact.unread > 0 && (
                  <span className="w-5 h-5 rounded-full bg-blue-600 text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                    {contact.unread}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col bg-white dark:bg-slate-950">
          {/* Chat Header */}
          <div className="h-16 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-6 bg-white dark:bg-slate-950 shrink-0">
            <div className="flex items-center gap-3">
              <Avatar className="w-9 h-9 border border-slate-200 dark:border-slate-700">
                <AvatarFallback className={activeContact.isGroup ? "bg-indigo-100 text-indigo-700" : "bg-emerald-100 text-emerald-700"}>
                  {activeContact.name.substring(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div>
                <h2 className="font-bold text-slate-900 dark:text-white">{activeContact.name}</h2>
                <span className="text-xs text-emerald-500 font-medium flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> Online</span>
              </div>
            </div>
            <div className="flex items-center gap-2 text-slate-400">
              <Button variant="ghost" size="icon" className="rounded-full hover:bg-slate-100 dark:hover:bg-slate-800"><Phone className="w-4 h-4" /></Button>
              <Button variant="ghost" size="icon" className="rounded-full hover:bg-slate-100 dark:hover:bg-slate-800"><Video className="w-4 h-4" /></Button>
              <Button variant="ghost" size="icon" className="rounded-full hover:bg-slate-100 dark:hover:bg-slate-800"><MoreVertical className="w-4 h-4" /></Button>
            </div>
          </div>

          {/* Chat Messages */}
          <div className="flex-1 p-6 overflow-y-auto space-y-4 bg-slate-50/30 dark:bg-slate-900/20">
            {chatHistory.map((msg, i) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className={`flex flex-col ${msg.sender === "me" ? "items-end" : "items-start"}`}
              >
                <div className={`max-w-[70%] px-4 py-2.5 rounded-2xl ${msg.sender === "me" ? "bg-blue-600 text-white rounded-br-sm" : "bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-bl-sm border border-slate-200 dark:border-slate-700 shadow-sm"}`}>
                  {msg.text}
                </div>
                <div className="flex items-center gap-1 mt-1 text-[10px] text-slate-400 font-medium">
                  {msg.time}
                  {msg.sender === "me" && <CheckCircle2 className="w-3 h-3 text-blue-500" />}
                </div>
              </motion.div>
            ))}
          </div>

          {/* Chat Input */}
          <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon" className="text-slate-400 rounded-full shrink-0"><Plus className="w-5 h-5" /></Button>
              <Input 
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Type your message..." 
                className="flex-1 bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 rounded-full h-11 px-4"
              />
              <Button className="rounded-full w-11 h-11 shrink-0 bg-blue-600 hover:bg-blue-700 p-0 shadow-md shadow-blue-500/20">
                <Send className="w-4 h-4 ml-1" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Plus(props: any) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
  )
}

