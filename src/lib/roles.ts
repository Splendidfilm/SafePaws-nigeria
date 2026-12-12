/**
 * SafePaws serves two customer profiles — companion pet owners and
 * small-scale livestock/poultry farmers — so account labels stay neutral
 * instead of assuming every customer is a "pet owner".
 */
export function accountRoleLabel(role?: string | null): string {
  switch (role) {
    case 'ADMIN':
      return 'SafePaws administrator'
    case 'HANDLER':
      return 'Animal handler'
    case 'CUSTOMER':
      return 'Animal Owner / Farmer'
    default:
      return 'Account Holder'
  }
}
