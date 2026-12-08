'use client'

import { useState, useCallback } from 'react'
import { LayoutDashboard, FileText, BookOpen, Calendar, CheckSquare, FolderOpen, Clock, Layers, Target, TrendingUp, Trophy, StickyNote, BarChart, Users, Award, Bell, Bookmark, MessageSquare, HelpCircle, Bot, Lock, User, Compass, ClipboardCheck, Radio, Video, ClipboardList, Activity, CalendarCheck, ShieldAlert, MonitorPlay, MessageCircle, Settings2, LayoutTemplate, CheckCircle2, Loader2, User as UserIcon, Camera, Upload } from 'lucide-react'
import { toggleStudentNavItem, updateFacultyPreferences, updateFacultyProfile } from '@/app/actions/faculty-settings'
import { UploadButton } from '@/lib/uploadthing'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'

import { navItems as ALL_STUDENT_ITEMS } from '@/components/layout/DashboardLayout'
import { updateUrlQuery } from '@/lib/url-state'

export default function SettingsClient({ 
  initialDisabledItems, 
  initialPreferences,
  initialUser,
  initialTab = 'profile',
}: { 
  initialDisabledItems: string[],
  initialPreferences: any,
  initialUser?: any,
  initialTab?: 'profile' | 'navigation' | 'security' | 'classroom',
}) {
  const [activeTab, setActiveTab] = useState<'profile' | 'navigation' | 'security' | 'classroom'>(initialTab)

  const switchTab = (tab: 'profile' | 'navigation' | 'security' | 'classroom') => {
    setActiveTab(tab)
    updateUrlQuery({ tab: tab === 'profile' ? null : tab })
  }

  // Profile State
  const [profileData, setProfileData] = useState({
    name: initialUser?.name || '',
    profilePhoto: initialUser?.profilePhoto || '',
    password: ''
  })
  const [savingProfile, setSavingProfile] = useState(false)
  const [profileSuccess, setProfileSuccess] = useState(false)
  
  // Navigation State
  const [disabledItems, setDisabledItems] = useState<string[]>(initialDisabledItems)
  const [navLoading, setNavLoading] = useState<string | null>(null)
  
  // Preferences State
  const [preferences, setPreferences] = useState(initialPreferences || {
    strictProctoring: false,
    maxTabSwitches: 3,
    showResultsImmediately: true,
    allowDirectMessaging: true
  })
  const [savingPrefs, setSavingPrefs] = useState(false)
  const [saveSuccess, setSaveSuccess] = useState(false)

  // --- Handlers ---
  const handleNavToggle = async (itemName: string) => {
    setNavLoading(itemName)
    const isCurrentlyDisabled = disabledItems.includes(itemName)
    const newDisabledItems = isCurrentlyDisabled 
      ? disabledItems.filter(i => i !== itemName)
      : [...disabledItems, itemName]
      
    setDisabledItems(newDisabledItems)
    await toggleStudentNavItem(itemName, !isCurrentlyDisabled)
    setNavLoading(null)
  }

  const handlePrefChange = (key: string, value: any) => {
    setPreferences((prev: any) => ({ ...prev, [key]: value }))
  }

  const savePreferences = async () => {
    setSavingPrefs(true)
    await updateFacultyPreferences(preferences)
    setSavingPrefs(false)
    setSaveSuccess(true)
    setTimeout(() => setSaveSuccess(false), 3000)
  }

  const saveProfile = async () => {
    setSavingProfile(true)
    const res = await updateFacultyProfile(profileData)
    setSavingProfile(false)
    if (res.success) {
      setProfileSuccess(true)
      setTimeout(() => setProfileSuccess(false), 3000)
    }
  }

  return (
    <div className="space-y-6">
      
      {/* Tabs */}
      <div className="flex space-x-1 bg-slate-100 dark:bg-slate-800/50 p-1 rounded-xl w-full max-w-4xl border border-slate-200 dark:border-slate-800 overflow-x-auto">
        <button
          onClick={() => switchTab('profile')}
          className={`shrink-0 flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg font-medium text-sm transition-all ${
            activeTab === 'profile' ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-200/50 dark:hover:bg-slate-700/50'
          }`}
        >
          <UserIcon className="w-4 h-4" /> My Profile
        </button>
        <button
          onClick={() => switchTab('navigation')}
          className={`shrink-0 flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg font-medium text-sm transition-all ${
            activeTab === 'navigation' ? 'bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-200/50 dark:hover:bg-slate-700/50'
          }`}
        >
          <LayoutTemplate className="w-4 h-4" /> Student Sidebar
        </button>
        <button
          onClick={() => switchTab('security')}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg font-medium text-sm transition-all ${
            activeTab === 'security' ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-200/50 dark:hover:bg-slate-700/50'
          }`}
        >
          <ShieldAlert className="w-4 h-4" /> Exam Security
        </button>
        <button
          onClick={() => switchTab('classroom')}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg font-medium text-sm transition-all ${
            activeTab === 'classroom' ? 'bg-white dark:bg-slate-900 text-amber-600 dark:text-amber-400 shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-200/50 dark:hover:bg-slate-700/50'
          }`}
        >
          <Users className="w-4 h-4" /> Classroom Rules
        </button>
      </div>

      {/* Tab: Profile */}
      {activeTab === 'profile' && (
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-300">
          <div className="p-6 border-b border-slate-200 dark:border-slate-800">
            <h3 className="font-bold text-lg text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <UserIcon className="w-5 h-5 text-blue-500" /> 
              My Profile Settings
            </h3>
            <p className="text-sm text-slate-500 mt-1 max-w-3xl">Manage your educator account details and secure your password.</p>
          </div>
          
          <div className="p-6 space-y-6 max-w-2xl">
            <div className="flex items-center gap-6 pb-6 border-b border-slate-100 dark:border-slate-800">
              <Avatar className="h-24 w-24 border-4 border-slate-100 dark:border-slate-800">
                <AvatarImage src={profileData.profilePhoto} alt="Profile" className="object-cover" />
                <AvatarFallback className="bg-emerald-600 text-white font-bold text-2xl">{profileData.name?.charAt(0).toUpperCase()}</AvatarFallback>
              </Avatar>
              <div className="space-y-2">
                <h4 className="font-semibold text-slate-800 dark:text-slate-100">Profile Photo</h4>
                <p className="text-sm text-slate-500 max-w-xs">Upload a clear photo to help students recognize you.</p>
                <UploadButton
                  endpoint="syllabusUploader"
                  onClientUploadComplete={(res) => {
                    if (res && res[0]) {
                      setProfileData(prev => ({ ...prev, profilePhoto: res[0].url }))
                    }
                  }}
                  onUploadError={(error: Error) => {
                    alert(`ERROR! ${error.message}`);
                  }}
                  appearance={{
                    button: "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 font-medium text-sm px-4 py-2 rounded-lg h-auto",
                    allowedContent: "hidden"
                  }}
                  content={{
                    button: ({ ready }) => {
                      if (ready) return <div className="flex items-center gap-2"><Upload className="w-4 h-4"/> Upload New</div>
                      return "Loading..."
                    }
                  }}
                />
              </div>
            </div>

            <div className="space-y-4 pb-6 border-b border-slate-100 dark:border-slate-800">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Full Name</label>
                <input 
                  type="text" 
                  value={profileData.name}
                  onChange={(e) => setProfileData(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-4 py-2.5 text-slate-900 dark:text-white outline-none focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 p-3.5">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 block mb-1">
                    Faculty ID
                  </span>
                  <span className="text-sm font-semibold text-slate-900 dark:text-white break-all">
                    {initialUser?.facultyId || 'Not Assigned'}
                  </span>
                </div>

                <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 p-3.5">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 block mb-1">
                    Email Address
                  </span>
                  <span className="text-sm font-semibold text-slate-900 dark:text-white break-all">
                    {initialUser?.email?.replace(/noemail_.*/, 'No Email') || 'Not Provided'}
                  </span>
                </div>

                <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 p-3.5 sm:col-span-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 block mb-2">
                    Subjects Taught
                  </span>
                  {initialUser?.subjectsTaught?.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {initialUser.subjectsTaught.map((sub: string, i: number) => (
                        <span
                          key={i}
                          className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300"
                        >
                          {sub}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <span className="text-sm text-slate-500 dark:text-slate-400">None assigned</span>
                  )}
                </div>

                <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 p-3.5">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 block mb-2">
                    Sections Assigned
                  </span>
                  {initialUser?.sectionsTaught?.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {initialUser.sectionsTaught.map((sec: string, i: number) => (
                        <span
                          key={i}
                          className="px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300"
                        >
                          {sec}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <span className="text-sm text-slate-500 dark:text-slate-400">None assigned</span>
                  )}
                </div>

                <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 p-3.5">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 block mb-2">
                    Batches Assigned
                  </span>
                  {initialUser?.batchesTaught?.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {initialUser.batchesTaught.map((batch: string, i: number) => (
                        <span
                          key={i}
                          className="px-2.5 py-1 rounded-full text-xs font-semibold bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300"
                        >
                          {batch}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <span className="text-sm text-slate-500 dark:text-slate-400">None assigned</span>
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-4 pb-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">New Password</label>
                <input 
                  type="password" 
                  placeholder="Leave blank to keep unchanged"
                  value={profileData.password}
                  onChange={(e) => setProfileData(prev => ({ ...prev, password: e.target.value }))}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-4 py-2.5 text-slate-900 dark:text-white outline-none focus:border-blue-500"
                />
              </div>
            </div>
          </div>
          
          <div className="p-6 bg-slate-50 dark:bg-slate-900/50 flex justify-end">
            <button 
              onClick={saveProfile}
              disabled={savingProfile}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium transition-colors flex items-center gap-2"
            >
              {savingProfile ? 'Saving...' : profileSuccess ? 'Saved!' : 'Save Profile'}
            </button>
          </div>
        </div>
      )}

      {/* Tab: Navigation Control */}
      {activeTab === 'navigation' && (
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-300">
          <div className="p-6 border-b border-slate-200 dark:border-slate-800">
            <h3 className="font-bold text-lg text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <LayoutTemplate className="w-5 h-5 text-emerald-500" /> 
              Student Navigation Control
            </h3>
            <p className="text-sm text-slate-500 mt-1 max-w-3xl">Enable or disable specific features for students assigned to your section. Disabled features will be hidden from their sidebar instantly.</p>
          </div>
          
          <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {ALL_STUDENT_ITEMS.map((item) => {
              const isEnabled = !disabledItems.includes(item.name)
              const isChanging = navLoading === item.name
              
              return (
                <div 
                  key={item.name} 
                  className={`flex items-center justify-between p-4 rounded-xl border transition-all ${
                    isEnabled 
                      ? 'border-emerald-200 dark:border-emerald-900/50 bg-emerald-50/50 dark:bg-emerald-900/10' 
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/30'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${isEnabled ? 'bg-emerald-100 dark:bg-emerald-900/50 text-emerald-600' : 'bg-slate-200 dark:bg-slate-700 text-slate-400'}`}>
                      <item.icon className="w-5 h-5" />
                    </div>
                    <div>
                      <span className={`font-medium block ${isEnabled ? 'text-slate-800 dark:text-slate-200' : 'text-slate-500 dark:text-slate-400 line-through opacity-70'}`}>
                        {item.name}
                      </span>
                      <span className={`text-[10px] font-bold uppercase tracking-wider ${isEnabled ? 'text-emerald-600' : 'text-slate-400'}`}>
                        {isEnabled ? 'Enabled' : 'Hidden'}
                      </span>
                    </div>
                  </div>
                  
                  <button
                    onClick={() => handleNavToggle(item.name)}
                    disabled={isChanging}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${
                      isEnabled ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-600'
                    } ${isChanging ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        isEnabled ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Tab: Security */}
      {activeTab === 'security' && (
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-300">
          <div className="p-6 border-b border-slate-200 dark:border-slate-800">
            <h3 className="font-bold text-lg text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-indigo-500" /> 
              Exam Security Defaults
            </h3>
            <p className="text-sm text-slate-500 mt-1 max-w-3xl">Set the default anti-cheat and proctoring parameters applied to exams you create.</p>
          </div>
          
          <div className="p-6 space-y-6">
            <div className="flex items-start justify-between gap-6 pb-6 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h4 className="font-semibold text-slate-800 dark:text-slate-100 mb-1">Strict Proctoring Mode</h4>
                <p className="text-sm text-slate-500">Requires students to remain in fullscreen mode. Exiting fullscreen will auto-flag the submission.</p>
              </div>
              <button
                onClick={() => handlePrefChange('strictProctoring', !preferences.strictProctoring)}
                className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                  preferences.strictProctoring ? 'bg-indigo-500' : 'bg-slate-300 dark:bg-slate-600'
                }`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${preferences.strictProctoring ? 'translate-x-6' : 'translate-x-1'}`} />
              </button>
            </div>

            <div className="flex items-start justify-between gap-6 pb-6 border-b border-slate-100 dark:border-slate-800">
              <div className="flex-1">
                <h4 className="font-semibold text-slate-800 dark:text-slate-100 mb-1">Maximum Tab Switches</h4>
                <p className="text-sm text-slate-500">The number of times a student can switch browser tabs before their exam is automatically terminated.</p>
              </div>
              <div className="w-32">
                <input 
                  type="number" 
                  min="0" 
                  max="10" 
                  value={preferences.maxTabSwitches}
                  onChange={(e) => handlePrefChange('maxTabSwitches', parseInt(e.target.value) || 0)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white outline-none focus:border-indigo-500"
                />
              </div>
            </div>
          </div>
          
          <div className="p-6 bg-slate-50 dark:bg-slate-900/50 flex justify-end">
            <button 
              onClick={savePreferences}
              disabled={savingPrefs}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-lg font-medium transition-colors flex items-center gap-2"
            >
              {savingPrefs ? 'Saving...' : saveSuccess ? 'Saved!' : 'Save Security Settings'}
            </button>
          </div>
        </div>
      )}

      {/* Tab: Classroom Rules */}
      {activeTab === 'classroom' && (
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-300">
          <div className="p-6 border-b border-slate-200 dark:border-slate-800">
            <h3 className="font-bold text-lg text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <Users className="w-5 h-5 text-amber-500" /> 
              Classroom & Content Rules
            </h3>
            <p className="text-sm text-slate-500 mt-1 max-w-3xl">Configure general rules for communication and result visibility for your assigned section.</p>
          </div>
          
          <div className="p-6 space-y-6">
            <div className="flex items-start justify-between gap-6 pb-6 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h4 className="font-semibold text-slate-800 dark:text-slate-100 mb-1">Show Results Immediately</h4>
                <p className="text-sm text-slate-500">Students can view their scores and correct answers immediately after submitting an assessment.</p>
              </div>
              <button
                onClick={() => handlePrefChange('showResultsImmediately', !preferences.showResultsImmediately)}
                className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                  preferences.showResultsImmediately ? 'bg-amber-500' : 'bg-slate-300 dark:bg-slate-600'
                }`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${preferences.showResultsImmediately ? 'translate-x-6' : 'translate-x-1'}`} />
              </button>
            </div>

            <div className="flex items-start justify-between gap-6 pb-6 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h4 className="font-semibold text-slate-800 dark:text-slate-100 mb-1">Allow Direct Messaging</h4>
                <p className="text-sm text-slate-500">Allows students in your section to send direct messages to you through the platform.</p>
              </div>
              <button
                onClick={() => handlePrefChange('allowDirectMessaging', !preferences.allowDirectMessaging)}
                className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                  preferences.allowDirectMessaging ? 'bg-amber-500' : 'bg-slate-300 dark:bg-slate-600'
                }`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${preferences.allowDirectMessaging ? 'translate-x-6' : 'translate-x-1'}`} />
              </button>
            </div>
          </div>
          
          <div className="p-6 bg-slate-50 dark:bg-slate-900/50 flex justify-end">
            <button 
              onClick={savePreferences}
              disabled={savingPrefs}
              className="bg-amber-600 hover:bg-amber-700 text-white px-6 py-2 rounded-lg font-medium transition-colors flex items-center gap-2"
            >
              {savingPrefs ? 'Saving...' : saveSuccess ? 'Saved!' : 'Save Classroom Rules'}
            </button>
          </div>
        </div>
      )}

    </div>
  )
}
