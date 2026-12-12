type EmailMessage = {
  to: string
  subject: string
  html: string
  text: string
  replyTo?: string
}

export function hasEmailConfig() {
  return Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM)
}

export function escapeHtml(value: string) {
  const replacements: Record<string, string> = {
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }
  return value.replace(/[&<>"']/g, (character) => replacements[character] ?? character)
}

export function getAppUrl() {
  return (process.env.AUTH_URL || process.env.NEXTAUTH_URL || 'http://localhost:3000').replace(/\/$/, '')
}

export async function sendEmail(message: EmailMessage) {
  const apiKey = process.env.RESEND_API_KEY
  const from = process.env.EMAIL_FROM
  if (!apiKey || !from) throw new Error('Email delivery is not configured.')

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ ...message, from, reply_to: message.replyTo }),
  })

  if (!response.ok) {
    const details = await response.text()
    console.error('Email delivery failed:', response.status, details)
    throw new Error('Email delivery failed.')
  }
}
