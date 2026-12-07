import { NextRequest, NextResponse } from 'next/server'
import { promises as fs } from 'fs'
import path from 'path'
import { getSession } from '@/lib/auth'

export async function POST(req: NextRequest) {
  try {
    const session = await getSession()
    if (!session?.userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const fileName = req.headers.get('X-File-Name') || 'unknown'
    const safeFileName = fileName.replace(/[^a-zA-Z0-9.-]/g, '_')
    
    // Read the raw binary body! This bypasses multipart FormData and busboy completely.
    const arrayBuffer = await req.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)
    
    if (buffer.length === 0) {
      return NextResponse.json({ error: 'File is empty' }, { status: 400 })
    }

    const uploadDir = path.join(process.cwd(), 'public', 'uploads')
    await fs.mkdir(uploadDir, { recursive: true })
    
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`
    const finalFileName = `${uniqueSuffix}-${safeFileName}`
    const filePath = path.join(uploadDir, finalFileName)
    
    await fs.writeFile(filePath, buffer)
    
    const fileUrl = `/uploads/${finalFileName}`

    return NextResponse.json({ fileUrl })
  } catch (error: any) {
    console.error('Upload error:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
