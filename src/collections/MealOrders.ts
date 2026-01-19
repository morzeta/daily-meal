import type { CollectionConfig, FieldAccess } from 'payload'

import { checkRole } from '@/access/utilities'

// Field access: Admin and Caregiver can edit, Kitchen cannot
const caregiverFieldAccess: FieldAccess = ({ req: { user } }) => {
  if (!user) return false
  return checkRole(['admin', 'caregiver'], user)
}

export const MealOrders: CollectionConfig = {
  slug: 'meal-orders',
  access: {
    create: ({ req: { user } }) => checkRole(['admin', 'caregiver'], user),
    delete: ({ req: { user } }) => checkRole(['admin'], user),
    read: ({ req: { user } }) => checkRole(['admin', 'caregiver', 'kitchen'], user),
    update: async ({ req: { user, payload }, id }) => {
      if (!user) return false

      // Admin can always edit
      if (checkRole(['admin'], user)) return true

      // Kitchen can update (status only - handled at field level)
      if (checkRole(['kitchen'], user)) return true

      // Caregiver logic
      if (checkRole(['caregiver'], user)) {
        if (!id) return true

        const order = await payload.findByID({
          collection: 'meal-orders',
          id,
        })

        if (order?.status === 'prepared') {
          return false
        }

        return true
      }

      return false
    },
  },
  hooks: {
    beforeChange: [
      ({ req, operation, data }) => {
        if (req.user) {
          if (operation === 'create') {
            data.createdBy = req.user.id
          }
          if (operation === 'update') {
            data.lastEditedBy = req.user.id
          }
        }
        return data
      },
    ],
  },
  admin: {
    group: 'Care Home',
    defaultColumns: ['resident', 'date', 'mealType', 'status', 'createdBy'],
    useAsTitle: 'mealType',
  },
  fields: [
    // === CORE FIELDS ===
    {
      name: 'resident',
      type: 'relationship',
      relationTo: 'residents',
      required: true,
      access: {
        update: caregiverFieldAccess,
      },
      admin: {
        description: 'Select the resident',
      },
    },
    {
      name: 'date',
      type: 'date',
      required: true,
      access: {
        update: caregiverFieldAccess,
      },
      admin: {
        date: {
          pickerAppearance: 'dayOnly',
          displayFormat: 'dd.MM.yyyy',
        },
      },
    },
    {
      name: 'mealType',
      type: 'select',
      required: true,
      access: {
        update: caregiverFieldAccess,
      },
      options: [
        { label: 'Breakfast', value: 'breakfast' },
        { label: 'Lunch', value: 'lunch' },
        { label: 'Dinner', value: 'dinner' },
      ],
    },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'pending',
      options: [
        { label: 'Pending', value: 'pending' },
        { label: 'Prepared', value: 'prepared' },
      ],
      access: {
        read: () => true,
        update: ({ req: { user } }) => {
          if (!user) return false
          return checkRole(['admin', 'kitchen'], user)
        },
      },
      admin: {
        position: 'sidebar',
      },
    },

    // === TRACKING FIELDS ===
    {
      name: 'createdBy',
      type: 'relationship',
      relationTo: 'users',
      admin: {
        position: 'sidebar',
        readOnly: true,
        description: 'Created by',
      },
      access: {
        update: () => false,
      },
    },
    {
      name: 'lastEditedBy',
      type: 'relationship',
      relationTo: 'users',
      admin: {
        position: 'sidebar',
        readOnly: true,
        description: 'Last edited by',
      },
      access: {
        update: () => false,
      },
    },

    // === BREAKFAST FIELDS ===
    {
      name: 'breakfast',
      type: 'group',
      access: {
        update: caregiverFieldAccess,
      },
      admin: {
        condition: (data) => data.mealType === 'breakfast',
      },
      fields: [
        {
          name: 'followPlan',
          type: 'checkbox',
          label: 'According to plan',
          defaultValue: false,
        },
        {
          name: 'bread',
          type: 'select',
          hasMany: true,
          label: 'Bread Selection',
          options: [
            { label: 'Bread roll', value: 'bread roll' },
            { label: 'Whole grain roll', value: 'whole grain roll' },
            { label: 'Grey bread', value: 'grey roll' },
            { label: 'Whole grain bread', value: 'whole grain bread' },
            { label: 'White bread', value: 'white bread' },
            { label: 'Crispbread', value: 'crispbread' },
          ],
        },
        {
          name: 'porridge',
          type: 'checkbox',
          label: 'Porridge/Puree',
          defaultValue: false,
        },
        {
          name: 'breadPreparation',
          type: 'select',
          hasMany: true,
          label: 'Bread Preparation',
          options: [
            { label: 'Sliced', value: 'sliced' },
            { label: 'Spread', value: 'spread' },
          ],
        },
        {
          name: 'spreads',
          type: 'select',
          hasMany: true,
          label: 'Spreads',
          options: [
            { label: 'Butter', value: 'butter' },
            { label: 'Margarine', value: 'margarine' },
            { label: 'Jam', value: 'jam' },
            { label: 'Diabetic jam', value: 'diabetic_jam' },
            { label: 'Honey', value: 'honey' },
            { label: 'Cheese', value: 'cheese' },
            { label: 'Quark', value: 'quark' },
            { label: 'Sausage', value: 'sausage' },
          ],
        },
        {
          name: 'beverages',
          type: 'select',
          hasMany: true,
          label: 'Beverages',
          options: [
            { label: 'Coffee', value: 'coffee' },
            { label: 'Tea', value: 'tea' },
            { label: 'Hot milk', value: 'hot_milk' },
            { label: 'Cold milk', value: 'cold_milk' },
          ],
        },
        {
          name: 'additions',
          type: 'select',
          hasMany: true,
          label: 'Additions',
          options: [
            { label: 'Sugar', value: 'sugar' },
            { label: 'Sweetener', value: 'sweetener' },
            { label: 'Coffee creamer', value: 'creamer' },
          ],
        },
      ],
    },

    // === LUNCH FIELDS ===
    {
      name: 'lunch',
      type: 'group',
      access: {
        update: caregiverFieldAccess,
      },
      admin: {
        condition: (data) => data.mealType === 'lunch',
      },
      fields: [
        {
          name: 'portionSize',
          type: 'select',
          label: 'Portion Size',
          options: [
            { label: 'Small', value: 'small' },
            { label: 'Large', value: 'large' },
            { label: 'Vegetarian', value: 'vegetarian' },
          ],
        },
        {
          name: 'soup',
          type: 'checkbox',
          label: 'Soup',
          defaultValue: false,
        },
        {
          name: 'dessert',
          type: 'checkbox',
          label: 'Dessert',
          defaultValue: false,
        },
        {
          name: 'specialPreparations',
          type: 'select',
          hasMany: true,
          label: 'Special Preparations',
          options: [
            { label: 'Pureed food', value: 'pureed food' },
            { label: 'Pureed meat', value: 'pureed meat' },
            { label: 'Sliced meat', value: 'sliced meat' },
            { label: 'Mashed potatoes', value: 'mashed potatoes' },
          ],
        },
        {
          name: 'restrictions',
          type: 'select',
          hasMany: true,
          label: 'Restrictions',
          options: [
            { label: 'No fish', value: 'no fish' },
            { label: 'Fingerfood', value: 'fingerfood' },
            { label: 'Only sweet', value: 'only sweet' },
          ],
        },
      ],
    },

    // === DINNER FIELDS ===
    {
      name: 'dinner',
      type: 'group',
      access: {
        update: caregiverFieldAccess,
      },
      admin: {
        condition: (data) => data.mealType === 'dinner',
      },
      fields: [
        {
          name: 'followPlan',
          type: 'checkbox',
          label: 'According to plan',
          defaultValue: false,
        },
        {
          name: 'bread',
          type: 'select',
          hasMany: true,
          label: 'Bread Selection',
          options: [
            { label: 'Grey bread', value: 'grey bread' },
            { label: 'Whole grain bread', value: 'whole grain bread' },
            { label: 'White bread', value: 'white bread' },
            { label: 'Crispbread', value: 'crispbread' },
          ],
        },
        {
          name: 'breadPreparation',
          type: 'select',
          hasMany: true,
          label: 'Bread Preparation',
          options: [
            { label: 'Spread', value: 'spread' },
            { label: 'Sliced', value: 'sliced' },
          ],
        },
        {
          name: 'spreads',
          type: 'select',
          hasMany: true,
          label: 'Spreads',
          options: [
            { label: 'Butter', value: 'butter' },
            { label: 'Margarine', value: 'margarine' },
          ],
        },
        {
          name: 'soup',
          type: 'checkbox',
          label: 'Soup',
          defaultValue: false,
        },
        {
          name: 'porridge',
          type: 'checkbox',
          label: 'Puree',
          defaultValue: false,
        },
        {
          name: 'noFish',
          type: 'checkbox',
          label: 'No fish',
          defaultValue: false,
        },
        {
          name: 'beverages',
          type: 'select',
          hasMany: true,
          label: 'Beverages',
          options: [
            { label: 'Tea', value: 'tea' },
            { label: 'Cocoa', value: 'cocoa' },
            { label: 'Hot milk', value: 'hot milk' },
            { label: 'Cold milk', value: 'cold milk' },
          ],
        },
        {
          name: 'additions',
          type: 'select',
          hasMany: true,
          label: 'Additions',
          options: [
            { label: 'Sugar', value: 'sugar' },
            { label: 'Sweetener', value: 'sweetener' },
          ],
        },
      ],
    },

    // === COMMON FIELDS ===
    {
      name: 'highCalorie',
      type: 'checkbox',
      label: 'High calorie',
      defaultValue: false,
      access: {
        update: caregiverFieldAccess,
      },
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'notes',
      type: 'textarea',
      label: 'Other notes',
      access: {
        update: caregiverFieldAccess,
      },
      admin: {
        position: 'sidebar',
      },
    },
  ],
}