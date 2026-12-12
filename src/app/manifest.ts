import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'SafePaws Nigeria - Animal & Pet Management',
    short_name: 'SafePaws',
    description:
      'Manage companion pets, livestock, herds, vaccination schedules, medical treatments, and transport across Nigeria.',
    start_url: '/dashboard',
    display: 'standalone',
    background_color: '#FFFFFF',
    theme_color: '#174C3C',
    orientation: 'portrait-primary',
    icons: [
      {
        src: '/images/safepaws-icon-192.png',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        src: '/images/safepaws-icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/images/safepaws-icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  }
}
