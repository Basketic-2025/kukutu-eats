import type { UserRole } from '@kukuku/types'

declare global {
  namespace Express {
    interface RequestUser {
      id: string
      email: string
      role: UserRole
    }
    interface Request {
      user?: RequestUser
    }
  }
}

export {}
