'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { AlertTriangle, Maximize, Play, CheckCircle2, ChevronRight, ChevronLeft, Clock, Pause, LogOut, PanelRightClose, PanelRightOpen, ShieldAlert, ZoomIn, ZoomOut, Moon, Sun, Loader2, Wifi, Monitor, Video, Mic, XCircle, RefreshCw, ArrowRight, ArrowLeft, MapPin, Globe, Cpu, CheckSquare } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ThemeToggle } from '@/components/ThemeToggle'
import { submitTestScore } from '../actions'
import { useRouter } from 'next/navigation'

export function TestPlayerClient({ test, userName }: { test: any, userName?: string }) {
  const [hasStarted, setHasStarted] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [isFinished, setIsFinished] = useState(false)
  
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [slideDirection, setSlideDirection] = useState<'right' | 'left'>('right')
  
  const changeQuestion = (newIndex: number) => {
    if (newIndex === currentQuestionIndex) return
    setSlideDirection(newIndex > currentQuestionIndex ? 'right' : 'left')
    setCurrentQuestionIndex(newIndex)
  }

  const [answers, setAnswers] = useState<Record<number, number>>({})
  const [score, setScore] = useState<number | null>(test.score)
  const [timeLeft, setTimeLeft] = useState(test.questions.length * 60)
  
  // New features state
  const [isPaused, setIsPaused] = useState(false)
  const [isPaletteOpen, setIsPaletteOpen] = useState(true)
  const [tabViolation, setTabViolation] = useState(false)
  const [zoomLevel, setZoomLevel] = useState(1)

  useEffect(() => {
    if (typeof window !== 'undefined' && window.innerWidth < 768) {
      setIsPaletteOpen(false)
    }
  }, [])
  
  // Persistence & Loading state
  const [savedStateLoaded, setSavedStateLoaded] = useState(false)
  const [isResuming, setIsResuming] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const isSubmittingRef = useRef(false)
  const [preTestStage, setPreTestStage] = useState<'env-check' | 'guidelines'>('env-check')
  const [agreedToRules, setAgreedToRules] = useState(false)
  
  const [envChecks, setEnvChecks] = useState({
    network: 'pending' as 'pending' | 'checking' | 'passed' | 'failed',
    os: 'pending' as 'pending' | 'checking' | 'passed' | 'failed',
    ip: 'pending' as 'pending' | 'checking' | 'passed' | 'failed',
    location: 'pending' as 'pending' | 'checking' | 'passed' | 'failed',
    system: 'pending' as 'pending' | 'checking' | 'passed' | 'failed',
    media: 'pending' as 'pending' | 'checking' | 'passed' | 'failed'
  })
  
  const [sysInfo, setSysInfo] = useState({ ip: '', location: '', os: '' })

  const runEnvironmentChecks = useCallback(async () => {
    setSysInfo({ ip: '', location: '', os: '' })
    setEnvChecks({ network: 'checking', os: 'pending', ip: 'pending', location: 'pending', system: 'pending', media: 'pending' })
    
    // 1. Network Real-Time Check
    if (!navigator.onLine) {
      setEnvChecks(p => ({ ...p, network: 'failed' }))
      return
    }
    setEnvChecks(p => ({ ...p, network: 'passed', os: 'checking' }))
    
    // 2. Real-Time OS Detection
    let detectedOs = "Unknown"
    const ua = navigator.userAgent
    if (ua.indexOf("Win") !== -1) detectedOs = "Windows"
    else if (ua.indexOf("Android") !== -1) detectedOs = "Android"
    else if (ua.indexOf("iPhone") !== -1 || ua.indexOf("iPad") !== -1 || ua.indexOf("iPod") !== -1) detectedOs = "iOS"
    else if (ua.indexOf("Mac") !== -1) detectedOs = "MacOS"
    else if (ua.indexOf("Linux") !== -1) detectedOs = "Linux"
    const winMatch = ua.match(/Windows NT (\d+\.\d+)/)
    if (winMatch) {
      if (winMatch[1] === '10.0') detectedOs = "Windows 10/11"
      else if (winMatch[1] === '6.3') detectedOs = "Windows 8.1"
      else if (winMatch[1] === '6.2') detectedOs = "Windows 8"
      else if (winMatch[1] === '6.1') detectedOs = "Windows 7"
    }
    setSysInfo(p => ({ ...p, os: detectedOs }))

    const isSecure = window.isSecureContext || window.location.hostname === 'localhost'
    setEnvChecks(p => ({
      ...p,
      os: 'passed',
      ip: 'checking',
      location: 'checking',
      system: isSecure ? 'passed' : 'failed',
      media: isSecure ? 'checking' : 'failed',
    }))

    // Run IP, Geolocation, and Media concurrently with short timeouts so pre-test never hangs
    const ipPromise = (async () => {
      try {
        const res = await fetch('https://api.ipify.org?format=json', { signal: AbortSignal.timeout(2500) })
        if (res.ok) {
          const data = await res.json()
          setSysInfo(p => ({ ...p, ip: data.ip || 'Verified' }))
        } else {
          setSysInfo(p => ({ ...p, ip: 'Hidden/Blocked' }))
        }
      } catch {
        setSysInfo(p => ({ ...p, ip: 'Hidden/Blocked' }))
      } finally {
        setEnvChecks(p => ({ ...p, ip: 'passed' }))
      }
    })()

    const locationPromise = new Promise<void>((resolve) => {
      if (!('geolocation' in navigator)) {
        setSysInfo(p => ({ ...p, location: 'Unsupported' }))
        setEnvChecks(p => ({ ...p, location: 'failed' }))
        resolve()
        return
      }
      
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords
          try {
            const geoRes = await fetch(
              `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`,
              { signal: AbortSignal.timeout(2500) }
            )
            const geoData = await geoRes.json()
            const city = geoData.address?.city || geoData.address?.town || geoData.address?.state
            const country = geoData.address?.country
            setSysInfo(p => ({ ...p, location: city && country ? `${city}, ${country}` : `Lat: ${latitude.toFixed(2)}, Lng: ${longitude.toFixed(2)}` }))
          } catch {
            setSysInfo(p => ({ ...p, location: `Lat: ${latitude.toFixed(4)}, Lng: ${longitude.toFixed(4)}` }))
          }
          setEnvChecks(p => ({ ...p, location: 'passed' }))
          resolve()
        },
        () => {
          setSysInfo(p => ({ ...p, location: 'Permission Denied' }))
          setEnvChecks(p => ({ ...p, location: 'failed' }))
          resolve()
        },
        { enableHighAccuracy: false, timeout: 5000, maximumAge: 60000 }
      )
    })

    const mediaPromise = (async () => {
      if (!isSecure) return
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true })
        stream.getTracks().forEach(track => track.stop())
        setEnvChecks(p => ({ ...p, media: 'passed' }))
      } catch {
        setEnvChecks(p => ({ ...p, media: 'failed' }))
      }
    })()

    await Promise.all([ipPromise, locationPromise, mediaPromise])
  }, [])

  useEffect(() => {
    if (test.status !== 'completed' && !hasStarted && savedStateLoaded && preTestStage === 'env-check') {
      runEnvironmentChecks()
    }
  }, [hasStarted, savedStateLoaded, preTestStage, runEnvironmentChecks, test.status])
  
  const playerRef = useRef<HTMLDivElement>(null)
  const router = useRouter()

  // Load Saved State on Mount
  useEffect(() => {
    if (test.status !== 'completed') {
      const saved = localStorage.getItem(`mockTest_${test._id}`)
      if (saved) {
        try {
          const parsed = JSON.parse(saved)
          setAnswers(parsed.answers || {})
          if (parsed.timeLeft) setTimeLeft(parsed.timeLeft)
          if (parsed.currentQuestionIndex) setCurrentQuestionIndex(parsed.currentQuestionIndex)
          if (parsed.violations) setViolations(parsed.violations)
          if (parsed.sysInfo) setSysInfo(parsed.sysInfo)
          if (parsed.hasStarted) setHasStarted(true)
          setIsResuming(true)
        } catch (e) {
          console.error('Failed to parse saved test state')
        }
      }
    }
    setSavedStateLoaded(true)
  }, [test._id, test.status])

  const [violations, setViolations] = useState({ tabSwitches: 0, fullscreenExits: 0 })

  const answersRef = useRef(answers)
  const timeLeftRef = useRef(timeLeft)
  const violationsRef = useRef(violations)
  const sysInfoRef = useRef(sysInfo)
  const currentIdxRef = useRef(currentQuestionIndex)

  useEffect(() => { answersRef.current = answers }, [answers])
  useEffect(() => { timeLeftRef.current = timeLeft }, [timeLeft])
  useEffect(() => { violationsRef.current = violations }, [violations])
  useEffect(() => { sysInfoRef.current = sysInfo }, [sysInfo])
  useEffect(() => { currentIdxRef.current = currentQuestionIndex }, [currentQuestionIndex])

  // Save State immediately when answers/question/violations change (avoids 1-second localStorage lag)
  useEffect(() => {
    if (hasStarted && !isFinished && !isLoading) {
      try {
        localStorage.setItem(`mockTest_${test._id}`, JSON.stringify({
          hasStarted: true,
          answers,
          timeLeft: timeLeftRef.current,
          currentQuestionIndex,
          violations,
          sysInfo: sysInfoRef.current
        }))
      } catch {
        // Ignore storage errors
      }
    }
  }, [answers, currentQuestionIndex, violations, hasStarted, isFinished, isLoading, test._id])

  // Periodic local checkpoint every 10s + beforeunload flush
  useEffect(() => {
    if (!hasStarted || isFinished || isLoading) return
    const saveSnapshot = () => {
      try {
        localStorage.setItem(`mockTest_${test._id}`, JSON.stringify({
          hasStarted: true,
          answers: answersRef.current,
          timeLeft: timeLeftRef.current,
          currentQuestionIndex: currentIdxRef.current,
          violations: violationsRef.current,
          sysInfo: sysInfoRef.current
        }))
      } catch {
        // Ignore storage errors
      }
    }
    const localTimer = setInterval(saveSnapshot, 10000)
    window.addEventListener('beforeunload', saveSnapshot)
    return () => {
      clearInterval(localTimer)
      window.removeEventListener('beforeunload', saveSnapshot)
    }
  }, [hasStarted, isFinished, isLoading, test._id])

  // Fullscreen Detection
  useEffect(() => {
    const handleFullscreenChange = () => {
      const currentlyFullscreen = !!document.fullscreenElement
      if (!currentlyFullscreen && isFullscreen && hasStarted && !isFinished && !isLoading && !isPaused) {
         setViolations(v => ({ ...v, fullscreenExits: v.fullscreenExits + 1 }))
      }
      setIsFullscreen(currentlyFullscreen)
    }
    document.addEventListener('fullscreenchange', handleFullscreenChange)
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange)
  }, [isFullscreen, hasStarted, isFinished, isLoading, isPaused])

  // Tab-Switch (Visibility) Anti-Cheat Detection
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden && hasStarted && !isFinished && isFullscreen && !isLoading) {
        setViolations(v => ({ ...v, tabSwitches: v.tabSwitches + 1 }))
        setTabViolation(true)
        setIsPaused(true)
        if (document.fullscreenElement) {
           document.exitFullscreen().catch(() => {})
        }
      }
    }
    document.addEventListener('visibilitychange', handleVisibilityChange)
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange)
  }, [hasStarted, isFinished, isFullscreen, isLoading])

  // Keyboard & Context Menu Block (Strict Anti-Cheat)
  useEffect(() => {
    const blockEverything = (e: Event | KeyboardEvent | ClipboardEvent | MouseEvent) => {
      if (hasStarted && !isFinished && !isLoading) {
        if (e.type === 'contextmenu' || e.type.startsWith('key') || e.type === 'copy' || e.type === 'paste' || e.type === 'cut') {
          e.preventDefault()
          e.stopPropagation()
          e.returnValue = false
          return false
        }
      }
    }
    const events = ['keydown', 'keyup', 'keypress', 'contextmenu', 'copy', 'cut', 'paste']
    events.forEach(evt => document.addEventListener(evt, blockEverything, { capture: true, passive: false }))
    return () => {
      events.forEach(evt => document.removeEventListener(evt, blockEverything, { capture: true }))
    }
  }, [hasStarted, isFinished, isLoading])

  const handleSubmitTest = useCallback(async (autoSubmit = false) => {
    if (isSubmittingRef.current) return
    if (!autoSubmit && !confirm('Are you sure you want to submit your test?')) return

    isSubmittingRef.current = true
    setIsSubmitting(true)
    setSubmitError(null)

    const latestAnswers = answersRef.current
    const latestViolations = violationsRef.current
    const latestSysInfo = sysInfoRef.current

    let finalScore = 0
    test.questions.forEach((q: any, i: number) => {
      if (latestAnswers[i] === q.correctAnswer) finalScore++
    })

    let lastError: any = null
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        if (attempt > 0) {
          await new Promise((r) => setTimeout(r, 400 * attempt))
        }
        await submitTestScore(test._id, finalScore, test.questions.length, latestSysInfo, latestViolations, latestAnswers)
        setScore(finalScore)
        setIsFinished(true)
        setIsFullscreen(false)
        if (document.fullscreenElement) {
          document.exitFullscreen().catch(() => {})
        }
        localStorage.removeItem(`mockTest_${test._id}`)
        isSubmittingRef.current = false
        setIsSubmitting(false)
        return
      } catch (err: any) {
        lastError = err
        console.error(`Mock test submit attempt ${attempt + 1} failed:`, err)
      }
    }

    isSubmittingRef.current = false
    setIsSubmitting(false)
    setSubmitError(lastError?.message || 'Network/server busy while saving test. Please click Retry Submit.')
  }, [test._id, test.questions])

  // Timer Logic
  useEffect(() => {
    if (!hasStarted || isFinished || isPaused || !isFullscreen || isLoading) return
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer)
          handleSubmitTest(true)
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(timer)
  }, [hasStarted, isFinished, isPaused, isFullscreen, isLoading, handleSubmitTest])

  const startLoadingSequence = () => {
    setIsLoading(true)
    setTimeout(() => {
      setIsLoading(false)
      setHasStarted(true)
      setIsPaused(false)
      setTabViolation(false)
    }, 800)
  }

  const handleStartOrResume = () => {
    const promise = document.documentElement.requestFullscreen?.()
    if (promise !== undefined) {
      promise.then(() => {
        setIsFullscreen(true)
        startLoadingSequence()
      }).catch((err) => {
        console.warn("Fullscreen API failed.", err)
        alert("Your browser is blocking Fullscreen mode. Please click the icon in your URL bar and 'Allow' Fullscreen.")
      })
    } else {
      setIsFullscreen(true)
      startLoadingSequence()
    }
  }

  const requestFullscreen = () => {
    const promise = document.documentElement.requestFullscreen?.()
    if (promise !== undefined) {
      promise.then(() => {
        setIsFullscreen(true)
        if (!tabViolation) setIsPaused(false)
      }).catch((err) => {
        console.warn("Fullscreen API failed.", err)
        alert("Your browser is blocking Fullscreen mode. Please click the icon in your URL bar and 'Allow' Fullscreen.")
      })
    }
  }

  const handleSelectAnswer = (optIndex: number) => {
    setAnswers(prev => ({ ...prev, [currentQuestionIndex]: optIndex }))
  }

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60)
    const s = seconds % 60
    return `${m}:${s.toString().padStart(2, '0')}`
  }

  const formattedDate = new Date(test.createdAt || Date.now()).toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  })
  
  const shortDate = new Date(test.createdAt || Date.now()).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric'
  })

  // ALREADY COMPLETED STATE
  const [showDetails, setShowDetails] = useState(test.status === 'completed')

  if (test.status === 'completed' || isFinished) {
    console.log('Rendering completed test:', test)
    console.log('envDetails:', test.environmentDetails)
    console.log('sysInfo:', sysInfo)
    console.log('violations:', test.violations)

    const displayScore = isFinished ? score : test.score
    const totalScore = isFinished ? test.questions.length : test.totalScore
    const envDetailsToUse = isFinished ? sysInfo : test.environmentDetails
    const violationsToUse = isFinished ? violations : test.violations

    if (showDetails) {
      return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col p-6 items-center">
          <div className="w-full max-w-3xl flex justify-between items-center mb-8">
             <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Test Report</h1>
             <Button onClick={() => router.push('/mock-tests')} variant="outline" className="gap-2">
               <ArrowRight className="w-4 h-4 rotate-180" /> Back to Dashboard
             </Button>
          </div>
          
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-8 max-w-3xl w-full shadow-xl border border-slate-200 dark:border-slate-800 mb-6">
             <h2 className="text-3xl font-black text-indigo-600 dark:text-indigo-400 mb-2">{test.title}</h2>
             <p className="text-slate-500 mb-8">Result & Security Audit</p>
             
             <div className="grid md:grid-cols-3 gap-6 mb-8">
               <div className="bg-indigo-50 dark:bg-indigo-950/30 p-6 rounded-xl border border-indigo-100 dark:border-indigo-900/50 flex flex-col items-center justify-center text-center">
                 <span className="text-sm font-bold text-indigo-400 uppercase tracking-wider mb-2">Final Score</span>
                 <span className="text-5xl font-black text-indigo-600 dark:text-indigo-400">{displayScore} <span className="text-2xl text-indigo-300">/ {totalScore}</span></span>
               </div>
               
               <div className="md:col-span-2 space-y-4">
                 <h3 className="font-bold flex items-center gap-2 text-slate-700 dark:text-slate-200"><ShieldAlert className="w-5 h-5 text-amber-500" /> Security Log</h3>
                 
                 <div className="grid grid-cols-2 gap-3">
                   <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-lg border border-slate-200 dark:border-slate-800">
                     <span className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Location</span>
                     <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{envDetailsToUse?.location || 'Unknown'}</span>
                   </div>
                   <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-lg border border-slate-200 dark:border-slate-800">
                     <span className="block text-[10px] uppercase font-bold text-slate-400 mb-1">IP Address</span>
                     <span className="text-sm font-mono text-slate-700 dark:text-slate-300">{envDetailsToUse?.ip || 'Unknown'}</span>
                   </div>
                   <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-lg border border-slate-200 dark:border-slate-800 col-span-2">
                     <span className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Device OS</span>
                     <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{envDetailsToUse?.os || 'Unknown'}</span>
                   </div>
                 </div>
               </div>
             </div>
             
             <div>
               <h3 className="font-bold flex items-center gap-2 text-slate-700 dark:text-slate-200 mb-4"><AlertTriangle className="w-5 h-5 text-red-500" /> Proctoring Violations</h3>
               <div className="grid sm:grid-cols-2 gap-4">
                 <div className={`p-4 rounded-xl border flex items-center justify-between ${(violationsToUse?.tabSwitches || 0) > 0 ? 'bg-red-50 border-red-200 text-red-700 dark:bg-red-950/20 dark:border-red-900/50 dark:text-red-400' : 'bg-green-50 border-green-200 text-green-700 dark:bg-green-950/20 dark:border-green-900/50 dark:text-green-400'}`}>
                   <div>
                     <span className="block font-bold">Tab Switches</span>
                     <span className="text-xs opacity-80">Navigating away from test</span>
                   </div>
                   <span className="text-2xl font-black">{violationsToUse?.tabSwitches || 0}</span>
                 </div>
                 <div className={`p-4 rounded-xl border flex items-center justify-between ${(violationsToUse?.fullscreenExits || 0) > 0 ? 'bg-red-50 border-red-200 text-red-700 dark:bg-red-950/20 dark:border-red-900/50 dark:text-red-400' : 'bg-green-50 border-green-200 text-green-700 dark:bg-green-950/20 dark:border-green-900/50 dark:text-green-400'}`}>
                   <div>
                     <span className="block font-bold">Fullscreen Escapes</span>
                     <span className="text-xs opacity-80">Exiting fullscreen mode</span>
                   </div>
                   <span className="text-2xl font-black">{violationsToUse?.fullscreenExits || 0}</span>
                 </div>
               </div>
             </div>

             <div className="mt-12">
               <h3 className="font-bold text-xl flex items-center gap-2 text-slate-800 dark:text-slate-100 mb-6">
                 <CheckSquare className="w-6 h-6 text-indigo-500" /> Question Breakdown
               </h3>
               
               <div className="space-y-6">
                 {test.questions.map((q: any, index: number) => {
                   // Fallback to current answers state if test.userAnswers is not available
                   const userAnswerIndex = test.userAnswers ? test.userAnswers[index] : answers[index]
                   const isCorrect = userAnswerIndex === q.correctAnswer
                   const didNotAnswer = userAnswerIndex === undefined || userAnswerIndex === null

                   return (
                     <div key={index} className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 text-left">
                       <div className="flex justify-between items-start gap-4 mb-3">
                         <div className="font-semibold text-slate-800 dark:text-slate-200">
                           <span className="text-slate-400 mr-2">Q{index + 1}.</span> 
                           {q.question}
                         </div>
                         <div className="shrink-0">
                           {isCorrect ? (
                             <span className="px-2 py-1 rounded-md bg-green-100 text-green-700 text-xs font-bold border border-green-200 flex items-center gap-1">
                               <CheckCircle2 className="w-3 h-3" /> Correct
                             </span>
                           ) : didNotAnswer ? (
                             <span className="px-2 py-1 rounded-md bg-slate-200 text-slate-700 text-xs font-bold border border-slate-300 flex items-center gap-1">
                               <LogOut className="w-3 h-3" /> Skipped
                             </span>
                           ) : (
                             <span className="px-2 py-1 rounded-md bg-red-100 text-red-700 text-xs font-bold border border-red-200 flex items-center gap-1">
                               <XCircle className="w-3 h-3" /> Incorrect
                             </span>
                           )}
                         </div>
                       </div>
                       
                       <div className="text-xs text-indigo-500 font-semibold uppercase tracking-wider mb-4">
                         Topic: {test.topic || 'General Aptitude'}
                       </div>

                       <div className="space-y-2 mt-4">
                         {q.options.map((opt: string, optIdx: number) => {
                           const isUserChoice = userAnswerIndex === optIdx
                           
                           let ringClass = "border-slate-200 dark:border-slate-800 opacity-70 text-slate-700 dark:text-slate-300"
                           let icon = <div className="w-5 h-5 rounded-full border border-slate-300 dark:border-slate-600 shrink-0" />
                           
                           if (isUserChoice) {
                             if (isCorrect) {
                               ringClass = "border-green-500 bg-green-50/80 dark:bg-green-900/20 text-green-700 dark:text-green-300"
                               icon = <div className="w-5 h-5 rounded-full border bg-green-500 border-green-500 text-white flex items-center justify-center shrink-0"><CheckCircle2 className="w-3 h-3" /></div>
                             } else {
                               ringClass = "border-red-500 bg-red-50/80 dark:bg-red-900/20 text-red-700 dark:text-red-300"
                               icon = <div className="w-5 h-5 rounded-full border bg-red-500 border-red-500 text-white flex items-center justify-center shrink-0"><CheckCircle2 className="w-3 h-3" /></div>
                             }
                           }

                           return (
                             <div key={optIdx} className={`p-3 rounded-lg border text-sm flex items-center gap-3 ${ringClass}`}>
                               {icon}
                               <span>{opt}</span>
                               {isUserChoice && <span className="ml-auto text-xs font-bold opacity-60">(Your Answer)</span>}
                             </div>
                           )
                         })}
                       </div>

                       <div className="mt-3 p-3 rounded-lg border bg-yellow-50/80 border-yellow-200 dark:bg-yellow-900/20 dark:border-yellow-900/50">
                         <span className="block text-[10px] uppercase font-bold opacity-90 text-yellow-700 dark:text-yellow-500 mb-1">Correct Answer</span>
                         <span className="text-sm font-bold text-yellow-800 dark:text-yellow-300">
                           {q.options[q.correctAnswer]}
                         </span>
                       </div>
                     </div>
                   )
                 })}
               </div>
             </div>
             
          </div>
        </div>
      )
    }

    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center p-6 text-center">
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-10 max-w-md w-full shadow-xl border border-slate-200 dark:border-slate-800">
          <CheckCircle2 className="w-20 h-20 text-green-500 mx-auto mb-6" />
          <h2 className="text-3xl font-bold mb-2">Test Completed</h2>
          <p className="text-slate-500 mb-8">{test.title}</p>
          
          <div className="bg-slate-50 dark:bg-slate-950 rounded-xl p-6 mb-8">
            <span className="block text-sm text-slate-500 font-medium mb-1">Your Score</span>
            <span className="text-5xl font-black text-indigo-600">{displayScore} <span className="text-2xl text-slate-400">/ {totalScore}</span></span>
          </div>
          
          <div className="space-y-3">
            <Button onClick={() => setShowDetails(true)} className="w-full bg-indigo-600 hover:bg-indigo-700 text-white gap-2 font-bold shadow-lg hover:scale-[1.02] transition-transform">
              <ShieldAlert className="w-4 h-4" /> View Detailed Report
            </Button>
            <Button variant="outline" onClick={() => router.push('/mock-tests')} className="w-full hover:scale-[1.02] transition-transform">
              Back to Dashboard
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div ref={playerRef} className="bg-slate-50 dark:bg-slate-950 flex-1 flex flex-col h-full w-full relative select-none">
      
      {/* FULLSCREEN LOADING SEQUENCE */}
      {(isLoading || isSubmitting) && (
        <div className="absolute inset-0 bg-slate-950/95 backdrop-blur-sm flex flex-col items-center justify-center text-white z-[200]">
           <Loader2 className="w-16 h-16 animate-spin text-indigo-500 mb-6" />
           <h2 className="text-2xl font-bold animate-pulse text-indigo-100">
             {isSubmitting ? 'Saving & Submitting Test...' : 'Initializing Exam Environment...'}
           </h2>
           <p className="text-slate-400 mt-2">
             {isSubmitting ? 'Securing your responses, please wait' : 'Securing session and loading questions'}
           </p>
        </div>
      )}

      {/* SUBMIT ERROR BANNER */}
      {submitError && !isFinished && (
        <div className="absolute top-20 left-1/2 -translate-x-1/2 z-[180] w-[92%] max-w-lg bg-red-50 dark:bg-red-950 border-2 border-red-500 text-red-800 dark:text-red-200 rounded-xl p-4 shadow-2xl flex items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-sm">Submission Failed</p>
              <p className="text-xs opacity-90">{submitError}</p>
            </div>
          </div>
          <Button
            size="sm"
            onClick={() => handleSubmitTest(true)}
            disabled={isSubmitting}
            className="bg-red-600 hover:bg-red-700 text-white shrink-0"
          >
            Retry Submit
          </Button>
        </div>
      )}

      {/* ENVIRONMENT CHECK SCREEN */}
      {!hasStarted && savedStateLoaded && preTestStage === 'env-check' && !isLoading && (
        <div className="flex-1 flex items-center justify-center p-3 sm:p-6 bg-slate-50 dark:bg-slate-950 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-8 max-w-lg w-full shadow-xl border border-slate-200 dark:border-slate-800 my-auto">
            <div className="flex items-center gap-3 sm:gap-4 mb-4 sm:mb-6">
              <button 
                onClick={() => router.push('/mock-tests')}
                className="p-2 -ml-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors"
                title="Back to Dashboard"
              >
                <ArrowLeft className="w-5 h-5 text-slate-500" />
              </button>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 sm:w-6 sm:h-6 text-indigo-500 shrink-0" /> Environment Check
              </h2>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-5 sm:mb-6">
              We are checking your system to ensure it meets the strict requirements for this examination.
            </p>
            
            {/* Stacked Checks Sequence */}
            <div className="space-y-2.5 sm:space-y-3 mb-6 sm:mb-8">
              {/* Network */}
              <div className="flex flex-wrap items-center justify-between gap-2 p-3 sm:p-4 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-2.5 sm:gap-3 text-sm sm:text-base text-slate-700 dark:text-slate-300 font-medium">
                  <Wifi className="w-5 h-5 text-slate-400 shrink-0" /> Network Connection
                </div>
                <div>
                  {envChecks.network === 'pending' && <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Waiting</span>}
                  {envChecks.network === 'checking' && <Loader2 className="w-5 h-5 animate-spin text-indigo-500" />}
                  {envChecks.network === 'passed' && <CheckCircle2 className="w-5 h-5 text-green-500" />}
                  {envChecks.network === 'failed' && <XCircle className="w-5 h-5 text-red-500" />}
                </div>
              </div>
              
              {/* OS / Device */}
              <div className="flex flex-wrap items-center justify-between gap-2 p-3 sm:p-4 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-2.5 sm:gap-3 text-sm sm:text-base text-slate-700 dark:text-slate-300 font-medium">
                  <Cpu className="w-5 h-5 text-slate-400 shrink-0" /> Device & OS Version
                </div>
                <div className="flex items-center gap-2 sm:gap-3">
                  {sysInfo.os && <span className="text-xs sm:text-sm font-medium text-indigo-600 dark:text-indigo-400">{sysInfo.os}</span>}
                  {envChecks.os === 'pending' && <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Waiting</span>}
                  {envChecks.os === 'checking' && <Loader2 className="w-5 h-5 animate-spin text-indigo-500" />}
                  {envChecks.os === 'passed' && <CheckCircle2 className="w-5 h-5 text-green-500" />}
                  {envChecks.os === 'failed' && <XCircle className="w-5 h-5 text-red-500" />}
                </div>
              </div>
              
              {/* IP Address */}
              <div className="flex flex-wrap items-center justify-between gap-2 p-3 sm:p-4 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-2.5 sm:gap-3 text-sm sm:text-base text-slate-700 dark:text-slate-300 font-medium">
                  <Globe className="w-5 h-5 text-slate-400 shrink-0" /> IP Address
                </div>
                <div className="flex items-center gap-2 sm:gap-3">
                  {sysInfo.ip && <span className="text-xs sm:text-sm font-mono text-slate-500 dark:text-slate-400 break-all">{sysInfo.ip}</span>}
                  {envChecks.ip === 'pending' && <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Waiting</span>}
                  {envChecks.ip === 'checking' && <Loader2 className="w-5 h-5 animate-spin text-indigo-500" />}
                  {envChecks.ip === 'passed' && <CheckCircle2 className="w-5 h-5 text-green-500" />}
                  {envChecks.ip === 'failed' && <XCircle className="w-5 h-5 text-red-500" />}
                </div>
              </div>
              
              {/* Location */}
              <div className="flex flex-wrap items-center justify-between gap-2 p-3 sm:p-4 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-2.5 sm:gap-3 text-sm sm:text-base text-slate-700 dark:text-slate-300 font-medium">
                  <MapPin className="w-5 h-5 text-slate-400 shrink-0" /> Live Location
                </div>
                <div className="flex items-center gap-2 sm:gap-3">
                  {sysInfo.location && <span className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400 text-right">{sysInfo.location}</span>}
                  {envChecks.location === 'pending' && <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Waiting</span>}
                  {envChecks.location === 'checking' && <Loader2 className="w-5 h-5 animate-spin text-indigo-500" />}
                  {envChecks.location === 'passed' && <CheckCircle2 className="w-5 h-5 text-green-500" />}
                  {envChecks.location === 'failed' && <XCircle className="w-5 h-5 text-red-500" />}
                </div>
              </div>
              
              {/* System Security */}
              <div className="flex flex-wrap items-center justify-between gap-2 p-3 sm:p-4 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-2.5 sm:gap-3 text-sm sm:text-base text-slate-700 dark:text-slate-300 font-medium">
                  <Monitor className="w-5 h-5 text-slate-400 shrink-0" /> Browser Security
                </div>
                <div>
                  {envChecks.system === 'pending' && <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Waiting</span>}
                  {envChecks.system === 'checking' && <Loader2 className="w-5 h-5 animate-spin text-indigo-500" />}
                  {envChecks.system === 'passed' && <CheckCircle2 className="w-5 h-5 text-green-500" />}
                  {envChecks.system === 'failed' && <XCircle className="w-5 h-5 text-red-500" />}
                </div>
              </div>

              {/* Media */}
              <div className="flex flex-wrap items-center justify-between gap-2 p-3 sm:p-4 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-2.5 sm:gap-3 text-sm sm:text-base text-slate-700 dark:text-slate-300 font-medium">
                  <div className="flex items-center gap-1 shrink-0"><Video className="w-5 h-5 text-slate-400" /><Mic className="w-5 h-5 text-slate-400" /></div>
                  Camera & Microphone
                </div>
                <div>
                  {envChecks.media === 'pending' && <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Waiting</span>}
                  {envChecks.media === 'checking' && <Loader2 className="w-5 h-5 animate-spin text-indigo-500" />}
                  {envChecks.media === 'passed' && <CheckCircle2 className="w-5 h-5 text-green-500" />}
                  {envChecks.media === 'failed' && <XCircle className="w-5 h-5 text-red-500" />}
                </div>
              </div>
            </div>

            {envChecks.media === 'failed' && (
              <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 text-sm rounded-xl border border-red-200 dark:border-red-800/30">
                <p className="font-bold mb-1">Permission Denied</p>
                <p>We cannot access your camera or microphone. If you previously blocked access, the browser will not ask again automatically.</p>
                <p className="mt-2 font-medium">To fix this: Click the lock icon (🔒) in your browser's address bar, set Camera and Microphone to "Allow", and then click Retry.</p>
              </div>
            )}
            
            <div className="flex gap-3">
              <Button onClick={runEnvironmentChecks} variant="outline" className="flex-1 gap-2 border-slate-200 dark:border-slate-800">
                <RefreshCw className={`w-4 h-4 ${envChecks.media === 'checking' || envChecks.system === 'checking' || envChecks.network === 'checking' || envChecks.os === 'checking' || envChecks.ip === 'checking' || envChecks.location === 'checking' ? 'animate-spin' : ''}`} /> Retry
              </Button>
              <Button 
                onClick={() => setPreTestStage('guidelines')} 
                disabled={Object.values(envChecks).some(status => status !== 'passed')}
                className="flex-1 gap-2 bg-indigo-600 hover:bg-indigo-700 text-white"
              >
                Continue <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* INSTRUCTIONS SCREEN (Before Start) */}
      {!hasStarted && savedStateLoaded && preTestStage === 'guidelines' && !isLoading && (
        <div className="flex-1 flex items-center justify-center p-3 sm:p-6 bg-slate-50 dark:bg-slate-950 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-8 max-w-2xl w-full shadow-xl border border-slate-200 dark:border-slate-800 my-auto">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-4 mb-4">
              <h1 className="text-2xl sm:text-3xl font-bold break-words">{test.title}</h1>
              {userName && (
                <div className="bg-slate-100 dark:bg-slate-800 px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-300 self-start sm:self-auto shrink-0">
                  Candidate: <span className="font-bold text-indigo-600 dark:text-indigo-400">{userName}</span>
                </div>
              )}
            </div>
            
            {isResuming && (
              <div className="bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 p-3.5 sm:p-4 rounded-xl mb-5 sm:mb-6 text-sm sm:text-base font-medium flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-green-600 dark:text-green-400 shrink-0" />
                Previous test session found. You can resume where you left off.
              </div>
            )}
            
            <div className="flex flex-wrap gap-2 sm:gap-4 mb-5 sm:mb-8">
              <span className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-2.5 sm:px-3 py-1 rounded-full text-xs sm:text-sm font-bold border border-slate-200 dark:border-slate-700">{formattedDate}</span>
              <span className="bg-indigo-100 text-indigo-700 px-2.5 sm:px-3 py-1 rounded-full text-xs sm:text-sm font-bold">{test.questions.length} Questions</span>
              <span className="bg-amber-100 text-amber-700 px-2.5 sm:px-3 py-1 rounded-full text-xs sm:text-sm font-bold">{formatTime(test.questions.length * 60)} Time Limit</span>
              <span className="bg-red-100 text-red-700 px-2.5 sm:px-3 py-1 rounded-full text-xs sm:text-sm font-bold">Strict Anti-Cheat Enabled</span>
            </div>
            
            <div className="space-y-3 sm:space-y-4 mb-5 sm:mb-6 text-sm sm:text-base text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-950 p-4 sm:p-6 rounded-xl border border-slate-200 dark:border-slate-800">
              <h3 className="font-bold text-slate-900 dark:text-white text-base sm:text-lg flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-red-500 shrink-0" /> Exam Guidelines & Rules
              </h3>
              <ul className="list-disc pl-5 space-y-2">
                <li>This test will run in <strong>Strict Fullscreen Mode</strong>.</li>
                <li><strong>NO TAB SWITCHING:</strong> If you switch to another tab or application, the test will instantly pause and log a violation in your permanent security audit.</li>
                <li><strong>NO ESCAPING:</strong> If you exit fullscreen mode, the test will instantly lock until you re-enable it, and a violation will be recorded.</li>
                <li><strong>ENVIRONMENT MONITORING:</strong> Your IP address, device operating system, and precise geographical location have been verified and will be attached to your final report.</li>
                <li><strong>HARDWARE PROCTORING:</strong> Your camera and microphone presence is verified. Ensure you remain in clear view throughout the exam.</li>
                <li><strong>NO EXTERNAL HELP:</strong> Use of mobile phones, smartwatches, external monitors, or calculators is strictly prohibited.</li>
                <li>The test will automatically submit exactly when the timer hits zero.</li>
              </ul>
            </div>
            
            <div className="flex items-start gap-3 mb-6 sm:mb-8 p-3.5 sm:p-4 bg-indigo-50/50 dark:bg-indigo-900/10 rounded-lg border border-indigo-100 dark:border-indigo-900/50">
              <input 
                type="checkbox" 
                id="agreeRules"
                checked={agreedToRules}
                onChange={(e) => setAgreedToRules(e.target.checked)}
                className="mt-1 w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-600 cursor-pointer shrink-0"
              />
              <label htmlFor="agreeRules" className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 font-medium cursor-pointer select-none">
                I have read and understood all the exam guidelines. I agree that my environment data and any violations will be permanently recorded in my test report.
              </label>
            </div>
            
            <Button 
              onClick={handleStartOrResume} 
              disabled={!agreedToRules}
              className={`w-full py-4 sm:py-6 text-base sm:text-lg font-bold gap-2 transition-all ${agreedToRules ? 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-600/20 hover:scale-[1.01]' : 'bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed'}`}
            >
              <Play className="w-5 h-5 sm:w-6 sm:h-6 fill-current" /> {isResuming ? 'Accept Rules & Resume Test' : 'Accept Rules & Start Test'}
            </Button>
          </div>
        </div>
      )}

      {/* FULLSCREEN VIOLATION OVERLAY */}
      {hasStarted && !isFullscreen && !isFinished && (
        <div className="absolute inset-0 bg-red-950/95 backdrop-blur-md z-[100] flex items-center justify-center p-4 sm:p-6 text-center">
          <div className="bg-white dark:bg-slate-900 p-6 sm:p-10 rounded-2xl shadow-[0_0_50px_rgba(220,38,38,0.3)] max-w-lg w-full border-2 border-red-500">
            <AlertTriangle className="w-16 h-16 sm:w-24 sm:h-24 text-red-500 mx-auto mb-4 sm:mb-6 animate-pulse" />
            <h2 className="text-2xl sm:text-3xl font-black text-red-600 dark:text-red-500 mb-3 sm:mb-4">FULLSCREEN VIOLATION</h2>
            <p className="text-slate-600 dark:text-slate-300 mb-6 sm:mb-8 text-sm sm:text-lg font-medium">
              You have exited fullscreen mode. The test timer is stopped and your exam is completely locked.
            </p>
            <Button onClick={requestFullscreen} className="w-full bg-red-600 hover:bg-red-700 text-white gap-2 font-bold shadow-xl hover:scale-105 transition-transform">
              <Maximize className="w-4 h-4" /> Re-enable Fullscreen
            </Button>
          </div>
        </div>
      )}

      {/* ACTIVE TEST SCREEN */}
      {hasStarted && isFullscreen && (
        <div className="flex-1 flex flex-col w-full h-full overflow-hidden">
          
          {/* Top Navbar */}
          <div className="h-14 sm:h-16 bg-gradient-to-r from-indigo-900 via-slate-800 to-indigo-950 border-b border-indigo-900/50 flex items-center justify-between px-3 sm:px-6 gap-2 shrink-0 z-10 shadow-lg">
            <div className="flex items-center gap-2 sm:gap-4 min-w-0">
              <span className="font-bold text-sm sm:text-lg text-white tracking-wide truncate max-w-[110px] sm:max-w-xs md:max-w-none">{test.title}</span>
              <span className="hidden lg:block text-indigo-300 text-sm font-medium border-l border-indigo-700/50 pl-4">{shortDate}</span>
              {userName && (
                <div className="hidden md:flex items-center gap-2 bg-indigo-950/50 border border-indigo-500/30 px-3 py-1 rounded-full text-indigo-100 text-sm">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                  {userName}
                </div>
              )}
            </div>
            
            {/* Timer */}
            <div className={`flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-5 py-1 sm:py-1.5 rounded-full font-mono text-sm sm:text-xl font-bold shadow-inner transition-colors shrink-0 ${timeLeft < 60 ? 'bg-red-500 text-white animate-pulse shadow-[0_0_15px_rgba(239,68,68,0.5)]' : 'bg-slate-900/60 border border-slate-700 text-indigo-200'}`}>
              <Clock className="w-4 h-4 sm:w-5 sm:h-5" />
              {formatTime(timeLeft)}
            </div>
            
            <div className="flex items-center gap-1 sm:gap-2">
              {/* Zoom Controls */}
              <div className="hidden sm:flex items-center bg-slate-900/60 border border-slate-700/50 rounded-lg p-1 mr-1 shadow-inner gap-1">
                <button className="w-8 h-8 flex items-center justify-center rounded bg-transparent hover:bg-indigo-500 text-indigo-300 hover:text-white transition-all active:scale-95 cursor-pointer" onClick={() => setZoomLevel(p => Math.max(0.7, p - 0.1))} title="Zoom Out">
                  <ZoomOut className="w-4 h-4" />
                </button>
                <span className="text-xs font-bold w-10 text-center text-indigo-200 select-none">{Math.round(zoomLevel * 100)}%</span>
                <button className="w-8 h-8 flex items-center justify-center rounded bg-transparent hover:bg-indigo-500 text-indigo-300 hover:text-white transition-all active:scale-95 cursor-pointer" onClick={() => setZoomLevel(p => Math.min(1.5, p + 0.1))} title="Zoom In">
                  <ZoomIn className="w-4 h-4" />
                </button>
              </div>

              {/* Theme Toggle Native */}
              <button 
                onClick={() => {
                  const isDark = document.documentElement.classList.contains('dark')
                  if (isDark) {
                    document.documentElement.classList.remove('dark')
                    localStorage.setItem('theme', 'light')
                  } else {
                    document.documentElement.classList.add('dark')
                    localStorage.setItem('theme', 'dark')
                  }
                  setZoomLevel(z => z) 
                }}
                className="hidden sm:flex items-center justify-center w-8 h-8 mr-1 rounded-md bg-slate-900/60 hover:bg-indigo-500 text-indigo-300 hover:text-white border border-slate-700/50 transition-all active:scale-95 cursor-pointer"
                title="Toggle Theme"
              >
                <span className="dark:hidden block"><Moon className="w-4 h-4" /></span>
                <span className="hidden dark:block"><Sun className="w-4 h-4" /></span>
              </button>
              
              <button onClick={() => setIsPaused(true)} className="flex items-center justify-center gap-1 sm:gap-2 text-amber-100 hover:text-white bg-amber-500/20 hover:bg-amber-500 border border-amber-500/50 rounded-md px-2 sm:px-3 py-1.5 text-sm font-semibold hover:-translate-y-0.5 hover:shadow-[0_0_15px_rgba(245,158,11,0.4)] transition-all active:scale-95 cursor-pointer">
                <Pause className="w-4 h-4 fill-current" /> <span className="hidden sm:inline">Pause</span>
              </button>
              
              <button 
                onClick={async () => {
                  if (document.fullscreenElement) {
                    await document.exitFullscreen().catch(() => {})
                  }
                  router.push('/mock-tests')
                }} 
                className="flex items-center justify-center gap-1 sm:gap-2 text-red-100 hover:text-white bg-red-500/20 hover:bg-red-500 border border-red-500/50 rounded-md px-2 sm:px-3 py-1.5 text-sm font-semibold hover:-translate-y-0.5 hover:shadow-[0_0_15px_rgba(239,68,68,0.4)] transition-all active:scale-95 cursor-pointer"
                title="Pause and Exit to Dashboard"
              >
                <LogOut className="w-4 h-4" /> <span className="hidden sm:inline">Exit</span>
              </button>
            </div>
          </div>

          <div className="flex-1 flex w-full overflow-hidden relative">
            
            {/* PAUSE OVERLAY */}
            {isPaused && (
              <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md z-50 flex items-center justify-center p-4 sm:p-6">
                <div className={`bg-white dark:bg-slate-900 p-6 sm:p-10 rounded-2xl shadow-2xl text-center max-w-md w-full border-2 ${tabViolation ? 'border-red-500' : 'border-slate-200 dark:border-slate-800'}`}>
                  {tabViolation ? (
                    <ShieldAlert className="w-16 h-16 sm:w-20 sm:h-20 text-red-500 mx-auto mb-4 sm:mb-6 animate-pulse" />
                  ) : (
                    <Pause className="w-16 h-16 sm:w-20 sm:h-20 text-amber-500 mx-auto mb-4 sm:mb-6" />
                  )}
                  
                  <h2 className={`text-2xl sm:text-3xl font-bold mb-3 sm:mb-4 ${tabViolation ? 'text-red-600 dark:text-red-500' : ''}`}>
                    {tabViolation ? 'TAB SWITCH DETECTED' : 'Test Paused'}
                  </h2>
                  <p className="text-slate-500 mb-8 font-medium">
                    {tabViolation 
                      ? 'You switched to another tab or application! This has been recorded. Do not do this again.' 
                      : 'The timer is paused and questions are hidden.'}
                  </p>
                  
                  <div className="space-y-3">
                    <Button 
                      onClick={() => { 
                        const promise = document.documentElement.requestFullscreen?.()
                        if (promise !== undefined) {
                          promise.then(() => {
                            setIsFullscreen(true)
                            setIsPaused(false)
                            setTabViolation(false)
                          }).catch(() => {
                            alert("Fullscreen is required to resume.")
                          })
                        } else {
                          setIsPaused(false)
                          setTabViolation(false)
                        }
                      }} 
                      className={`w-full gap-2 shadow-lg ${tabViolation ? 'bg-red-600 hover:bg-red-700' : 'bg-indigo-600 hover:bg-indigo-700'}`}
                    >
                      <Play className="w-4 h-4 fill-current" /> Resume Test
                    </Button>
                    
                    <Button 
                      variant="outline"
                      onClick={async () => {
                        if (document.fullscreenElement) {
                          await document.exitFullscreen().catch(() => {})
                        }
                        router.push('/mock-tests')
                      }} 
                      className="w-full gap-2 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800"
                    >
                      <LogOut className="w-4 h-4" /> Pause & Exit to Dashboard
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {/* MAIN TEST UI (Left Side) */}
            <div className="flex-1 flex flex-col p-3.5 sm:p-8 overflow-y-auto relative" style={{ zoom: zoomLevel } as any}>
              
              <div className="flex items-center justify-between mb-4 sm:mb-8 pb-3 sm:pb-4 border-b border-slate-200 dark:border-slate-800 shrink-0 max-w-4xl w-full mx-auto gap-2">
                <div className="flex items-center gap-2 font-mono text-base sm:text-lg font-bold text-indigo-600">
                  Question {currentQuestionIndex + 1} of {test.questions.length}
                </div>
                
                {/* Mobile Palette Toggle */}
                <Button variant="ghost" size="sm" className="md:hidden gap-1.5 text-xs font-semibold" onClick={() => setIsPaletteOpen(!isPaletteOpen)}>
                  {isPaletteOpen ? <PanelRightClose className="w-5 h-5" /> : <PanelRightOpen className="w-5 h-5" />}
                  <span>OMR</span>
                </Button>
              </div>
              
              <style>{`
                @keyframes slideRightIn {
                  from { opacity: 0; transform: translateX(40px); }
                  to { opacity: 1; transform: translateX(0); }
                }
                @keyframes slideLeftIn {
                  from { opacity: 0; transform: translateX(-40px); }
                  to { opacity: 1; transform: translateX(0); }
                }
                .animate-slide-right { animation: slideRightIn 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards; }
                .animate-slide-left { animation: slideLeftIn 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards; }
              `}</style>
              
              <div 
                key={currentQuestionIndex} 
                className={`flex-1 max-w-4xl w-full mx-auto ${slideDirection === 'right' ? 'animate-slide-right' : 'animate-slide-left'}`}
              >
                <h3 className="text-lg sm:text-2xl font-medium text-slate-900 dark:text-white leading-relaxed mb-5 sm:mb-8 break-words">
                  {test.questions[currentQuestionIndex].question}
                </h3>
                
                <div className="space-y-3 sm:space-y-4">
                  {test.questions[currentQuestionIndex].options.map((opt: string, idx: number) => (
                    <button
                      key={idx}
                      onClick={() => handleSelectAnswer(idx)}
                      className={`w-full text-left p-3.5 sm:p-5 rounded-xl border-2 transition-all hover:-translate-y-0.5 hover:shadow-md ${
                        answers[currentQuestionIndex] === idx 
                          ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-900 dark:text-indigo-100 shadow-sm' 
                          : 'border-slate-200 dark:border-slate-700 hover:border-indigo-300 dark:hover:border-indigo-700 bg-white dark:bg-slate-900'
                      }`}
                    >
                      <div className="flex items-center gap-3 sm:gap-4">
                        <div className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center font-bold text-xs sm:text-sm shrink-0 transition-colors ${
                          answers[currentQuestionIndex] === idx ? 'bg-indigo-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                        }`}>
                          {String.fromCharCode(65 + idx)}
                        </div>
                        <span className="text-base sm:text-lg break-words">{opt}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-6 sm:mt-8 pt-4 sm:pt-6 border-t border-slate-200 dark:border-slate-800 flex justify-between items-center gap-3 max-w-4xl w-full mx-auto shrink-0">
                <Button 
                  variant="outline" 
                  onClick={() => changeQuestion(Math.max(0, currentQuestionIndex - 1))}
                  disabled={currentQuestionIndex === 0}
                  className="gap-1.5 sm:gap-2 px-3.5 sm:px-5"
                >
                  <ChevronLeft className="w-4 h-4" /> Previous
                </Button>
                
                {currentQuestionIndex === test.questions.length - 1 ? (
                  <Button onClick={() => handleSubmitTest(false)} disabled={isSubmitting} className="gap-1.5 sm:gap-2 bg-green-600 hover:bg-green-700 text-white px-5 sm:px-8">
                    <CheckCircle2 className="w-4 h-4" /> {isSubmitting ? 'Submitting...' : 'Submit'}
                  </Button>
                ) : (
                  <Button 
                    onClick={() => changeQuestion(Math.min(test.questions.length - 1, currentQuestionIndex + 1))}
                    className="gap-1.5 sm:gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 sm:px-8"
                  >
                    Next <ChevronRight className="w-4 h-4" />
                  </Button>
                )}
              </div>
            </div>

            {/* COLLAPSE ARROW (Desktop only) */}
            <div className="hidden md:flex items-center absolute right-0 top-1/2 -translate-y-1/2 z-10 transition-all duration-300" style={{ right: isPaletteOpen ? '20rem' : '0' }}>
              <button 
                onClick={() => setIsPaletteOpen(!isPaletteOpen)}
                className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 border-r-0 rounded-l-xl p-2 shadow-[-4px_0_10px_rgba(0,0,0,0.05)] text-slate-500 hover:text-indigo-600 transition-colors"
              >
                {isPaletteOpen ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
              </button>
            </div>

            {/* OMR PALETTE (Right Side) */}
            <div 
              className={`absolute md:relative right-0 h-full bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 flex flex-col shrink-0 overflow-y-auto shadow-[-4px_0_15px_rgba(0,0,0,0.05)] transition-all duration-300 z-20 ${
                isPaletteOpen ? 'w-[85vw] max-w-80 md:w-80 translate-x-0' : 'w-[85vw] max-w-80 md:w-0 translate-x-full md:border-none md:overflow-hidden'
              }`}
            >
              <div className="p-4 sm:p-6 flex flex-col h-full w-full md:min-w-[20rem]">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-bold text-lg text-slate-800 dark:text-slate-200">Question Palette</h3>
                  <Button variant="ghost" size="sm" className="md:hidden" onClick={() => setIsPaletteOpen(false)}>
                    <ChevronRight className="w-5 h-5" />
                  </Button>
                </div>
                
                <div className="grid grid-cols-5 gap-2">
                  {test.questions.map((_: any, idx: number) => {
                    const isAttempted = answers[idx] !== undefined
                    const isCurrent = currentQuestionIndex === idx
                    return (
                      <button
                        key={idx}
                        onClick={() => changeQuestion(idx)}
                        className={`w-10 h-10 rounded-lg flex items-center justify-center font-bold text-sm transition-all shadow-sm hover:-translate-y-0.5 hover:shadow-md
                          ${isCurrent ? 'ring-2 ring-indigo-600 ring-offset-2 dark:ring-offset-slate-900 scale-110 z-10' : ''}
                          ${isAttempted 
                            ? 'bg-green-500 hover:bg-green-400 text-white border border-green-600 shadow-[0_2px_10px_rgba(34,197,94,0.3)]' 
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700'}
                        `}
                      >
                        {idx + 1}
                      </button>
                    )
                  })}
                </div>

                <div className="mt-8 space-y-4 pt-6 border-t border-slate-200 dark:border-slate-800">
                  <div className="flex items-center gap-3 text-sm text-slate-600 dark:text-slate-400 bg-green-50 dark:bg-green-900/20 p-2 rounded-lg">
                    <div className="w-4 h-4 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)]"></div>
                    <span className="font-medium text-green-700 dark:text-green-400">Attempted ({Object.keys(answers).length})</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-800 p-2 rounded-lg">
                    <div className="w-4 h-4 rounded-full bg-slate-200 dark:bg-slate-700 border border-slate-300 dark:border-slate-600"></div>
                    <span className="font-medium">Not Attempted ({test.questions.length - Object.keys(answers).length})</span>
                  </div>
                </div>
                
                <div className="mt-auto pt-8">
                   <Button onClick={() => handleSubmitTest(false)} disabled={isSubmitting} className="w-full bg-green-600 hover:bg-green-700 text-white font-bold shadow-lg hover:shadow-xl transition-all">
                     {isSubmitting ? 'Submitting...' : 'Submit Final Test'}
                   </Button>
                </div>
              </div>
            </div>

          </div>
        </div>
      )}
    </div>
  )
}
