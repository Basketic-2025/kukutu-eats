import { z } from 'zod'

export const userRoleSchema = z.enum(['user', 'admin'])
export type UserRole = z.infer<typeof userRoleSchema>

export const userSchema = z.object({
  id: z.string().min(1),
  email: z.string().email(),
  passwordHash: z.string().min(1),
  name: z.string().min(1),
  role: userRoleSchema,
  createdAt: z.string().datetime({ offset: true })
})
export type User = z.infer<typeof userSchema>

export const dietaryTagSchema = z.enum(['vegan', 'spicy', 'gluten-free', 'vegetarian', 'nut-free'])
export type DietaryTag = z.infer<typeof dietaryTagSchema>

export const menuCategorySchema = z.enum(['deals', 'bowls', 'sides', 'drinks', 'desserts'])
export type MenuCategory = z.infer<typeof menuCategorySchema>

export const menuItemSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  slug: z.string().min(1),
  description: z.string().min(1),
  price: z.number().nonnegative(),
  originalPrice: z.number().nonnegative().optional(),
  discount: z.number().min(0).max(100).optional(),
  currency: z.literal('KES'),
  category: menuCategorySchema,
  tags: z.array(dietaryTagSchema).default([]),
  imageUrl: z.string().url(),
  isAvailable: z.boolean()
})
export type MenuItem = z.infer<typeof menuItemSchema>

export const addressSchema = z.object({
  line1: z.string().min(3),
  line2: z.string().optional(),
  city: z.string().min(2),
  postalCode: z.string().min(3)
})
export type Address = z.infer<typeof addressSchema>

export const orderItemSchema = z.object({
  menuItemId: z.string().min(1),
  name: z.string().min(1),
  unitPrice: z.number().nonnegative(),
  qty: z.number().int().positive()
})
export type OrderItem = z.infer<typeof orderItemSchema>

export const orderStatusSchema = z.enum([
  'PENDING_PAYMENT',
  'PAID',
  'PREPARING',
  'OUT_FOR_DELIVERY',
  'DELIVERED'
])
export type OrderStatus = z.infer<typeof orderStatusSchema>

export const deliveryOptionSchema = z.enum(['ASAP', 'SCHEDULED'])
export type DeliveryOption = z.infer<typeof deliveryOptionSchema>

export const orderSchema = z.object({
  id: z.string().min(1),
  userId: z.string().min(1),
  items: z.array(orderItemSchema).min(1),
  subtotal: z.number().nonnegative(),
  deliveryFee: z.number().nonnegative(),
  total: z.number().nonnegative(),
  address: addressSchema,
  status: orderStatusSchema,
  createdAt: z.string().datetime({ offset: true }),
  paymentIntentId: z.string().min(1),
  deliveryOption: deliveryOptionSchema,
  scheduledSlot: z.string().optional(),
  notes: z.string().max(500).optional()
})
export type Order = z.infer<typeof orderSchema>

export const paymentStatusSchema = z.enum([
  'requires_payment_method',
  'requires_action',
  'succeeded',
  'failed'
])
export type PaymentStatus = z.infer<typeof paymentStatusSchema>

export const paymentIntentSchema = z.object({
  id: z.string().min(1),
  amount: z.number().int().nonnegative(),
  currency: z.literal('KES'),
  status: paymentStatusSchema,
  clientSecret: z.string().min(1),
  createdAt: z.string().datetime({ offset: true }),
  updatedAt: z.string().datetime({ offset: true })
})
export type PaymentIntent = z.infer<typeof paymentIntentSchema>

export const refreshTokenSchema = z.object({
  id: z.string().min(1),
  userId: z.string().min(1),
  tokenHash: z.string().min(1),
  createdAt: z.string().datetime({ offset: true }),
  expiresAt: z.string().datetime({ offset: true })
})
export type RefreshToken = z.infer<typeof refreshTokenSchema>

export const createUserSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().min(2)
})
export type CreateUserInput = z.infer<typeof createUserSchema>

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8)
})
export type LoginInput = z.infer<typeof loginSchema>

export const createMenuItemSchema = menuItemSchema.omit({
  id: true
}).extend({
  id: z.string().optional()
})
export type CreateMenuItemInput = z.infer<typeof createMenuItemSchema>

export const updateMenuItemSchema = createMenuItemSchema.partial({
  name: true,
  description: true,
  price: true,
  category: true,
  tags: true,
  imageUrl: true,
  isAvailable: true,
  slug: true
})
export type UpdateMenuItemInput = z.infer<typeof updateMenuItemSchema>

export const cartItemSchema = z.object({
  menuItemId: z.string().min(1),
  qty: z.number().int().positive()
})
export type CartItemInput = z.infer<typeof cartItemSchema>

export const createOrderSchema = z.object({
  items: z.array(cartItemSchema).min(1),
  address: addressSchema,
  deliveryOption: deliveryOptionSchema,
  scheduledSlot: z.string().optional(),
  paymentMethod: z.literal('kukukupay'),
  notes: z.string().max(500).optional()
})
export type CreateOrderInput = z.infer<typeof createOrderSchema>

export const createPaymentIntentSchema = z.object({
  amount: z.number().int().positive(),
  currency: z.literal('KES')
})
export type CreatePaymentIntentInput = z.infer<typeof createPaymentIntentSchema>

export const cardSchema = z.object({
  number: z.string().regex(/^\d{12,19}$/),
  expMonth: z.number().int().min(1).max(12),
  expYear: z.number().int().min(new Date().getFullYear()),
  cvc: z.string().regex(/^\d{3,4}$/)
})
export type CardDetails = z.infer<typeof cardSchema>

export const confirmPaymentSchema = z.object({
  clientSecret: z.string().min(1),
  card: cardSchema
})
export type ConfirmPaymentInput = z.infer<typeof confirmPaymentSchema>

export const siteContentSchema = z.object({
  id: z.string().min(1),
  heroHeadline: z.string().min(1),
  heroSubheadline: z.string().min(1),
  about: z.string().optional(),
  contactEmail: z.string().email().optional(),
  contactPhone: z.string().optional(),
  hours: z.array(z.object({ day: z.string(), open: z.string(), close: z.string() })).optional(),
  locations: z.array(z.object({ name: z.string(), address: z.string() })).optional()
})
export type SiteContent = z.infer<typeof siteContentSchema>

export const orderStatusFlow: OrderStatus[] = [
  'PENDING_PAYMENT',
  'PAID',
  'PREPARING',
  'OUT_FOR_DELIVERY',
  'DELIVERED'
]

export const SUPPORT_PHONE = '+254 700 000 000'
export const SUPPORT_EMAIL = 'support@kukukueats.com'
export const BRAND_NAME = 'KUKUKU EATS'

export * from './reviews'
