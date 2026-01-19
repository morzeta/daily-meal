import type { CollectionConfig } from 'payload'

import { adminOnly } from '@/access/adminOnly'
import { adminOnlyFieldAccess } from '@/access/adminOnlyFieldAccess'
import { adminOrSelf } from '@/access/adminOrSelf'
import { checkRole } from '@/access/utilities'

import { ensureFirstUserIsAdmin } from './hooks/ensureFirstUserIsAdmin'

export const Users: CollectionConfig = {
  slug: 'users',
  access: {
    admin: ({ req: { user } }) => checkRole(['admin', 'caregiver', 'kitchen'], user),
    create: adminOnly,
    delete: adminOnly,
    read: ({ req: { user } }) => {
      if (!user) return false
      // Everyone can read user data (for relationship display)
      // But sensitive fields are hidden at field level
      return checkRole(['admin', 'caregiver', 'kitchen'], user)
    },
    update: adminOrSelf,
  },
  hooks: {
    beforeChange: [
      async ({ req, operation, data, originalDoc }) => {
        // Prevent admin from demoting themselves
        if (operation === 'update' && req.user) {
          const isEditingSelf = originalDoc?.id === req.user.id
          const isCurrentlyAdmin = originalDoc?.role === 'admin'
          const isChangingToNonAdmin = data.role && data.role !== 'admin'

          if (isEditingSelf && isCurrentlyAdmin && isChangingToNonAdmin) {
            throw new Error('You cannot remove your own admin role')
          }
        }
        return data
      },
    ],
  },
  admin: {
    group: 'Users',
    defaultColumns: ['name', 'email', 'role'],
    useAsTitle: 'name',
    hidden: ({ user }) => {
      if (!user) return true
      // Cast to access role property
      const userRole = (user as { role?: string }).role
      return userRole !== 'admin'
    },
  },
  auth: {
    tokenExpiration: 1209600,
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      // Everyone can read names
    },
    {
      name: 'role',
      type: 'select',
      required: true,
      hasMany: false,
      access: {
        create: adminOnlyFieldAccess,
        update: adminOnlyFieldAccess,
        // Everyone can read roles
      },
      defaultValue: 'caregiver',
      hooks: {
        beforeChange: [ensureFirstUserIsAdmin],
      },
      options: [
        { label: 'Admin', value: 'admin' },
        { label: 'Caregiver', value: 'caregiver' },
        { label: 'Kitchen', value: 'kitchen' },
      ],
    },
    // Email is part of auth, handled separately
  ],
}