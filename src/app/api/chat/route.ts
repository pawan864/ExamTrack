import { NextResponse } from 'next/server'

export async function POST(req: Request) {
  try {
    const { message } = await req.json()
    if (!message) {
      return NextResponse.json({ error: 'Message is required' }, { status: 400 })
    }

    // 1. Try Gemini AI if API key is present
    const geminiKey = process.env.GEMINI_API_KEY
    if (geminiKey) {
      try {
        const geminiRes = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent?key=${geminiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts: [{ text: message }] }]
            })
          }
        )
        const geminiData = await geminiRes.json()
        
        if (!geminiRes.ok) {
          // If the key is invalid or request fails, return the error directly
          return NextResponse.json({ 
            text: `⚠️ Gemini API Error: ${geminiData.error?.message || 'Invalid API Key or Bad Request'}\n\nPlease check the GEMINI_API_KEY in your .env file!`,
            source: 'error'
          })
        }

        if (geminiData.candidates && geminiData.candidates.length > 0) {
          const aiResponse = geminiData.candidates[0].content.parts[0].text
          return NextResponse.json({ text: aiResponse, source: 'ai' })
        }
      } catch (e) {
        console.error("Gemini API failed, falling back to Wikipedia", e)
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
