import webpush from 'web-push'
import { prisma } from '@/lib/prisma'

const vapidPublicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || ''
const vapidPrivateKey = process.env.VAPID_PRIVATE_KEY || ''
const vapidSubject = process.env.VAPID_SUBJECT || 'mailto:support@safepaws.ng'

if (vapidPublicKey && vapidPrivateKey) {
  try {
    webpush.setVapidDetails(vapidSubject, vapidPublicKey, vapidPrivateKey)
  } catch (err) {
    console.warn('Could not set VAPID details:', err)
  }
}

export interface PushPayload {
  title: string
  body: string
  url?: string
  icon?: string
  badge?: string
  tag?: string
  data?: Record<string, unknown>
}

/**
 * Send a web push notification to all registered subscriptions for a user.
 * Prunes expired or invalid subscriptions automatically (HTTP 410 or 404).
 */
export async function sendPushToUser(userId: string, payload: PushPayload): Promise<number> {
  if (!vapidPublicKey || !vapidPrivateKey) {
    return 0
  }

  // Check user push notification preference
  const pref = await prisma.notificationPreference.findUnique({
    where: { userId },
  })

  if (pref && !pref.pushNotifications) {
    return 0
  }

  const subscriptions = await prisma.pushSubscription.findMany({
    where: { userId },
  })

  if (!subscriptions.length) return 0

  const notificationString = JSON.stringify({
    title: payload.title,
    body: payload.body,
    icon: payload.icon || '/images/safepaws-logo.png',
    badge: payload.badge || '/favicon.ico',
    url: payload.url || '/dashboard/notifications',
    tag: payload.tag || 'safepaws-alert',
    data: payload.data || {},
  })

  let sentCount = 0

  await Promise.all(
    subscriptions.map(async (sub) => {
      const pushSub = {
        endpoint: sub.endpoint,
        keys: {
          p256dh: sub.p256dh,
          auth: sub.auth,
        },
      }

      try {
        await webpush.sendNotification(pushSub, notificationString)
        sentCount++
      } catch (error: any) {
        // If subscription is expired (410) or not found (404), delete from database
        if (error.statusCode === 410 || error.statusCode === 404) {
          try {
            await prisma.pushSubscription.delete({
              where: { endpoint: sub.endpoint },
            })
          } catch {
            // Ignore deletion errors
          }
        } else {
          console.error(`Failed to send push notification to ${sub.endpoint}:`, error.message)
        }
      }
    })
  )

  return sentCount
}
