'use server'

import crypto from 'crypto'
import dbConnect from '@/lib/mongodb'
import AssistanceQuery from '@/models/AssistanceQuery'
import User from '@/models/User'
import { getSession } from '@/lib/auth'
import { revalidatePath } from 'next/cache'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function escapeRegex(str: string) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

async function generateUniqueFiveDigitCode(): Promise<string> {
  for (let attempt = 0; attempt < 25; attempt++) {
    const code = crypto.randomInt(10000, 100000).toString()
    const exists = await AssistanceQuery.exists({ ticketCode: code })
    if (!exists) return code
  }
  throw new Error('Could not generate a unique ticket number. Please try again.')
}

export async function submitAssistanceQuery(prevState: any, formData: FormData) {
  const role = ((formData.get('role') as string) || 'student').trim()
  const name = ((formData.get('name') as string) || '').trim()
  const identifier = ((formData.get('identifier') as string) || '').trim()
  const queryText = ((formData.get('query') as string) || '').trim()

  if (!['student', 'faculty'].includes(role)) {
    return { error: 'Please select Student or Faculty.' }
  }
  if (name.length < 2) {
    return { error: 'Please enter your full name (at least 2 characters).' }
  }
  if (!identifier || identifier.length < 2) {
    return {
      error:
        role === 'student'
          ? 'Please enter your student email address.'
          : 'Please enter your Faculty ID or email.',
    }
  }
  if (role === 'student' && !EMAIL_REGEX.test(identifier)) {
    return { error: 'Please enter a valid student email address.' }
  }
  if (queryText.length < 5) {
    return { error: 'Please describe your query in at least 5 characters.' }
  }

  try {
    await dbConnect()

    // Backend verification: ensure the student email or faculty ID/email belongs to a real account
    const verifyQuery: any = { role }
    if (identifier.includes('@')) {
      verifyQuery.email = { $regex: new RegExp(`^${escapeRegex(identifier.toLowerCase())}$`, 'i') }
    } else if (role === 'faculty') {
      verifyQuery.$or = [{ facultyId: identifier }, { mobile: identifier }]
    } else {
      verifyQuery.email = { $regex: new RegExp(`^${escapeRegex(identifier.toLowerCase())}$`, 'i') }
    }

    const matchedUser = await User.findOne(verifyQuery)
      .select('_id name email facultyId mobile role')
      .lean()

    if (!matchedUser) {
      return {
        error:
          role === 'student'
            ? 'No registered student account found with this email address. Query was not sent.'
            : 'No registered faculty account found with this Faculty ID or email. Query was not sent.',
      }
    }

    const verifiedIdentifier =
      role === 'student'
        ? matchedUser.email || identifier.toLowerCase()
        : matchedUser.facultyId || matchedUser.email || identifier

    const ticketCode = await generateUniqueFiveDigitCode()
    const created = await AssistanceQuery.create({
      ticketCode,
      role,
      verifiedUserId: matchedUser._id,
      name,
      identifier: verifiedIdentifier,
      query: queryText,
      status: 'Pending',
    })

    revalidatePath('/admin/support-help')

    return {
      success: true,
      ticketCode: created.ticketCode,
      role: created.role,
      name: created.name,
      identifier: created.identifier,
    }
  } catch (err: any) {
    console.error('[submitAssistanceQuery] Error:', err)
    return { error: err?.message || 'Failed to send your query. Please try again.' }
  }
}

export async function checkAssistanceStatus(prevState: any, formData: FormData) {
  const rawCode = ((formData.get('ticketCode') as string) || '').trim()
  const ticketCode = rawCode.replace(/\D/g, '')

  if (!/^\d{5}$/.test(ticketCode)) {
    return { error: 'Please enter a valid 5-digit query number.' }
  }

  try {
    await dbConnect()

    const record = await AssistanceQuery.findOne({ ticketCode }).lean()
    if (!record) {
      return { error: `No query found with 5-digit ID #${ticketCode}. Please verify the number.` }
    }

    return {
      found: true,
      record: {
        ticketCode: record.ticketCode,
        role: record.role,
        name: record.name,
        identifier: record.identifier,
        query: record.query,
        status: record.status,
        resolution: record.resolution || '',
        resolvedBy: record.resolvedBy || '',
        resolvedAt: record.resolvedAt ? new Date(record.resolvedAt).toISOString() : null,
        createdAt: record.createdAt ? new Date(record.createdAt).toISOString() : new Date().toISOString(),
      },
    }
  } catch (err: any) {
    console.error('[checkAssistanceStatus] Error:', err)
    return { error: err?.message || 'Unable to check status right now.' }
  }
}

export async function resolveAssistanceQuery(ticketCode: string, resolutionText: string) {
  const session = await getSession()
  if (!session?.userId) return { error: 'Unauthorized' }

  const trimmedResolution = (resolutionText || '').trim()
  if (trimmedResolution.length < 3) {
    return { error: 'Please enter a clear resolution message.' }
  }

  try {
    await dbConnect()
    const adminUser = await User.findById(session.userId).select('role name').lean()
    if (!adminUser || adminUser.role !== 'admin') {
      return { error: 'Only administrators can resolve assistance queries.' }
    }

    const updated = await AssistanceQuery.findOneAndUpdate(
      { ticketCode },
      {
        $set: {
          resolution: trimmedResolution,
          status: 'Resolved',
          resolvedBy: adminUser.name || 'Administrator',
          resolvedAt: new Date(),
        },
      },
      { new: true, lean: true }
    )

    if (!updated) {
      return { error: `Query #${ticketCode} was not found.` }
    }

    revalidatePath('/admin/support-help')

    return {
      success: true,
      item: JSON.parse(JSON.stringify(updated)),
    }
  } catch (err: any) {
    console.error('[resolveAssistanceQuery] Error:', err)
    return { error: err?.message || 'Failed to save resolution.' }
  }
}
