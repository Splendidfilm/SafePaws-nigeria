import 'next-auth'
import 'next-auth/jwt'
import type { DefaultSession } from 'next-auth'

type SafePawsRole = 'CUSTOMER' | 'HANDLER' | 'ADMIN'

declare module 'next-auth' {
  interface User {
    role: SafePawsRole
  }

  interface Session {
    user: {
      id: string
      role: SafePawsRole
    } & DefaultSession['user']
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    role?: SafePawsRole
  }
}
