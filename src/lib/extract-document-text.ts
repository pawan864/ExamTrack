import zlib from 'zlib'
import * as XLSX from 'xlsx'

const MAX_EXTRACTED_CHARS = 120_000

const EXTENSION_MIME_MAP: Record<string, string> = {
  pdf: 'application/pdf',
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
  gif: 'image/gif',
  heic: 'image/heic',
  heif: 'image/heif',
  bmp: 'image/bmp',
  txt: 'text/plain',
  md: 'text/markdown',
  markdown: 'text/markdown',
  csv: 'text/csv',
  json: 'application/json',
  doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ppt: 'application/vnd.ms-powerpoint',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  xls: 'application/vnd.ms-excel',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
}

const IMAGE_EXTENSIONS = new Set(['png', 'jpg', 'jpeg', 'webp', 'gif', 'heic', 'heif', 'bmp'])
const TEXT_EXTENSIONS = new Set(['txt', 'md', 'markdown', 'csv', 'json', 'log', 'cls'])

export type GeminiFilePart =
  | { text: string }
  | { inlineData: { data: string; mimeType: string } }

function getExtension(fileName: string): string {
  const parts = fileName.toLowerCase().split('.')
  return parts.length > 1 ? parts.pop() || '' : ''
}

function decodeXmlEntities(text: string): string {
  return text
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => {
      const code = parseInt(hex, 16)
      return Number.isFinite(code) ? String.fromCodePoint(code) : ''
    })
    .replace(/&#(\d+);/g, (_, dec) => {
      const code = parseInt(dec, 10)
      return Number.isFinite(code) ? String.fromCodePoint(code) : ''
    })
}

function xmlToPlainText(xml: string, blockClosingTags: string[]): string {
  let processed = xml
    .replace(/<a:br\s*\/>|<w:br\s*\/>|<w:cr\s*\/>/gi, '\n')
    .replace(/<\/w:tc>/gi, '\t')

  for (const tag of blockClosingTags) {
    const closeTagRegex = new RegExp(`</${tag}>`, 'gi')
    processed = processed.replace(closeTagRegex, '\n')
  }

  return decodeXmlEntities(processed.replace(/<[^>]+>/g, ' '))
    .replace(/[ \t]+/g, ' ')
    .replace(/ *\n */g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

/**
 * Extracts entries from an uncompressed/deflated ZIP archive using the Central Directory
 * so files written with bit-3 data descriptors (like PowerPoint/Word exports) still work.
 */
function readZipEntries(buffer: Buffer): Map<string, Buffer> {
  const entries = new Map<string, Buffer>()
  const minEocdOffset = Math.max(0, buffer.length - 65_557)

  let eocdOffset = -1
  for (let i = buffer.length - 22; i >= minEocdOffset; i--) {
    if (
      buffer[i] === 0x50 &&
      buffer[i + 1] === 0x4b &&
      buffer[i + 2] === 0x05 &&
      buffer[i + 3] === 0x06
    ) {
      eocdOffset = i
      break
    }
  }

  if (eocdOffset === -1) {
    throw new Error('Invalid Office OpenXML archive (missing ZIP directory).')
  }

  const totalEntries = buffer.readUInt16LE(eocdOffset + 10)
  const centralDirOffset = buffer.readUInt32LE(eocdOffset + 16)
  let offset = centralDirOffset

  for (let i = 0; i < totalEntries && offset + 46 <= buffer.length; i++) {
    if (buffer.readUInt32LE(offset) !== 0x02014b50) break

    const compressionMethod = buffer.readUInt16LE(offset + 10)
    const compressedSize = buffer.readUInt32LE(offset + 20)
    const fileNameLen = buffer.readUInt16LE(offset + 28)
    const extraLen = buffer.readUInt16LE(offset + 30)
    const commentLen = buffer.readUInt16LE(offset + 32)
    const localHeaderOffset = buffer.readUInt32LE(offset + 42)

    const fileName = buffer.toString('utf-8', offset + 46, offset + 46 + fileNameLen)
    offset += 46 + fileNameLen + extraLen + commentLen

    if (localHeaderOffset + 30 > buffer.length) continue
    if (buffer.readUInt32LE(localHeaderOffset) !== 0x04034b50) continue

    const lfhNameLen = buffer.readUInt16LE(localHeaderOffset + 26)
    const lfhExtraLen = buffer.readUInt16LE(localHeaderOffset + 28)
    const dataStart = localHeaderOffset + 30 + lfhNameLen + lfhExtraLen
    const dataEnd = dataStart + compressedSize

    if (dataEnd > buffer.length || fileName.endsWith('/')) continue

    const compressedData = buffer.subarray(dataStart, dataEnd)
    if (compressionMethod === 0) {
      entries.set(fileName, Buffer.from(compressedData))
    } else if (compressionMethod === 8) {
      try {
        entries.set(fileName, zlib.inflateRawSync(compressedData))
      } catch {
        // Ignore individual corrupt or encrypted streams
      }
    }
  }

  return entries
}

function extractDocxText(buffer: Buffer): string {
  const entries = readZipEntries(buffer)
  const parts: string[] = []

  const docXml = entries.get('word/document.xml')
  if (docXml) {
    parts.push(xmlToPlainText(docXml.toString('utf-8'), ['w:p', 'w:tr']))
  }

  const extraNames = Array.from(entries.keys())
    .filter((name) => /^word\/(header|footer|footnotes|endnotes)\d*\.xml$/i.test(name))
    .sort()

  for (const name of extraNames) {
    const content = entries.get(name)
    if (!content) continue
    const text = xmlToPlainText(content.toString('utf-8'), ['w:p', 'w:tr'])
    if (text) parts.push(text)
  }

  return parts.filter(Boolean).join('\n\n').trim()
}

function extractPptxText(buffer: Buffer): string {
  const entries = readZipEntries(buffer)

  const slideNames = Array.from(entries.keys())
    .map((name) => {
      const match = /^ppt\/slides\/slide(\d+)\.xml$/i.exec(name)
      return match ? { name, num: parseInt(match[1], 10) } : null
    })
    .filter((item): item is { name: string; num: number } => item !== null)
    .sort((a, b) => a.num - b.num)

  const slidesText: string[] = []

  for (const slide of slideNames) {
    const slideBuf = entries.get(slide.name)
    if (!slideBuf) continue
    const body = xmlToPlainText(slideBuf.toString('utf-8'), ['a:p'])
    const notesBuf = entries.get(`ppt/notesSlides/notesSlide${slide.num}.xml`)
    const notes = notesBuf ? xmlToPlainText(notesBuf.toString('utf-8'), ['a:p']) : ''

    const combined = [body, notes ? `[Notes] ${notes}` : ''].filter(Boolean).join('\n')
    if (combined) {
      slidesText.push(`Slide ${slide.num}:\n${combined}`)
    }
  }

  return slidesText.join('\n\n').trim()
}

function extractSpreadsheetText(buffer: Buffer): string {
  const workbook = XLSX.read(buffer, { type: 'buffer' })
  const sheetTexts: string[] = []

  for (const sheetName of workbook.SheetNames) {
    const sheet = workbook.Sheets[sheetName]
    if (!sheet) continue
    const csv = XLSX.utils.sheet_to_csv(sheet, { blankrows: false }).trim()
    if (csv) {
      sheetTexts.push(`Sheet: ${sheetName}\n${csv}`)
    }
  }

  return sheetTexts.join('\n\n').trim()
}

function extractLegacyBinaryText(buffer: Buffer): string {
  // Some .doc/.ppt uploads are actually RTF, HTML, or ZIP-wrapped OpenXML
  if (buffer.length >= 4 && buffer.readUInt32LE(0) === 0x04034b50) {
    const entries = readZipEntries(buffer)
    if (entries.has('word/document.xml')) return extractDocxText(buffer)
    if (Array.from(entries.keys()).some((k) => /^ppt\/slides\/slide\d+\.xml$/i.test(k))) {
      return extractPptxText(buffer)
    }
  }

  const head = buffer.subarray(0, 512).toString('utf-8').trimStart()
  if (head.startsWith('{\\rtf')) {
    return buffer
      .toString('latin1')
      .replace(/\\par[d]?/g, '\n')
      .replace(/\\'[0-9a-fA-F]{2}/g, ' ')
      .replace(/\\[a-z]+-?\d* ?/gi, '')
      .replace(/[{}]/g, ' ')
      .replace(/\s+\n/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim()
  }

  // Fallback for legacy OLE2 .doc/.ppt binary files: collect readable UTF-16LE and ASCII runs
  const utf16Runs = buffer.toString('utf16le').match(/[\x20-\x7E]{6,}/g) || []
  const asciiRuns = buffer.toString('latin1').match(/[\x20-\x7E]{8,}/g) || []
  const combined = [...utf16Runs, ...asciiRuns]
    .filter((line) => !/^(Root Entry|WordDocument|PowerPoint Document|SummaryInformation|DocumentSummaryInformation|Current User|Pictures)$/i.test(line.trim()))
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()

  return combined
}

/**
 * Converts an uploaded study material file (PDF, image, PPT/PPTX, DOC/DOCX, TXT/MD/CSV, XLS/XLSX)
 * into a Gemini-compatible `Part` (inline multimodal data or extracted plain text).
 */
export async function buildGeminiPartFromFile(file: File): Promise<GeminiFilePart> {
  const ext = getExtension(file.name || '')
  const rawMime = (file.type || '').toLowerCase()
  const resolvedMime = rawMime || EXTENSION_MIME_MAP[ext] || 'application/octet-stream'

  const arrayBuffer = await file.arrayBuffer()
  const buffer = Buffer.from(arrayBuffer)

  if (buffer.length === 0) {
    throw new Error('Uploaded file is empty.')
  }

  // Gemini natively accepts PDFs and images via inlineData
  if (resolvedMime === 'application/pdf' || ext === 'pdf') {
    return {
      inlineData: {
        data: buffer.toString('base64'),
        mimeType: 'application/pdf',
      },
    }
  }

  if (resolvedMime.startsWith('image/') || IMAGE_EXTENSIONS.has(ext)) {
    const safeImageMime = resolvedMime.startsWith('image/')
      ? resolvedMime === 'image/jpg'
        ? 'image/jpeg'
        : resolvedMime
      : EXTENSION_MIME_MAP[ext] || 'image/png'

    return {
      inlineData: {
        data: buffer.toString('base64'),
        mimeType: safeImageMime,
      },
    }
  }

  let extractedText = ''

  if (TEXT_EXTENSIONS.has(ext) || resolvedMime.startsWith('text/') || resolvedMime === 'application/json') {
    extractedText = buffer.toString('utf-8').trim()
  } else if (
    ext === 'docx' ||
    resolvedMime === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ) {
    extractedText = extractDocxText(buffer)
  } else if (
    ext === 'pptx' ||
    resolvedMime === 'application/vnd.openxmlformats-officedocument.presentationml.presentation'
  ) {
    extractedText = extractPptxText(buffer)
  } else if (
    ext === 'xlsx' ||
    ext === 'xls' ||
    resolvedMime === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' ||
    resolvedMime === 'application/vnd.ms-excel'
  ) {
    extractedText = extractSpreadsheetText(buffer)
  } else if (
    ext === 'doc' ||
    ext === 'ppt' ||
    resolvedMime === 'application/msword' ||
    resolvedMime === 'application/vnd.ms-powerpoint'
  ) {
    extractedText = extractLegacyBinaryText(buffer)
  } else {
    throw new Error(
      `Unsupported file format (${file.name}). Please upload PDF, Image (PNG/JPG/WEBP), PPT/PPTX, DOC/DOCX, TXT/MD/CSV, or XLS/XLSX.`
    )
  }

  if (!extractedText) {
    const legacyHint =
      ext === 'doc' || ext === 'ppt'
        ? ' For older .doc/.ppt binary files, try converting to .docx, .pptx, or .pdf.'
        : ''
    throw new Error(`Could not extract readable text from "${file.name}".${legacyHint}`)
  }

  const truncated =
    extractedText.length > MAX_EXTRACTED_CHARS
      ? `${extractedText.slice(0, MAX_EXTRACTED_CHARS)}\n...[truncated]`
      : extractedText

  return {
    text: `\n\n--- EXTRACTED CONTENT FROM UPLOADED FILE (${file.name}) ---\n${truncated}`,
  }
}
