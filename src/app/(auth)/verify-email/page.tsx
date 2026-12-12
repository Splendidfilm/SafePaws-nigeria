import Verify from '@/components/auth/Verify'

export default async function VerifyEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string; sent?: string }>
}) {
  const { token, sent } = await searchParams
  return <Verify token={token ?? ''} sent={sent === '1'} />
}
