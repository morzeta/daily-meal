import { postgresAdapter } from '@payloadcms/db-postgres'
import {
  BoldFeature,
  ItalicFeature,
  LinkFeature,
  OrderedListFeature,
  UnderlineFeature,
  UnorderedListFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'

import { Users } from '@/collections/Users'
import { Residents } from '@/collections/Residents'
import { MealOrders } from '@/collections/MealOrders'
import { plugins } from './plugins'
import { seed } from '@/endpoints/seed'
import { aggregateMeals } from '@/endpoints/aggregateMeals'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  admin: {
    user: Users.slug,
    components: {
      views: {
        kitchenDashboard: {
          Component: '@/components/KitchenDashboard',
          path: '/kitchen-dashboard',
        },
      },
      afterNavLinks: [
        '@/components/KitchenDashboardLink',
        '@/components/LogoutButton',
      ],
    },
  },
  collections: [Users, Residents, MealOrders],
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URL || '',
    },
  }),
  editor: lexicalEditor({
    features: () => [
      UnderlineFeature(),
      BoldFeature(),
      ItalicFeature(),
      OrderedListFeature(),
      UnorderedListFeature(),
      LinkFeature(),
    ],
  }),
  endpoints: [aggregateMeals],
  globals: [],
  plugins,
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  onInit: async (payload) => {
    await seed(payload)
  },
})