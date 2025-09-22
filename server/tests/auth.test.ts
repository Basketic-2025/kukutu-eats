import request from 'supertest'

import app from '../src/app'
import { resetUsers } from '../src/db'

describe('Auth routes', () => {
  beforeEach(async () => {
    await resetUsers([])
  })

  it('registers and logs in a user', async () => {
    const signup = await request(app)
      .post('/api/auth/signup')
      .send({
        email: 'test@example.com',
        password: 'Password!123',
        name: 'Tester'
      })
      .expect(201)

    expect(signup.body.user.email).toBe('test@example.com')
    expect(signup.body.accessToken).toBeDefined()

    const rawCookies = signup.headers['set-cookie']
    const cookieArray = rawCookies ? (Array.isArray(rawCookies) ? rawCookies : [rawCookies]) : []
    expect(cookieArray.some((cookie) => cookie.includes('kukuku_refresh'))).toBe(true)

    const login = await request(app)
      .post('/api/auth/login')
      .send({ email: 'test@example.com', password: 'Password!123' })
      .expect(200)

    const token = login.body.accessToken
    expect(token).toBeDefined()

    const me = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`)
      .expect(200)

    expect(me.body.user.email).toBe('test@example.com')

    const refresh = await request(app)
      .post('/api/auth/refresh')
      .set('Cookie', login.headers['set-cookie'] ?? [])
      .expect(200)

    expect(refresh.body.accessToken).toBeDefined()
    expect(refresh.body.user.email).toBe('test@example.com')
  })
})
