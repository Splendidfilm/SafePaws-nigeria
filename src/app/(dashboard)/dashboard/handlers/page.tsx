import FeatureUnavailable from '@/components/dashboard/FeatureUnavailable'

export default function HandlersPage() {
  return <FeatureUnavailable title="Handler profiles aren't available yet" description="The app does not currently provide a handler directory. The team will confirm who is responsible for a trip in its written service details." href="/dashboard/bookings" linkLabel="View my bookings" />
}
