import type { Payload } from 'payload'

export const seed = async (payload: Payload): Promise<void> => {
  payload.logger.info('Seeding database...')

  // === CREATE USERS ===

  const existingAdmin = await payload.find({
    collection: 'users',
    where: { email: { equals: 'admin@example.com' } },
  })

  if (existingAdmin.totalDocs === 0) {
    await payload.create({
      collection: 'users',
      data: {
        name: 'Admin User',
        email: 'admin@example.com',
        password: 'test',
        role: 'admin',
      },
    })
    payload.logger.info('— Created admin user')

    await payload.create({
      collection: 'users',
      data: {
        name: 'Caregiver User',
        email: 'caregiver@example.com',
        password: 'test',
        role: 'caregiver',
      },
    })
    payload.logger.info('— Created caregiver user')

    await payload.create({
      collection: 'users',
      data: {
        name: 'Kitchen Staff',
        email: 'kitchen@example.com',
        password: 'test',
        role: 'kitchen',
      },
    })
    payload.logger.info('— Created kitchen user')
  }

  // === CREATE RESIDENTS ===

  const existingResidents = await payload.find({
    collection: 'residents',
    limit: 1,
  })

  if (existingResidents.totalDocs === 0) {
    const residents = [
      { name: 'Hans Müller', room: '101', station: 'A', table: '1' },
      { name: 'Maria Schmidt', room: '102', station: 'A', table: '1', highCalorie: true },
      { name: 'Wilhelm Weber', room: '103', station: 'A', table: '2' },
      { name: 'Anna Fischer', room: '104', station: 'A', table: '2' },
      { name: 'Karl Bauer', room: '105', station: 'B', table: '3', highCalorie: true },
      { name: 'Elisabeth Hoffmann', room: '106', station: 'B', table: '3' },
      { name: 'Heinrich Wagner', room: '107', station: 'B', table: '4' },
      { name: 'Gertrud Becker', room: '108', station: 'B', table: '4' },
      { name: 'Otto Schäfer', room: '109', station: 'C', table: '5', highCalorie: true },
      { name: 'Helga Koch', room: '110', station: 'C', table: '5' },
    ]

    for (const resident of residents) {
      await payload.create({
        collection: 'residents',
        data: resident,
      })
    }
    payload.logger.info(`— Created ${residents.length} residents`)
  }

  // === CREATE MEAL ORDERS ===

  const existingOrders = await payload.find({
    collection: 'meal-orders',
    limit: 1,
  })

  if (existingOrders.totalDocs === 0) {
    const allResidents = await payload.find({
      collection: 'residents',
      limit: 100,
    })

    // Get the caregiver user ID
    const caregiverUser = await payload.find({
      collection: 'users',
      where: { email: { equals: 'caregiver@example.com' } },
    })
    const caregiverId = caregiverUser.docs[0]?.id

    if (!caregiverId) {
      payload.logger.error('Caregiver user not found')
      return
    }

    if (allResidents.docs.length === 0) {
      payload.logger.error('No residents found')
      return
    }

    const today = new Date().toISOString().split('T')[0]
    const r = allResidents.docs

    const orders = [
      // Breakfast orders
      {
        resident: r[0].id,
        date: today,
        mealType: 'breakfast',
        status: 'pending',
        createdBy: caregiverId,
        breakfast: {
          bread: ['bread roll'],
          spreads: ['butter'],
          beverages: ['coffee'],
        },
      },
      {
        resident: r[1].id,
        date: today,
        mealType: 'breakfast',
        status: 'pending',
        createdBy: caregiverId,
        breakfast: {
          bread: ['whole grain roll', 'white bread'],
          spreads: ['margarine', 'jam'],
          beverages: ['tea'],
          additions: ['sugar'],
        },
        highCalorie: true,
      },
      {
        resident: r[2].id,
        date: today,
        mealType: 'breakfast',
        status: 'prepared',
        createdBy: caregiverId,
        breakfast: {
          porridge: true,
          beverages: ['hot_milk'],
        },
      },
      // Lunch orders
      {
        resident: r[3].id,
        date: today,
        mealType: 'lunch',
        status: 'pending',
        createdBy: caregiverId,
        lunch: {
          portionSize: 'small',
          soup: true,
          dessert: true,
        },
      },
      {
        resident: r[4].id,
        date: today,
        mealType: 'lunch',
        status: 'pending',
        createdBy: caregiverId,
        lunch: {
          portionSize: 'large',
          soup: true,
          dessert: false,
          specialPreparations: ['pureed food'],
        },
        highCalorie: true,
      },
      {
        resident: r[5].id,
        date: today,
        mealType: 'lunch',
        status: 'prepared',
        createdBy: caregiverId,
        lunch: {
          portionSize: 'vegetarian',
          soup: false,
          dessert: true,
          restrictions: ['no fish'],
        },
      },
      // Dinner orders
      {
        resident: r[6].id,
        date: today,
        mealType: 'dinner',
        status: 'pending',
        createdBy: caregiverId,
        dinner: {
          bread: ['grey bread'],
          spreads: ['butter'],
          beverages: ['tea'],
        },
      },
      {
        resident: r[7].id,
        date: today,
        mealType: 'dinner',
        status: 'pending',
        createdBy: caregiverId,
        dinner: {
          bread: ['whole grain bread', 'white bread'],
          spreads: ['margarine'],
          beverages: ['cocoa'],
          soup: true,
        },
      },
      {
        resident: r[8].id,
        date: today,
        mealType: 'dinner',
        status: 'prepared',
        createdBy: caregiverId,
        dinner: {
          porridge: true,
          beverages: ['hot milk'],
          noFish: true,
        },
        highCalorie: true,
      },
      {
        resident: r[9].id,
        date: today,
        mealType: 'dinner',
        status: 'pending',
        createdBy: caregiverId,
        dinner: {
          bread: ['crispbread'],
          breadPreparation: ['sliced'],
          spreads: ['butter'],
          beverages: ['cold milk'],
        },
      },
    ]

    let count = 0
    for (const order of orders) {
      try {
        await payload.create({
          collection: 'meal-orders',
          data: order as any,
        })
        count++
      } catch (error) {
        payload.logger.error(`Order failed: ${JSON.stringify(error)}`)
      }
    }
    payload.logger.info(`— Created ${count} meal orders`)
  }

  payload.logger.info('Seeding complete!')
}