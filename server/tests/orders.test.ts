import request from 'supertest'
import { ulid } from 'ulid'

import app from '../src/app'
import { resetMenu, resetOrders, resetUsers } from '../src/db'
import { hashPassword } from '../src/utils/crypto'
import { slugify } from '../src/utils/slugify'

describe('Orders flow', () => {
  const menuItemId = ulid()

  beforeEach(async () => {
    await resetMenu([
      {
        id: menuItemId,
        name: 'Test Bowl',
        slug: slugify('Test Bowl'),
        description: 'A hearty test bowl',
        price: 1000,
        currency: 'KES',
        category: 'bowls',
        tags: ['vegan'],
        imageUrl: 'https://example.com/bowl.jpg',
        isAvailable: true
      }
    ])
    await resetOrders([])
    await resetUsers([
      {
        id: ulid(),
        email: 'order@example.com',
        passwordHash: await hashPassword('OrderPass!123'),
        name: 'Order User',
        role: 'user',
        createdAt: new Date().toISOString()
      }
    ])
  })

  it('creates an order and retrieves it', async () => {
    const login = await request(app)
      .post('/api/auth/login')
      .send({ email: 'order@example.com', password: 'OrderPass!123' })
      .expect(200)

    const token = login.body.accessToken

    const orderResponse = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${token}`)
      .send({
        items: [{ menuItemId, qty: 2 }],
        address: {
          line1: '123 Flavor Street',
          city: 'Nairobi',
          postalCode: '00100'
        },
        deliveryOption: 'ASAP',
        paymentMethod: 'kukukupay'
      })
      .expect(201)

    expect(orderResponse.body.order.status).toBe('PENDING_PAYMENT')
    expect(orderResponse.body.payment.clientSecret).toBeDefined()

    const orders = await request(app)
      .get('/api/orders')
      .set('Authorization', `Bearer ${token}`)
      .expect(200)

    expect(Array.isArray(orders.body.orders)).toBe(true)
    expect(orders.body.orders).toHaveLength(1)
  })
})
