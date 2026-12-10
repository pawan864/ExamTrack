export interface ExportableQuestion {
  questionType?: string
  type?: string
  questionText?: string
  question?: string
  options?: string[]
  correctOptionIndex?: number
  correctAnswer?: number
  modelAnswer?: string
  marks?: number
}

export interface ExportQuestionSet {
  title: string
  platformName?: string
  examLabel?: string
  examYear?: string
  subject?: string
  topic?: string
  tag?: string
  questionType?: string
  durationMinutes?: number
  questions: ExportableQuestion[]
}

function getSafeFileName(title: string, ext: 'pdf' | 'docx'): string {
  const cleaned = (title || 'lecture-questions')
    .trim()
    .replace(/[^a-zA-Z0-9._ -]+/g, '_')
    .replace(/\s+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 80)
  return `${cleaned || 'lecture_questions'}.${ext}`
}

function normalizeQuestion(q: ExportableQuestion) {
  const options = Array.isArray(q.options) ? q.options.filter((o) => String(o ?? '').trim().length > 0) : []
  const isSubjective =
    q.questionType === 'subjective' || q.type === 'subjective' || options.length === 0
  const text = (q.questionText || q.question || '').trim()
  const rawIndex =
    typeof q.correctOptionIndex === 'number'
      ? q.correctOptionIndex
      : typeof q.correctAnswer === 'number'
        ? q.correctAnswer
        : 0
  const safeCorrectIndex =
    !isSubjective && rawIndex >= 0 && rawIndex < options.length ? rawIndex : -1

  return {
    text,
    options,
    isSubjective,
    correctIndex: safeCorrectIndex,
    modelAnswer: (q.modelAnswer || '').trim(),
    marks: typeof q.marks === 'number' && q.marks > 0 ? q.marks : 1,
  }
}

function buildMetadataLine(set: ExportQuestionSet): string {
  const parts = [
    set.platformName,
    set.examLabel,
    set.subject,
    set.topic && set.topic !== set.title ? set.topic : '',
    set.tag,
    `${set.questions.length} Questions`,
  ].filter((x): x is string => Boolean(x && String(x).trim()))

  return Array.from(new Set(parts)).join('  •  ')
}

function sanitizeForPdf(input: string): string {
  return (input || '')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u2026/g, '...')
    .replace(/\u2022/g, '-')
    .replace(/\u00D7/g, 'x')
    .replace(/\u00F7/g, '/')
    .replace(/\u00B1/g, '+/-')
    .replace(/\u2264/g, '<=')
    .replace(/\u2265/g, '>=')
    .replace(/\u2260/g, '!=')
    .replace(/\u2248/g, '~=')
    .replace(/\u2192/g, '->')
    .replace(/\u2190/g, '<-')
    .replace(/\u21D2/g, '=>')
    .replace(/\u221A/g, 'sqrt')
    .replace(/\u221E/g, 'infinity')
    .replace(/\u00B2/g, '^2')
    .replace(/\u00B3/g, '^3')
    .replace(/\u00B0/g, ' deg')
    .replace(/\u03B1/g, 'alpha')
    .replace(/\u03B2/g, 'beta')
    .replace(/\u03B3/g, 'gamma')
    .replace(/\u03B8/g, 'theta')
    .replace(/\u03BB/g, 'lambda')
    .replace(/\u03BC/g, 'mu')
    .replace(/\u03C0/g, 'pi')
    .replace(/\u03C3/g, 'sigma')
    .replace(/\u03C9/g, 'omega')
    .replace(/\u0394/g, 'Delta')
    .replace(/\u03A9/g, 'Ohm')
    .replace(/[^\x20-\x7E\xA0-\xFF\n]/g, '')
}

export async function downloadQuestionsAsPdf(set: ExportQuestionSet) {
  if (!set.questions?.length) {
    throw new Error('No questions available to export.')
  }

  const { jsPDF } = await import('jspdf')
  const doc = new jsPDF({ unit: 'pt', format: 'a4' })

  const pageWidth = doc.internal.pageSize.getWidth()
  const pageHeight = doc.internal.pageSize.getHeight()
  const marginX = 44
  const maxWidth = pageWidth - marginX * 2
  const bottomLimit = pageHeight - 48
  let y = 48

  const ensureSpace = (needed: number) => {
    if (y + needed > bottomLimit) {
      doc.addPage()
      y = 48
    }
  }

  // Header
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(17)
  doc.setTextColor(30, 41, 59)
  const titleLines = doc.splitTextToSize(sanitizeForPdf(set.title || 'Practice Questions'), maxWidth)
  doc.text(titleLines, marginX, y)
  y += titleLines.length * 21 + 4

  const metaLine = sanitizeForPdf(buildMetadataLine(set))
  if (metaLine) {
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(10)
    doc.setTextColor(100, 116, 139)
    const metaLines = doc.splitTextToSize(metaLine, maxWidth)
    doc.text(metaLines, marginX, y)
    y += metaLines.length * 14 + 6
  }

  doc.setDrawColor(203, 213, 225)
  doc.line(marginX, y, pageWidth - marginX, y)
  y += 18

  const normalized = set.questions.map(normalizeQuestion)

  // Questions section
  normalized.forEach((q, idx) => {
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(11)
    doc.setTextColor(15, 23, 42)
    const qPrefix = `Q${idx + 1}. `
    const qMarkLabel = ` [${q.marks} ${q.marks === 1 ? 'mark' : 'marks'}]`
    const qLines = doc.splitTextToSize(sanitizeForPdf(`${qPrefix}${q.text}${qMarkLabel}`), maxWidth)

    ensureSpace(qLines.length * 15 + (q.isSubjective ? 22 : q.options.length * 15) + 12)

    doc.text(qLines, marginX, y)
    y += qLines.length * 15 + 4

    doc.setFont('helvetica', 'normal')
    doc.setFontSize(10.5)
    doc.setTextColor(51, 65, 85)

    if (q.isSubjective) {
      doc.setTextColor(100, 116, 139)
      doc.text('(Subjective / Descriptive Question)', marginX + 16, y)
      y += 16
    } else {
      q.options.forEach((opt, optIdx) => {
        const optLines = doc.splitTextToSize(
          sanitizeForPdf(`${String.fromCharCode(65 + optIdx)}) ${opt}`),
          maxWidth - 20
        )
        ensureSpace(optLines.length * 14 + 4)
        doc.text(optLines, marginX + 16, y)
        y += optLines.length * 14 + 2
      })
    }

    y += 10
  })

  // Answer Key & Solutions section
  doc.addPage()
  y = 48

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(15)
  doc.setTextColor(30, 41, 59)
  doc.text('Answer Key & Solutions', marginX, y)
  y += 14
  doc.setDrawColor(203, 213, 225)
  doc.line(marginX, y, pageWidth - marginX, y)
  y += 20

  normalized.forEach((q, idx) => {
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(10.5)
    doc.setTextColor(15, 23, 42)

    if (!q.isSubjective && q.correctIndex >= 0) {
      const letter = String.fromCharCode(65 + q.correctIndex)
      const ansText = sanitizeForPdf(`Q${idx + 1}. Answer: ${letter}) ${q.options[q.correctIndex]}`)
      const lines = doc.splitTextToSize(ansText, maxWidth)
      ensureSpace(lines.length * 14 + 8)
      doc.text(lines, marginX, y)
      y += lines.length * 14 + 6
    } else {
      const header = `Q${idx + 1}. Model Answer:`
      const modelLines = doc.splitTextToSize(
        sanitizeForPdf(q.modelAnswer || 'Refer to faculty solution.'),
        maxWidth - 14
      )
      ensureSpace(16 + modelLines.length * 14 + 8)
      doc.text(header, marginX, y)
      y += 15
      doc.setFont('helvetica', 'normal')
      doc.setTextColor(51, 65, 85)
      doc.text(modelLines, marginX + 14, y)
      y += modelLines.length * 14 + 8
    }
  })

  doc.save(getSafeFileName(set.title, 'pdf'))
}

function escapeXml(value: string): string {
  return (value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, '')
}

function makeDocxParagraph(
  text: string,
  opts?: { bold?: boolean; sizeHalfPt?: number; color?: string; indentLeftTwips?: number; spaceAfterTwips?: number }
): string {
  const rPrParts: string[] = []
  if (opts?.bold) rPrParts.push('<w:b/>')
  if (opts?.sizeHalfPt) rPrParts.push(`<w:sz w:val="${opts.sizeHalfPt}"/><w:szCs w:val="${opts.sizeHalfPt}"/>`)
  if (opts?.color) rPrParts.push(`<w:color w:val="${opts.color}"/>`)
  const rPr = rPrParts.length ? `<w:rPr>${rPrParts.join('')}</w:rPr>` : ''

  const pPrParts: string[] = []
  if (opts?.spaceAfterTwips !== undefined) {
    pPrParts.push(`<w:spacing w:after="${opts.spaceAfterTwips}"/>`)
  }
  if (opts?.indentLeftTwips) {
    pPrParts.push(`<w:ind w:left="${opts.indentLeftTwips}"/>`)
  }
  const pPr = pPrParts.length ? `<w:pPr>${pPrParts.join('')}</w:pPr>` : ''

  const lines = (text || '').split(/\r?\n/)
  const runs = lines
    .map((line, i) => {
      const br = i > 0 ? '<w:br/>' : ''
      return `${br}<w:r>${rPr}<w:t xml:space="preserve">${escapeXml(line)}</w:t></w:r>`
    })
    .join('')

  return `<w:p>${pPr}${runs}</w:p>`
}

const CRC_TABLE = (() => {
  const table = new Uint32Array(256)
  for (let i = 0; i < 256; i++) {
    let c = i
    for (let k = 0; k < 8; k++) {
      c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    }
    table[i] = c >>> 0
  }
  return table
})()

function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff
  for (let i = 0; i < bytes.length; i++) {
    crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8)
  }
  return (crc ^ 0xffffffff) >>> 0
}

/**
 * Packages XML entries into a standard uncompressed (STORE) ZIP archive suitable for `.docx`.
 */
function buildStoreZip(files: Array<{ name: string; content: string }>): Uint8Array {
  const encoder = new TextEncoder()
  const localParts: Uint8Array[] = []
  const centralParts: Uint8Array[] = []
  let offset = 0

  for (const file of files) {
    const nameBytes = encoder.encode(file.name)
    const dataBytes = encoder.encode(file.content)
    const crc = crc32(dataBytes)

    // Local file header (30 bytes + name)
    const lfh = new Uint8Array(30 + nameBytes.length)
    const lfhView = new DataView(lfh.buffer)
    lfhView.setUint32(0, 0x04034b50, true)
    lfhView.setUint16(4, 20, true) // version needed
    lfhView.setUint16(6, 0x0800, true) // UTF-8 filename flag
    lfhView.setUint16(8, 0, true) // compression: STORE (0)
    lfhView.setUint16(10, 0, true)
    lfhView.setUint16(12, 0, true)
    lfhView.setUint32(14, crc, true)
    lfhView.setUint32(18, dataBytes.length, true)
    lfhView.setUint32(22, dataBytes.length, true)
    lfhView.setUint16(26, nameBytes.length, true)
    lfhView.setUint16(28, 0, true)
    lfh.set(nameBytes, 30)

    localParts.push(lfh, dataBytes)

    // Central directory header (46 bytes + name)
    const cdh = new Uint8Array(46 + nameBytes.length)
    const cdhView = new DataView(cdh.buffer)
    cdhView.setUint32(0, 0x02014b50, true)
    cdhView.setUint16(4, 20, true)
    cdhView.setUint16(6, 20, true)
    cdhView.setUint16(8, 0x0800, true)
    cdhView.setUint16(10, 0, true)
    cdhView.setUint16(12, 0, true)
    cdhView.setUint16(14, 0, true)
    cdhView.setUint32(16, crc, true)
    cdhView.setUint32(20, dataBytes.length, true)
    cdhView.setUint32(24, dataBytes.length, true)
    cdhView.setUint16(28, nameBytes.length, true)
    cdhView.setUint16(30, 0, true)
    cdhView.setUint16(32, 0, true)
    cdhView.setUint16(34, 0, true)
    cdhView.setUint16(36, 0, true)
    cdhView.setUint32(38, 0, true)
    cdhView.setUint32(42, offset, true)
    cdh.set(nameBytes, 46)

    centralParts.push(cdh)
    offset += lfh.length + dataBytes.length
  }

  const centralSize = centralParts.reduce((sum, part) => sum + part.length, 0)
  const eocd = new Uint8Array(22)
  const eocdView = new DataView(eocd.buffer)
  eocdView.setUint32(0, 0x06054b50, true)
  eocdView.setUint16(4, 0, true)
  eocdView.setUint16(6, 0, true)
  eocdView.setUint16(8, files.length, true)
  eocdView.setUint16(10, files.length, true)
  eocdView.setUint32(12, centralSize, true)
  eocdView.setUint32(16, offset, true)
  eocdView.setUint16(20, 0, true)

  const totalLength = offset + centralSize + eocd.length
  const out = new Uint8Array(totalLength)
  let cursor = 0

  for (const part of localParts) {
    out.set(part, cursor)
    cursor += part.length
  }
  for (const part of centralParts) {
    out.set(part, cursor)
    cursor += part.length
  }
  out.set(eocd, cursor)

  return out
}

export function buildDocxBytes(set: ExportQuestionSet): Uint8Array {
  if (!set.questions?.length) {
    throw new Error('No questions available to export.')
  }

  const normalized = set.questions.map(normalizeQuestion)
  const paragraphs: string[] = []

  paragraphs.push(
    makeDocxParagraph(set.title || 'Practice Questions', {
      bold: true,
      sizeHalfPt: 34,
      color: '1E293B',
      spaceAfterTwips: 80,
    })
  )

  const metaLine = buildMetadataLine(set)
  if (metaLine) {
    paragraphs.push(
      makeDocxParagraph(metaLine, {
        sizeHalfPt: 20,
        color: '64748B',
        spaceAfterTwips: 240,
      })
    )
  }

  normalized.forEach((q, idx) => {
    paragraphs.push(
      makeDocxParagraph(`Q${idx + 1}. ${q.text} [${q.marks} ${q.marks === 1 ? 'mark' : 'marks'}]`, {
        bold: true,
        sizeHalfPt: 22,
        color: '0F172A',
        spaceAfterTwips: 80,
      })
    )

    if (q.isSubjective) {
      paragraphs.push(
        makeDocxParagraph('(Subjective / Descriptive Question)', {
          sizeHalfPt: 21,
          color: '64748B',
          indentLeftTwips: 360,
          spaceAfterTwips: 160,
        })
      )
    } else {
      q.options.forEach((opt, optIdx) => {
        paragraphs.push(
          makeDocxParagraph(`${String.fromCharCode(65 + optIdx)}) ${opt}`, {
            sizeHalfPt: 21,
            color: '334155',
            indentLeftTwips: 360,
            spaceAfterTwips: optIdx === q.options.length - 1 ? 180 : 60,
          })
        )
      })
    }
  })

  // Page break before Answer Key
  paragraphs.push('<w:p><w:r><w:br w:type="page"/></w:r></w:p>')
  paragraphs.push(
    makeDocxParagraph('Answer Key & Solutions', {
      bold: true,
      sizeHalfPt: 30,
      color: '1E293B',
      spaceAfterTwips: 200,
    })
  )

  normalized.forEach((q, idx) => {
    if (!q.isSubjective && q.correctIndex >= 0) {
      const letter = String.fromCharCode(65 + q.correctIndex)
      paragraphs.push(
        makeDocxParagraph(`Q${idx + 1}. Answer: ${letter}) ${q.options[q.correctIndex]}`, {
          bold: true,
          sizeHalfPt: 21,
          color: '0F172A',
          spaceAfterTwips: 100,
        })
      )
    } else {
      paragraphs.push(
        makeDocxParagraph(`Q${idx + 1}. Model Answer:`, {
          bold: true,
          sizeHalfPt: 21,
          color: '0F172A',
          spaceAfterTwips: 40,
        })
      )
      paragraphs.push(
        makeDocxParagraph(q.modelAnswer || 'Refer to faculty solution.', {
          sizeHalfPt: 21,
          color: '334155',
          indentLeftTwips: 360,
          spaceAfterTwips: 140,
        })
      )
    }
  })

  const bytes = packageParagraphsToDocxBytes(paragraphs)
  return bytes
}

function packageParagraphsToDocxBytes(paragraphs: string[]): Uint8Array {
  const documentXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    ${paragraphs.join('\n    ')}
    <w:sectPr>
      <w:pgSz w:w="11906" w:h="16838"/>
      <w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134"/>
    </w:sectPr>
  </w:body>
</w:document>`

  const contentTypesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
</Types>`

  const relsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`

  return buildStoreZip([
    { name: '[Content_Types].xml', content: contentTypesXml },
    { name: '_rels/.rels', content: relsXml },
    { name: 'word/document.xml', content: documentXml },
  ])
}

function triggerDocxDownload(bytes: Uint8Array, fileName: string) {
  const buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function downloadQuestionsAsDocx(set: ExportQuestionSet) {
  const bytes = buildDocxBytes(set)
  triggerDocxDownload(bytes, getSafeFileName(set.title, 'docx'))
}

export interface ExportableLectureSlide {
  slideNumber: number
  title: string
  subtitle?: string
  bulletPoints: string[]
  keyHighlight?: string
  example?: string
  speakerNotes?: string
}

export interface ExportLectureDeck {
  title: string
  platformName?: string
  subject?: string
  topic?: string
  slides: ExportableLectureSlide[]
}

export async function downloadLectureSlidesAsPdf(deck: ExportLectureDeck) {
  if (!deck.slides?.length) {
    throw new Error('No slides available to export.')
  }

  const { jsPDF } = await import('jspdf')
  const doc = new jsPDF({ unit: 'pt', format: 'a4' })
  const pageWidth = doc.internal.pageSize.getWidth()
  const pageHeight = doc.internal.pageSize.getHeight()
  const marginX = 44
  const maxWidth = pageWidth - marginX * 2
  const bottomLimit = pageHeight - 48

  deck.slides.forEach((slide, idx) => {
    if (idx > 0) doc.addPage()
    let y = 48

    const ensureSpace = (needed: number) => {
      if (y + needed > bottomLimit) {
        doc.addPage()
        y = 48
      }
    }

    // Deck / slide header
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(10)
    doc.setTextColor(79, 70, 229)
    const metaParts = [
      `SLIDE ${slide.slideNumber || idx + 1} OF ${deck.slides.length}`,
      deck.platformName,
      deck.subject,
      deck.topic,
    ].filter((v): v is string => Boolean(v && v.trim()))
    doc.text(sanitizeForPdf(metaParts.join('  •  ')), marginX, y)
    y += 18

    // Slide Title
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(17)
    doc.setTextColor(15, 23, 42)
    const titleLines = doc.splitTextToSize(sanitizeForPdf(slide.title || `Slide ${idx + 1}`), maxWidth)
    doc.text(titleLines, marginX, y)
    y += titleLines.length * 21 + 4

    // Subtitle
    if (slide.subtitle) {
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(11)
      doc.setTextColor(100, 116, 139)
      const subLines = doc.splitTextToSize(sanitizeForPdf(slide.subtitle), maxWidth)
      doc.text(subLines, marginX, y)
      y += subLines.length * 15 + 6
    }

    doc.setDrawColor(203, 213, 225)
    doc.line(marginX, y, pageWidth - marginX, y)
    y += 18

    // Bullet Points
    if (Array.isArray(slide.bulletPoints)) {
      slide.bulletPoints.forEach((pt, pIdx) => {
        doc.setFont('helvetica', 'normal')
        doc.setFontSize(11)
        doc.setTextColor(30, 41, 59)
        const lines = doc.splitTextToSize(sanitizeForPdf(`${pIdx + 1}. ${pt}`), maxWidth - 10)
        ensureSpace(lines.length * 15 + 8)
        doc.text(lines, marginX + 6, y)
        y += lines.length * 15 + 8
      })
    }

    if (slide.keyHighlight) {
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(10.5)
      doc.setTextColor(180, 83, 9)
      const hlLines = doc.splitTextToSize(sanitizeForPdf(`Key Highlight: ${slide.keyHighlight}`), maxWidth - 12)
      ensureSpace(hlLines.length * 14 + 12)
      y += 6
      doc.text(hlLines, marginX + 6, y)
      y += hlLines.length * 14 + 8
    }

    if (slide.example) {
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(10.5)
      doc.setTextColor(6, 95, 70)
      const exLines = doc.splitTextToSize(sanitizeForPdf(`Example: ${slide.example}`), maxWidth - 12)
      ensureSpace(exLines.length * 14 + 12)
      y += 4
      doc.text(exLines, marginX + 6, y)
      y += exLines.length * 14 + 8
    }

    if (slide.speakerNotes) {
      doc.setFont('helvetica', 'italic')
      doc.setFontSize(10)
      doc.setTextColor(71, 85, 105)
      const noteLines = doc.splitTextToSize(sanitizeForPdf(`Teaching Notes: ${slide.speakerNotes}`), maxWidth - 12)
      ensureSpace(noteLines.length * 13 + 12)
      y += 6
      doc.text(noteLines, marginX + 6, y)
    }
  })

  doc.save(getSafeFileName(`${deck.title || 'lecture_slides'}_slides`, 'pdf'))
}

export function downloadLectureSlidesAsDocx(deck: ExportLectureDeck) {
  if (!deck.slides?.length) {
    throw new Error('No slides available to export.')
  }

  const paragraphs: string[] = []
  paragraphs.push(
    makeDocxParagraph(deck.title || 'AI Lecture Notes', {
      bold: true,
      sizeHalfPt: 34,
      color: '1E293B',
      spaceAfterTwips: 100,
    })
  )

  const metaParts = [deck.platformName, deck.subject, deck.topic, `${deck.slides.length} Slides`]
    .filter((x): x is string => Boolean(x && x.trim()))
    .join('  •  ')

  if (metaParts) {
    paragraphs.push(
      makeDocxParagraph(metaParts, {
        sizeHalfPt: 20,
        color: '64748B',
        spaceAfterTwips: 260,
      })
    )
  }

  deck.slides.forEach((slide, idx) => {
    paragraphs.push(
      makeDocxParagraph(`Slide ${slide.slideNumber || idx + 1}: ${slide.title}`, {
        bold: true,
        sizeHalfPt: 26,
        color: '3730A3',
        spaceAfterTwips: 80,
      })
    )

    if (slide.subtitle) {
      paragraphs.push(
        makeDocxParagraph(slide.subtitle, {
          sizeHalfPt: 21,
          color: '475569',
          spaceAfterTwips: 100,
        })
      )
    }

    if (Array.isArray(slide.bulletPoints)) {
      slide.bulletPoints.forEach((pt, pIdx) => {
        paragraphs.push(
          makeDocxParagraph(`${pIdx + 1}. ${pt}`, {
            sizeHalfPt: 21,
            color: '1E293B',
            indentLeftTwips: 360,
            spaceAfterTwips: 80,
          })
        )
      })
    }

    if (slide.keyHighlight) {
      paragraphs.push(
        makeDocxParagraph(`Key Highlight: ${slide.keyHighlight}`, {
          bold: true,
          sizeHalfPt: 20,
          color: 'B45309',
          indentLeftTwips: 360,
          spaceAfterTwips: 80,
        })
      )
    }

    if (slide.example) {
      paragraphs.push(
        makeDocxParagraph(`Example: ${slide.example}`, {
          sizeHalfPt: 20,
          color: '065F46',
          indentLeftTwips: 360,
          spaceAfterTwips: 80,
        })
      )
    }

    if (slide.speakerNotes) {
      paragraphs.push(
        makeDocxParagraph(`Teaching Notes: ${slide.speakerNotes}`, {
          sizeHalfPt: 19,
          color: '64748B',
          indentLeftTwips: 360,
          spaceAfterTwips: 200,
        })
      )
    }
  })

  const bytes = packageParagraphsToDocxBytes(paragraphs)
  triggerDocxDownload(bytes, getSafeFileName(`${deck.title || 'lecture_slides'}_slides`, 'docx'))
}
