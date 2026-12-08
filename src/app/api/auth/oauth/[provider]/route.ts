import { NextRequest, NextResponse } from 'next/server'
import crypto from 'crypto'
import bcrypt from 'bcryptjs'
import dbConnect from '@/lib/mongodb'
import User from '@/models/User'
import { encrypt } from '@/lib/auth'
import { logActivity } from '@/lib/activity'

type OAuthProvider = 'google' | 'github'

function getReturnPath(fromParam: string | null) {
  return fromParam === 'register' ? '/register' : '/login'
}

function redirectWithError(origin: string, returnPath: string, message: string) {
  const url = new URL(returnPath, origin)
  url.searchParams.set('oauthError', message)
  return NextResponse.redirect(url)
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ provider: string }> }
) {
  const { provider } = await params
  const origin = req.nextUrl.origin
  const from = req.nextUrl.searchParams.get('from') || req.cookies.get('oauth_from')?.value || 'login'
  const returnPath = getReturnPath(from)

  if (provider !== 'google' && provider !== 'github') {
    return redirectWithError(origin, returnPath, 'Unsupported login provider.')
  }

  const typedProvider: OAuthProvider = provider
  const clientId =
    typedProvider === 'google'
      ? process.env.GOOGLE_CLIENT_ID?.trim()
      : process.env.GITHUB_CLIENT_ID?.trim()
  const clientSecret =
    typedProvider === 'google'
      ? process.env.GOOGLE_CLIENT_SECRET?.trim()
      : process.env.GITHUB_CLIENT_SECRET?.trim()

  const providerLabel = typedProvider === 'google' ? 'Google' : 'GitHub'

  if (!clientId || !clientSecret) {
    return redirectWithError(
      origin,
      returnPath,
      `${providerLabel} login is not configured on this server yet. Please sign in with your email and password (or configure ${typedProvider.toUpperCase()}_CLIENT_ID & ${typedProvider.toUpperCase()}_CLIENT_SECRET).`
    )
  }

  const callbackUrl = `${origin}/api/auth/oauth/${typedProvider}`
  const code = req.nextUrl.searchParams.get('code')
  const oauthError = req.nextUrl.searchParams.get('error')

  if (oauthError) {
    return redirectWithError(origin, returnPath, `${providerLabel} authorization was cancelled.`)
  }

  // Step 1: Initiate OAuth redirect
  if (!code) {
    const state = crypto.randomBytes(24).toString('hex')
    const authUrl =
      typedProvider === 'google'
        ? new URL('https://accounts.google.com/o/oauth2/v2/auth')
        : new URL('https://github.com/login/oauth/authorize')

    authUrl.searchParams.set('client_id', clientId)
    authUrl.searchParams.set('redirect_uri', callbackUrl)
    authUrl.searchParams.set('state', state)

    if (typedProvider === 'google') {
      authUrl.searchParams.set('response_type', 'code')
      authUrl.searchParams.set('scope', 'openid email profile')
      authUrl.searchParams.set('prompt', 'select_account')
    } else {
      authUrl.searchParams.set('scope', 'read:user user:email')
    }

    const res = NextResponse.redirect(authUrl)
    res.cookies.set('oauth_state', state, {
      httpOnly: true,
      sameSite: 'lax',
      maxAge: 600,
      path: '/',
    })
    res.cookies.set('oauth_from', from, {
      httpOnly: true,
      sameSite: 'lax',
      maxAge: 600,
      path: '/',
    })
    return res
  }

  // Step 2: Handle OAuth callback
  const stateParam = req.nextUrl.searchParams.get('state')
  const stateCookie = req.cookies.get('oauth_state')?.value
  if (!stateParam || !stateCookie || stateParam !== stateCookie) {
    return redirectWithError(origin, returnPath, 'Invalid OAuth security state. Please try again.')
  }

  try {
    let email = ''
    let name = ''
    let avatar = ''

    if (typedProvider === 'google') {
      const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          code,
          client_id: clientId,
          client_secret: clientSecret,
          redirect_uri: callbackUrl,
          grant_type: 'authorization_code',
        }),
      })
      const tokenData = await tokenRes.json()
      if (!tokenRes.ok || !tokenData.access_token) {
        throw new Error(tokenData.error_description || 'Google token exchange failed')
      }

      const profileRes = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
        headers: { Authorization: `Bearer ${tokenData.access_token}` },
      })
      const profile = await profileRes.json()
      email = (profile.email || '').trim().toLowerCase()
      name = (profile.name || email.split('@')[0] || 'Student').trim()
      avatar = profile.picture || ''
    } else {
      const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          client_id: clientId,
          client_secret: clientSecret,
          code,
          redirect_uri: callbackUrl,
        }),
      })
      const tokenData = await tokenRes.json()
      if (!tokenRes.ok || !tokenData.access_token) {
        throw new Error(tokenData.error_description || 'GitHub token exchange failed')
      }

      const ghHeaders = {
        Authorization: `Bearer ${tokenData.access_token}`,
        Accept: 'application/vnd.github+json',
        'User-Agent': 'ExamTrack',
      }

      const [userRes, emailsRes] = await Promise.all([
        fetch('https://api.github.com/user', { headers: ghHeaders }),
        fetch('https://api.github.com/user/emails', { headers: ghHeaders }),
      ])
      const ghUser = await userRes.json()
      const ghEmails = await emailsRes.json().catch(() => [])
      const primaryEmail =
        Array.isArray(ghEmails) &&
        (ghEmails.find((e: any) => e.primary && e.verified)?.email ||
          ghEmails.find((e: any) => e.verified)?.email ||
          ghEmails[0]?.email)

      email = (primaryEmail || ghUser.email || '').trim().toLowerCase()
      name = (ghUser.name || ghUser.login || email.split('@')[0] || 'Student').trim()
      avatar = ghUser.avatar_url || ''
    }

    if (!email) {
      return redirectWithError(
        origin,
        returnPath,
        `Could not retrieve a verified email from ${providerLabel}.`
      )
    }

    await dbConnect()

    let user = await User.findOne({ email })
    if (!user) {
      const randomSecret = await bcrypt.hash(crypto.randomBytes(24).toString('hex'), 10)
      user = await User.create({
        name,
        email,
        password: randomSecret,
        role: 'student',
        ...(avatar ? { profilePhoto: avatar } : {}),
      })
    } else if (user.status === 'blocked') {
      return redirectWithError(
        origin,
        returnPath,
        'This account has been suspended. Please contact support.'
      )
    }

    const sessionData = { userId: user._id.toString(), email: user.email, role: user.role }
    const expires = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    const sessionToken = await encrypt(sessionData)

    const targetPath =
      user.role === 'admin' ? '/admin' : user.role === 'faculty' ? '/faculty' : '/dashboard'
    const res = NextResponse.redirect(new URL(targetPath, origin))

    res.cookies.set('session', sessionToken, {
      expires,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
    })
    res.cookies.delete('oauth_state')
    res.cookies.delete('oauth_from')

    try {
      await logActivity(user._id.toString(), 'LOGIN', `OAuth login via ${providerLabel}`)
    } catch {
      // Non-fatal
    }

    return res
  } catch (err: any) {
    console.error(`[oauth:${typedProvider}] Error:`, err)
    return redirectWithError(
      origin,
      returnPath,
      err?.message || `${providerLabel} authentication failed.`
    )
  }
}
