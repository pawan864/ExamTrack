import { NextResponse } from 'next/server'
import { generateWithGeminiFallback } from '@/lib/gemini-client'

export async function POST(req: Request) {
  try {
    const { message } = await req.json()
    if (!message) {
      return NextResponse.json({ error: 'Message is required' }, { status: 400 })
    }

    // 1. Try Gemini AI if API key is present
    const geminiKey = (process.env.GEMINI_API_KEY?.trim() || '').replace(/^["']+|["']+$/g, '')
    if (geminiKey) {
      try {
        const result = await generateWithGeminiFallback(geminiKey, {
          parts: [{ text: message }],
          temperature: 0.4,
        })
        if (result.text) {
          return NextResponse.json({ text: result.text, source: 'ai' })
        }
      } catch (e) {
        console.error('Gemini API failed, falling back to Wikipedia', e)
      }
    }

    // 2. Fallback to Wikipedia Internet Search
    // First, search for the closest matching Wikipedia article
    const searchRes = await fetch(
      `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(message)}&utf8=&format=json&origin=*`
    )
    const searchData = await searchRes.json()
    
    if (searchData.query?.search?.length > 0) {
      const bestMatchTitle = searchData.query.search[0].title
      
      // Fetch the actual content (extract) of that article
      const extractRes = await fetch(
        `https://en.wikipedia.org/w/api.php?action=query&format=json&prop=extracts&exintro=1&explaintext=1&titles=${encodeURIComponent(bestMatchTitle)}&origin=*`
      )
      const extractData = await extractRes.json()
      
      const pages = extractData.query?.pages
      if (pages) {
        const pageId = Object.keys(pages)[0]
        const extract = pages[pageId].extract
        
        if (extract) {
          return NextResponse.json({ 
            text: `Based on an internet search for **${bestMatchTitle}**:\n\n${extract}\n\n*(Note: Add a GEMINI_API_KEY to your .env file to enable a true conversational AI!)*`,
            source: 'wikipedia' 
          })
        }
      }
    }

    // 3. Ultimate Fallback if Wikipedia finds absolutely nothing
    return NextResponse.json({ 
      text: "I couldn't find a direct answer on the internet for that specific query. Try asking something else, or add a GEMINI_API_KEY to your .env file to activate my advanced AI brain!", 
      source: 'fallback' 
    })

  } catch (error: any) {
    console.error('Chat API Error:', error)
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 })
  }
}
