import request from 'supertest'
import { ulid } from 'ulid'

import app from '../src/app'
import { resetMenu, resetOrders, resetUsers } from '../src/db'
import { hashPassword } from '../src/utils/crypto'
import { slugify } from '../src/utils/slugify'

describe('Payments', () => {
  const menuItemId = ulid()

  beforeEach(async () => {
    await resetMenu([
      {
        id: menuItemId,
        name: 'Payment Bowl',
        slug: slugify('Payment Bowl'),
        description: 'Bowl for payment tests',
        price: 800,
        currency: 'KES',
        category: 'bowls',
        tags: [],
        imageUrl: 'https://example.com/payment-bowl.jpg',
        isAvailable: true
      }
    ])
    await resetOrders([])
    await resetUsers([
      {
        id: ulid(),
        email: 'pay@example.com',
        passwordHash: await hashPassword('PayPass!123'),
        name: 'Pay Tester',
        role: 'user',
        createdAt: new Date().toISOString()
      }
    ])
  })

  it('confirms a successful payment and updates the order', async () => {
    const login = await request(app)
      .post('/api/auth/login')
      .send({ email: 'pay@example.com', password: 'PayPass!123' })
      .expect(200)

    const token = login.body.accessToken

    const order = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${token}`)
      .send({
        items: [{ menuItemId, qty: 1 }],
        address: {
          line1: '12 Payment Way',
          city: 'Nairobi',
          postalCode: '00100'
        },
        deliveryOption: 'ASAP',
        paymentMethod: 'kukukupay'
      })
      .expect(201)

    const clientSecret = order.body.payment.clientSecret

    const confirm = await request(app)
      .post('/api/payments/confirm')
      .set('Authorization', `Bearer ${token}`)
      .send({
        clientSecret,
        card: {
          number: '4242424242424242',
          expMonth: 12,
          expYear: new Date().getFullYear() + 1,
          cvc: '123'
        }
      })
      .expect(200)

    expect(confirm.body.status).toBe('succeeded')

    const orders = await request(app)
      .get('/api/orders')
      .set('Authorization', `Bearer ${token}`)
      .expect(200)

    expect(orders.body.orders[0].status).toBe('PAID')
  })

  it('returns requires_action for 3DS flow', async () => {
    const login = await request(app)
      .post('/api/auth/login')
      .send({ email: 'pay@example.com', password: 'PayPass!123' })
      .expect(200)

    const token = login.body.accessToken

    const order = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${token}`)
      .send({
        items: [{ menuItemId, qty: 1 }],
        address: {
          line1: '34 Secure Ave',
          city: 'Nairobi',
          postalCode: '00200'
        },
        deliveryOption: 'ASAP',
        paymentMethod: 'kukukupay'
      })
      .expect(201)

    const clientSecret = order.body.payment.clientSecret

    const requiresAction = await request(app)
      .post('/api/payments/confirm')
      .set('Authorization', `Bearer ${token}`)
      .send({
        clientSecret,
        card: {
          number: '5555555555554444',
          expMonth: 11,
          expYear: new Date().getFullYear() + 1,
          cvc: '321'
        }
      })
      .expect(200)

    expect(requiresAction.body.status).toBe('requires_action')

    const authenticated = await request(app)
      .post('/api/payments/confirm')
      .set('Authorization', `Bearer ${token}`)
      .send({
        clientSecret,
        card: {
          number: '5555555555554444',
          expMonth: 11,
          expYear: new Date().getFullYear() + 1,
          cvc: '321'
        },
        threeDSAuthenticated: true
      })
      .expect(200)

    expect(authenticated.body.status).toBe('succeeded')
  })
})
