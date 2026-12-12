import { NextResponse } from 'next/server'
import { escapeHtml, hasEmailConfig, sendEmail } from '@/lib/email'

export async function POST(request: Request) {
  let body: Record<string, unknown>
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ message: 'Enter a valid support message.' }, { status: 400 })
  }
  const name = typeof body.name === 'string' ? body.name.trim() : ''
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
  const message = typeof body.message === 'string' ? body.message.trim() : ''
  if (name.length < 2 || name.length > 100) return NextResponse.json({ message: 'Enter your name.' }, { status: 400 })
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return NextResponse.json({ message: 'Enter a valid email address.' }, { status: 400 })
  if (message.length < 10 || message.length > 3000) return NextResponse.json({ message: 'Write a message between 10 and 3,000 characters.' }, { status: 400 })

  const supportEmail = process.env.SUPPORT_EMAIL
  if (!supportEmail || !hasEmailConfig()) {
    return NextResponse.json({ message: 'Support messages are temporarily unavailable. Please try again later.' }, { status: 503 })
  }
  try {
    await sendEmail({
      to: supportEmail,
      replyTo: email,
      subject: `SafePaws support request from ${name}`,
      html: `<p><strong>From:</strong> ${escapeHtml(name)} (${escapeHtml(email)})</p><p>${escapeHtml(message).replace(/\n/g, '<br>')}</p>`,
      text: `From: ${name} (${email})\n\n${message}`,
    })
  } catch {
    return NextResponse.json({ message: 'We could not send your message. Please try again later.' }, { status: 503 })
  }
  return NextResponse.json({ message: 'Your message has been sent. The SafePaws team will reply by email.' }, { status: 201 })
}
