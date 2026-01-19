import type { User } from '@/payload-types'

export const checkRole = (allowedRoles: User['role'][], user?: User | null): boolean => {
  if (user && user.role) {
    return allowedRoles.includes(user.role)
  }
  return false
}