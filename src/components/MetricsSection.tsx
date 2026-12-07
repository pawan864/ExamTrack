'use client'

import { Pause, Play } from 'lucide-react'
import { useState } from 'react'

export default function MetricsSection() {
  const [isPaused, setIsPaused] = useState(false)

  // Array of stylized text logos representing educational & certification partners
  const logos = [
    { name: "UPSC CSE", font: "font-serif tracking-widest text-[#0a1526] dark:text-white" },
    { name: "IIT JEE", font: "font-black tracking-tighter text-[#ef4444] dark:text-[#f87171]" },
    { name: "NEET UG", font: "font-bold tracking-tight text-[#10b981] dark:text-[#34d399]" },
    { name: "GATE", font: "font-black tracking-tight text-[#0284c7] dark:text-[#38bdf8]" },
    { name: "SSC CGL", font: "font-bold tracking-wide text-[#f59e0b] dark:text-[#fbbf24]" },
    { name: "CAT", font: "font-black tracking-tighter text-[#8b5cf6] dark:text-[#a78bfa]" }
  ]

  // We triple the array to ensure smooth infinite scrolling
  const scrollItems = [...logos, ...logos, ...logos, ...logos]

  return (
    <section className="py-20 bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 overflow-hidden flex flex-col items-center">
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes marquee-scroll {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-marquee {
          animation: marquee-scroll 40s linear infinite;
          width: max-content;
        }
        .animate-marquee.paused {
          animation-play-state: paused;
        }
      `}} />
      
      {/* Pause Button */}
      <div className="flex justify-center mb-16">
        <button 
          onClick={() => setIsPaused(!isPaused)}
          className="flex items-center gap-2 px-5 py-2 rounded-full border border-blue-200 dark:border-blue-800/50 text-[13px] font-bold text-blue-600 dark:text-blue-400 bg-white dark:bg-[#020817] hover:bg-blue-50 dark:hover:bg-blue-900/30 hover:shadow-[0_0_20px_rgba(59,130,246,0.5)] hover:border-blue-400 dark:hover:border-blue-500 transition-all duration-300"
        >
          {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
          {isPaused ? "Play animations" : "Pause animations"}
        </button>
      </div>

      {/* Marquee container */}
      <div className="relative w-full mb-16 sm:mb-28 overflow-hidden [mask-image:_linear-gradient(to_right,transparent_0,_black_48px,_black_calc(100%-48px),transparent_100%)] sm:[mask-image:_linear-gradient(to_right,transparent_0,_black_128px,_black_calc(100%-128px),transparent_100%)]">
        <div className={`animate-marquee flex gap-12 sm:gap-28 items-center ${isPaused ? 'paused' : ''}`}>
          {scrollItems.map((logo, i) => (
            <div key={i} className={`text-2xl sm:text-4xl md:text-5xl shrink-0 opacity-80 hover:opacity-100 transition-opacity dark:grayscale dark:hover:grayscale-0 cursor-default ${logo.font}`}>
              {logo.name}
            </div>
          ))}
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8 md:gap-4 text-center">
          <div className="flex flex-col items-center">
            <div className="text-4xl sm:text-[64px] md:text-[80px] font-black text-[#10b981] dark:text-emerald-400 tracking-tighter leading-none mb-3 sm:mb-4">90%</div>
            <div className="text-xs sm:text-[15px] font-medium text-slate-500 dark:text-slate-400 max-w-[200px]">Faster mass exam generation</div>
          </div>
          <div className="flex flex-col items-center">
            <div className="text-4xl sm:text-[64px] md:text-[80px] font-black text-[#0a1526] dark:text-white tracking-tighter leading-none mb-3 sm:mb-4">40%</div>
            <div className="text-xs sm:text-[15px] font-medium text-slate-500 dark:text-slate-400 max-w-[200px]">Faster end-to-end evaluation</div>
          </div>
          <div className="flex flex-col items-center">
            <div className="text-4xl sm:text-[64px] md:text-[80px] font-black text-[#10b981] dark:text-emerald-400 tracking-tighter leading-none mb-3 sm:mb-4">100%</div>
            <div className="text-xs sm:text-[15px] font-medium text-slate-500 dark:text-slate-400 max-w-[200px]">Syllabus coverage accuracy</div>
          </div>
          <div className="flex flex-col items-center">
            <div className="text-4xl sm:text-[64px] md:text-[80px] font-black text-[#0a1526] dark:text-white tracking-tighter leading-none mb-3 sm:mb-4">24/7</div>
            <div className="text-xs sm:text-[15px] font-medium text-slate-500 dark:text-slate-400 max-w-[200px]">Real-time monitoring & GDPR</div>
          </div>
        </div>
      </div>
    </section>
  )
}
