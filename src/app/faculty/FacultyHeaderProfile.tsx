'use client'

import { useRouter } from 'next/navigation'
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { User, Settings, LogOut } from 'lucide-react'
import { useClerk } from '@clerk/nextjs'
import { clearCustomSession } from '@/app/(auth)/actions'

export function FacultyHeaderProfile({ user }: { user: any }) {
  const router = useRouter()
  const { signOut } = useClerk()

  const handleLogout = async (e: React.MouseEvent) => {
    e.preventDefault()
    await clearCustomSession()
    await signOut()
    window.location.href = '/'
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="focus:outline-none flex items-center justify-center hover:ring-2 hover:ring-emerald-500/50 rounded-full transition-all cursor-pointer">
        <Avatar className="h-10 w-10 border-2 border-emerald-100 dark:border-emerald-900/50">
          <AvatarImage src={user.profilePhoto || ''} alt={user.name} className="object-cover" />
          <AvatarFallback className="bg-emerald-600 text-white font-bold">{user.name.charAt(0).toUpperCase()}</AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56 mt-2">
        <div className="px-2 py-1.5 text-sm font-semibold text-slate-500">My Account</div>
        <div className="h-px bg-slate-200 dark:bg-slate-800 my-1" />
        <DropdownMenuItem className="cursor-pointer font-medium" onClick={() => router.push('/faculty/settings-security')}>
          <User className="mr-2 h-4 w-4" /> Profile
        </DropdownMenuItem>
        <DropdownMenuItem className="cursor-pointer font-medium" onClick={() => router.push('/faculty/settings-security')}>
          <Settings className="mr-2 h-4 w-4" /> Settings
        </DropdownMenuItem>
        <div className="h-px bg-slate-200 dark:bg-slate-800 my-1" />
        <DropdownMenuItem className="cursor-pointer font-medium text-red-600 focus:text-red-700 focus:bg-red-50 dark:focus:bg-red-950/50" onClick={handleLogout}>
          <LogOut className="mr-2 h-4 w-4" /> Logout
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
