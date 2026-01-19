import type { FieldHook } from 'payload'

import type { User } from '@/payload-types'

// Ensure the first user created is an admin
// 1. Lookup users on create
// 2. If no users exist, set role to 'admin'
export const ensureFirstUserIsAdmin: FieldHook<User> = async ({ operation, req, value }) => {
  if (operation === 'create') {
    const users = await req.payload.find({ 
      collection: 'users', 
      depth: 0, 
      limit: 0 
    })
    
    if (users.totalDocs === 0) {
      return 'admin'
    }
  }

  return value
}