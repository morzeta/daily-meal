import type { CollectionConfig } from 'payload'

import { adminOnly } from '@/access/adminOnly'
import { checkRole } from '@/access/utilities'

export const Residents: CollectionConfig = {
  slug: 'residents',
  access: {
    create: adminOnly,
    delete: adminOnly,
    read: ({ req: { user } }) => checkRole(['admin', 'caregiver', 'kitchen'], user),
    update: adminOnly,
  },
  admin: {
    group: 'Care Home',
    defaultColumns: ['name', 'room', 'station', 'table'],
    useAsTitle: 'name',
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
    },
    {
      name: 'room',
      type: 'text',
      required: true,
      admin: {
        description: 'Room',
      },
    },
    {
      name: 'station',
      type: 'text',
    },
    {
      name: 'table',
      type: 'text',
      admin: {
        description: 'Table',
      },
    },
    {
      name: 'highCalorie',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        description: 'High calorie diet',
      },
    },
    {
      name: 'aversions',
      type: 'textarea',
      admin: {
        description: 'Food dislikes or allergies',
      },
    },
    {
      name: 'notes',
      type: 'textarea',
      admin: {
        description: 'Other notes',
      },
    },
  ],
}