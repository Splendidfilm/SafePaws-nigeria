import Link from 'next/link'
import { accountRoleLabel } from '@/lib/roles'

export default function User({
  name = 'Account Holder',
  role = 'CUSTOMER',
}: {
  name?: string
  role?: string
}) {
  return (
    <Link href="/dashboard/profile" className="flex min-w-0 items-center gap-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
        {name.trim().charAt(0).toUpperCase() || 'A'}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-bold leading-tight text-text">{name}</p>
        <p className="truncate text-xs text-text-sub">{accountRoleLabel(role)}</p>
      </div>
    </Link>
  )
}
