"use client";

import { useState, useEffect } from "react";
import { Trophy, Quote, Star } from "lucide-react";

const achievers = [
  { 
    name: "Rahul S.", 
    exam: "UPSC CSE 2023", 
    rank: "AIR 14", 
    quote: "ExamTrack's analytics pinpointed exactly where I was losing marks in mock tests.", 
    image: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=150&h=150" 
  },
  { 
    name: "Priya M.", 
    exam: "NEET UG", 
    rank: "Score: 710/720", 
    quote: "The AI generated mocks felt exactly like the real paper. An absolute game changer.", 
    image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150&h=150" 
  },
  { 
    name: "Amit J.", 
    exam: "IIT JEE Advanced", 
    rank: "AIR 89", 
    quote: "The time tracker helped me optimize my physics section perfectly.", 
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150&h=150" 
  },
  { 
    name: "Sneha R.", 
    exam: "CAT 2023", 
    rank: "99.98 %ile", 
    quote: "The secure testing environment completely removed my exam day anxiety.", 
    image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150&h=150" 
  },
  { 
    name: "Vikram D.", 
    exam: "GATE CS", 
    rank: "AIR 12", 
    quote: "The micro-topic breakdowns showed me weak areas I didn't even know I had.", 
    image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=150&h=150" 
  }
];

export default function StudentAchievers() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [displayedText, setDisplayedText] = useState("");
  const fullText = "Student Hall of Fame";

  useEffect(() => {
    let currentText = "";
    let i = 0;
    let isDeleting = false;
    let timeoutId: NodeJS.Timeout;

    const typeWriter = () => {
      if (!isDeleting) {
        if (i < fullText.length) {
          currentText += fullText.charAt(i);
          i++;
          setDisplayedText(currentText);
          timeoutId = setTimeout(typeWriter, 120);
        } else {
          isDeleting = true;
          timeoutId = setTimeout(typeWriter, 3000); // Wait 3s before deleting
        }
      } else {
        if (i > 0) {
          currentText = currentText.slice(0, -1);
          i--;
          setDisplayedText(currentText);
          timeoutId = setTimeout(typeWriter, 60); // Delete faster
        } else {
          isDeleting = false;
          timeoutId = setTimeout(typeWriter, 1000); // Wait 1s before typing again
        }
      }
    };

    timeoutId = setTimeout(typeWriter, 500);
    return () => clearTimeout(timeoutId);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % achievers.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  return (
    <section className="py-24 bg-white dark:bg-[#020817] border-t border-slate-100 dark:border-slate-800 overflow-hidden relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16" data-aos="fade-up">
          <h2 className="text-3xl md:text-4xl font-black text-slate-900 dark:text-white mb-4 tracking-tight inline-flex items-center justify-center min-h-[40px]">
            {displayedText}<span className="animate-pulse border-r-[3px] border-emerald-500 ml-1 h-[1em]"></span>
          </h2>
          <p className="text-slate-600 dark:text-slate-400 text-lg italic">Join thousands of achievers who accelerated their success with ExamTrack.</p>
        </div>
        
        <div className="relative max-w-4xl mx-auto min-h-[280px] sm:min-h-[240px] md:h-[140px]">
          {achievers.map((achiever, idx) => {
            let stateClass = "opacity-0 -translate-x-[100px] pointer-events-none"; 
            if (idx === currentIndex) {
              stateClass = "opacity-100 translate-x-0 z-20"; 
            } else if (idx === (currentIndex + 1) % achievers.length || (currentIndex === achievers.length - 1 && idx === 0)) {
              stateClass = "opacity-0 translate-x-[100px] pointer-events-none z-10"; 
            }

            return (
              <div 
                key={idx} 
                className={`absolute top-0 left-0 w-full transition-all duration-1000 ease-in-out ${stateClass}`}
              >
                <div className="bg-emerald-50 dark:bg-slate-800 rounded-3xl md:rounded-full p-5 md:p-6 md:pr-8 flex flex-col md:flex-row items-center text-center md:text-left gap-4 md:gap-6 shadow-[0_10px_40px_-10px_rgba(0,0,0,0.1)] border border-emerald-100 dark:border-slate-700 w-full transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_15px_50px_-10px_rgba(16,185,129,0.2)] hover:border-emerald-300 cursor-default">
                  
                  <div className="shrink-0">
                    <img 
                      src={achiever.image} 
                      className="w-16 h-16 md:w-20 md:h-20 rounded-full object-cover shadow-md border-4 border-white dark:border-slate-700" 
                      alt={achiever.name}
                    />
                  </div>
                  
                  <div className="text-center md:text-left min-w-[200px] shrink-0">
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center justify-center md:justify-start gap-1">
                      {achiever.name}
                      <Star className="w-4 h-4 text-amber-500 fill-amber-500 ml-1" />
                    </h3>
                    <div className="flex items-center justify-center md:justify-start gap-1.5 text-emerald-600 dark:text-emerald-400 font-bold text-sm mt-1 bg-emerald-50 dark:bg-emerald-900/30 px-3 py-1 rounded-full w-max mx-auto md:mx-0">
                      <Trophy className="w-3.5 h-3.5"/> {achiever.exam} • {achiever.rank}
                    </div>
                  </div>
                  
                  <div className="hidden md:block w-px h-16 bg-slate-200 dark:bg-slate-700 shrink-0 mx-2"></div>
                  
                  <div className="relative flex-1 px-4 text-center md:text-left mt-2 md:mt-0">
                    <Quote className="w-8 h-8 text-slate-200 dark:text-slate-600 absolute -top-4 -left-2 md:-left-4 -z-10 rotate-180" />
                    <p className="text-slate-700 dark:text-slate-300 italic font-medium leading-relaxed">
                      "{achiever.quote}"
                    </p>
                  </div>

                </div>
              </div>
            );
          })}
        </div>

        <div className="flex justify-center gap-2 mt-12">
          {achievers.map((_, idx) => (
            <button 
              key={idx}
              onClick={() => setCurrentIndex(idx)}
              className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${idx === currentIndex ? "bg-emerald-500 w-8" : "bg-slate-300 dark:bg-slate-700"}`}
            />
          ))}
        </div>

      </div>
    </section>
  );
}
