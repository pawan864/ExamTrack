"use client"

import { LogOut } from 'lucide-react'
import { clearCustomSession } from '@/app/(auth)/actions'
import { useClerk } from '@clerk/nextjs'

export default function LogoutButton({ variant = 'faculty' }: { variant?: 'faculty' | 'admin' }) {
  const { signOut } = useClerk()

  const handleLogout = async (e: React.FormEvent) => {
    e.preventDefault()
    await clearCustomSession()
    try {
      await signOut()
    } catch(err) {
      // Ignore
    }
    window.location.href = '/login'
  }

  if (variant === 'faculty') {
    return (
      <button
        onClick={handleLogout}
        type="button"
        className="w-full flex items-center justify-center gap-2 px-4 py-2 mt-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg transition-colors font-medium text-sm"
      >
        <LogOut className="w-4 h-4" />
        Logout
      </button>
    )
  }

  return (
    <button
      onClick={handleLogout}
      type="button"
      className="w-full flex items-center gap-3 px-3 py-2 text-red-400 hover:text-red-300 hover:bg-slate-800 rounded-md transition-colors"
    >
      <LogOut className="w-5 h-5" />
      <span>Secure Logout</span>
    </button>
  )
}
