'use client'

import { useState, useEffect } from 'react'

const images = [
  // Students collaborating
  'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?q=80&w=2000&auto=format&fit=crop',
  // Focused person on laptop
  'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=2000&auto=format&fit=crop',
  // Classic study desk
  'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?q=80&w=2000&auto=format&fit=crop',
  // Modern university library
  'https://images.unsplash.com/photo-1523240795612-9a054b0db644?q=80&w=2000&auto=format&fit=crop',
  // Abstract tech/study
  'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?q=80&w=2000&auto=format&fit=crop'
]

export default function HeroBackground() {
  const [currentIndex, setCurrentIndex] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % images.length)
    }, 6000) // Change image every 6 seconds
    
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="absolute inset-0 z-0 overflow-hidden bg-[#0a1526]">
      {images.map((src, index) => {
        const isActive = index === currentIndex;
        return (
          <div
            key={src}
            className={`absolute inset-0 transition-opacity duration-1000 ${
              isActive ? 'opacity-50' : 'opacity-0'
            }`}
          >
            <div
              className={`w-full h-full transition-transform ease-out ${
                isActive ? 'scale-110 duration-[20000ms]' : 'scale-100 duration-0'
              }`}
              style={{
                backgroundImage: `url('${src}')`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
              }}
            />
          </div>
        );
      })}
      
      {/* Gradient Overlay for Text Readability - Lightened in the middle for clarity */}
      <div className="absolute inset-0 z-10 bg-gradient-to-b from-[#0a1526]/80 via-[#0a1526]/40 to-[#0a1526]"></div>
    </div>
  )
}
