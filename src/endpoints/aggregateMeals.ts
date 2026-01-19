import type { Endpoint, PayloadRequest } from 'payload'
import { checkRole } from '@/access/utilities'

export const aggregateMeals: Endpoint = {
  path: '/aggregate-meals',
  method: 'get',
  handler: async (req: PayloadRequest) => {
    const { payload, searchParams, user } = req

    // Check if user is authenticated and has correct role
    if (!user) {
      return Response.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    if (!checkRole(['admin', 'kitchen'], user)) {
      return Response.json(
        { error: 'Forbidden - Kitchen or Admin access required' },
        { status: 403 }
      )
    }

    const date = searchParams.get('date')
    const mealType = searchParams.get('mealType')

    if (!date || !mealType) {
      return Response.json(
        { error: 'Missing date or mealType parameter' },
        { status: 400 }
      )
    }

    // Fetch all meal orders for the given date and meal type
    const orders = await payload.find({
      collection: 'meal-orders',
      where: {
        and: [
          { date: { equals: date } },
          { mealType: { equals: mealType } },
        ],
      },
      depth: 1,
      limit: 0,
    })

    // Aggregate ingredients based on meal type
    const aggregation: Record<string, number> = {}

    orders.docs.forEach((order) => {
      const mealData = order[mealType as keyof typeof order]

      if (mealData && typeof mealData === 'object') {
        Object.entries(mealData).forEach(([key, value]) => {
          if (Array.isArray(value)) {
            value.forEach((item) => {
              const itemKey = `${key}_${item}`
              aggregation[itemKey] = (aggregation[itemKey] || 0) + 1
            })
          } else if (typeof value === 'boolean' && value === true) {
            aggregation[key] = (aggregation[key] || 0) + 1
          } else if (typeof value === 'string' && value) {
            const itemKey = `${key}_${value}`
            aggregation[itemKey] = (aggregation[itemKey] || 0) + 1
          }
        })
      }

      if (order.highCalorie) {
        aggregation['highCalorie'] = (aggregation['highCalorie'] || 0) + 1
      }
    })

    return Response.json({
      date,
      mealType,
      totalOrders: orders.docs.length,
      aggregation,
      orders: orders.docs,
    })
  },
}