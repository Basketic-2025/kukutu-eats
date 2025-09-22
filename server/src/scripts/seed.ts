import type { DietaryTag, MenuCategory } from '@kukuku/types'
import { ulid } from 'ulid'

import {
  resetMenu,
  resetOrders,
  resetPaymentIntents,
  resetRefreshTokens,
  resetUsers,
  updateSiteContent
} from '../db'
import { hashPassword } from '../utils/crypto'
import { slugify } from '../utils/slugify'

const createMenuItem = (
  name: string,
  description: string,
  price: number,
  category: MenuCategory,
  tags: DietaryTag[],
  imageUrl: string
) => ({
  id: ulid(),
  name,
  slug: slugify(name),
  description,
  price,
  currency: 'KES' as const,
  category,
  tags,
  imageUrl,
  isAvailable: true
})

const menuItems = [
  createMenuItem(
    'Sesame Teriyaki Chicken Bowl',
    'Fire-grilled chicken glazed in teriyaki, on ginger-scallion rice and wok-tossed greens.',
    920,
    'bowls',
    ['gluten-free'],
    'https://images.unsplash.com/photo-1553621042-f6e147245754'
  ),
  createMenuItem(
    'Chilli Coconut Prawn Ramen',
    'Coconut-lime broth, hand-pulled ramen, prawns, chilli oil, and fresh herbs.',
    1150,
    'bowls',
    ['spicy'],
    'https://images.unsplash.com/photo-1604908177522-c02c2d79c39b'
  ),
  createMenuItem(
    'Nyama Choma Fusion Bowl',
    'Charred beef strips, sukuma wiki, roasted pepper relish, and ugali bites.',
    980,
    'bowls',
    ['gluten-free'],
    'https://images.unsplash.com/photo-1552332386-f8dd00dc2f85'
  ),
  createMenuItem(
    'Smoky Chipotle Jackfruit Bowl',
    'Pulled jackfruit, charred corn, black beans, and avocado crema.',
    890,
    'bowls',
    ['vegan', 'spicy'],
    'https://images.unsplash.com/photo-1466978913421-dad2ebd01d17'
  ),
  createMenuItem(
    'Zesty Citrus Salmon Bowl',
    'Roasted Atlantic salmon, citrus glaze, pickled cucumber, seaweed slaw.',
    1120,
    'bowls',
    ['gluten-free'],
    'https://images.unsplash.com/photo-1516684732162-798a0062be99'
  ),
  createMenuItem(
    'Lemongrass Tofu Poke Bowl',
    'Citrus marinated tofu, pickled mango, coconut rice, toasted sesame crunch.',
    870,
    'bowls',
    ['vegan', 'gluten-free'],
    'https://images.unsplash.com/photo-1504674900247-0877df9cc836'
  ),
  createMenuItem(
    'Ginger Beef Udon Feast',
    'Fire-seared beef, udon noodles, chilli crisp, burnt scallion oil, crispy garlic.',
    990,
    'bowls',
    ['spicy'],
    'https://images.unsplash.com/photo-1589308078052-67659ffbfbf2'
  ),
  createMenuItem(
    'Truffle Parmesan Fries',
    'Hand-cut fries, black truffle aioli, aged parmesan, chive dust.',
    480,
    'sides',
    [],
    'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe'
  ),
  createMenuItem(
    'Gochujang Glazed Cauli Bites',
    'Crispy cauliflower tossed in sweet heat gochujang, toasted sesame seeds.',
    520,
    'sides',
    ['vegan', 'spicy'],
    'https://images.unsplash.com/photo-1476124369491-e7addf5db371'
  ),
  createMenuItem(
    'Miso Butter Corn Ribs',
    'Roasted corn ribs brushed with miso butter and cilantro.',
    450,
    'sides',
    ['vegetarian'],
    'https://images.unsplash.com/photo-1627308595229-7830a5c91f9f'
  ),
  createMenuItem(
    'Sambal Green Beans',
    'Charred green beans, sambal, garlic chips, roasted peanuts.',
    430,
    'sides',
    ['spicy', 'vegan'],
    'https://images.unsplash.com/photo-1467003909585-2f8a72700288'
  ),
  createMenuItem(
    'Crispy Mandazi Bites',
    'Spiced mandazi dusted with coconut sugar, served with pineapple jam.',
    360,
    'sides',
    ['vegetarian'],
    'https://images.unsplash.com/photo-1525755662778-989d0524087e'
  ),
  createMenuItem(
    'Crispy Bhajia Bao Duo',
    'Curry-dusted bhajia tucked into bao buns with lime aioli and kachumbari.',
    650,
    'sides',
    ['vegetarian'],
    'https://images.unsplash.com/photo-1546525848-3ce03ca516f6'
  ),
  createMenuItem(
    'Miso Sesame Kuku Wings',
    'Double-fried chicken wings, miso sesame glaze, pickled chilli, spring onion.',
    720,
    'sides',
    ['nut-free'],
    'https://images.unsplash.com/photo-1581578731548-c64695cc6952'
  ),
  createMenuItem(
    'Coconut Sukari Sweet Potato Mash',
    'Roasted sweet potato whipped with coconut milk, jaggery drizzle, toasted cashew crumble.',
    430,
    'sides',
    ['vegan'],
    'https://images.unsplash.com/photo-1512621776951-a57141f2eefd'
  ),
  createMenuItem(
    'Passion Lime Fizz',
    'Fresh passion fruit, lime, and tonic with candied ginger.',
    320,
    'drinks',
    ['vegan'],
    'https://images.unsplash.com/photo-1546171753-97c37aaab83d'
  ),
  createMenuItem(
    'Hibiscus Sunset Iced Tea',
    'Slow-steeped hibiscus, orange peel, vanilla, sparkling water.',
    280,
    'drinks',
    ['vegan'],
    'https://images.unsplash.com/photo-1514361892635-6e122620e6d2'
  ),
  createMenuItem(
    'Nitro Cold Brew Chai',
    'Kenyan cold brew infused with masala chai, nitrogen-smoothed.',
    350,
    'drinks',
    [],
    'https://images.unsplash.com/photo-1517705008128-361805f42e86'
  ),
  createMenuItem(
    'Pineapple Sage Agua Fresca',
    'Pressed pineapple, Kenyan honey, fresh sage, crushed ice.',
    290,
    'drinks',
    ['vegan'],
    'https://images.unsplash.com/photo-1527169402691-feff5539e52c'
  ),
  createMenuItem(
    'Matcha Coconut Cooler',
    'Ceremonial matcha, coconut cream, pandan syrup, crushed ice.',
    360,
    'drinks',
    ['vegan'],
    'https://images.unsplash.com/photo-1527169402763-5cd2413f3c00'
  ),
  createMenuItem(
    'Chilled Milo Bubble Tea 2-Pack',
    'Milo cold brew, chewy boba, condensed milk foam, chocolate cookie dust.',
    560,
    'drinks',
    ['vegetarian'],
    'https://images.unsplash.com/photo-1511920170033-f8396924c348'
  ),
  createMenuItem(
    'Hibiscus Citrus Party Pack',
    'Four-pack of hibiscus lime coolers with candied orange peel and vanilla syrup.',
    980,
    'drinks',
    ['vegan'],
    'https://images.unsplash.com/photo-1509042239860-f550ce710b93'
  ),
  createMenuItem(
    'Cardamom Malindi Cheesecake',
    'Creamy cheesecake with spiced biscuit crust, mango coulis.',
    620,
    'desserts',
    ['vegetarian'],
    'https://images.unsplash.com/photo-1488477181946-6428a0291777'
  ),
  createMenuItem(
    'Dark Chocolate Chili Torte',
    '70% cacao torte, chili ganache, roasted cocoa nibs.',
    650,
    'desserts',
    ['spicy', 'vegetarian'],
    'https://images.unsplash.com/photo-1447933601403-0c6688de566e'
  ),
  createMenuItem(
    'Pineapple Coconut Sorbet',
    'Velvety sorbet with toasted coconut crunch.',
    480,
    'desserts',
    ['vegan'],
    'https://images.unsplash.com/photo-1470324161839-ce2bb6fa6bc3'
  ),
  createMenuItem(
    'Mochi Trio Sampler',
    'Ube, matcha, and passionfruit mochi with sesame brittle.',
    540,
    'desserts',
    ['vegetarian', 'gluten-free'],
    'https://images.unsplash.com/photo-1542027952143-dc9c397af8d0'
  ),
  createMenuItem(
    'Salted Caramel Plantain Tart',
    'Caramelised plantain, salted caramel, almond praline.',
    560,
    'desserts',
    ['vegetarian', 'gluten-free'],
    'https://images.unsplash.com/photo-1512058564366-18510be2db19'
  ),
  createMenuItem(
    'Charred Pineapple Ice Cream Sandwich',
    'Vanilla bean ice cream, torched pineapple caramel, coconut sable biscuits.',
    520,
    'desserts',
    ['vegetarian'],
    'https://images.unsplash.com/photo-1548943487-a2e4e43b4853'
  )
]

const seed = async () => {
  console.log('Seeding KUKUKU EATS data...')
  await resetMenu(menuItems)
  await resetOrders([])
  await resetPaymentIntents([])
  await resetRefreshTokens([])

  const adminPassword = await hashPassword('AdminPass!123')
  const userPassword = await hashPassword('TasteTester!123')
  const now = new Date().toISOString()

  await resetUsers([
    {
      id: ulid(),
      email: 'admin@kukukueats.com',
      passwordHash: adminPassword,
      name: 'KUKUKU Admin',
      role: 'admin',
      createdAt: now
    },
    {
      id: ulid(),
      email: 'guest@kukukueats.com',
      passwordHash: userPassword,
      name: 'Guest Foodie',
      role: 'user',
      createdAt: now
    }
  ])

  await updateSiteContent({
    about:
      'KUKUKU EATS celebrates bold Kenyan-Asian fusion, slow-fermented broths, and 24-hour marinades. Every delivery is prepared fresh with seasonal produce from local farms.',
    contactEmail: 'hello@kukukueats.com',
    contactPhone: '+254 711 555 555',
    hours: [
      { day: 'Monday - Thursday', open: '10:00', close: '22:00' },
      { day: 'Friday', open: '10:00', close: '23:00' },
      { day: 'Saturday', open: '11:00', close: '23:00' },
      { day: 'Sunday', open: '11:00', close: '21:00' }
    ],
    locations: [
      { name: 'Kilimani Kitchen Lab', address: 'Wood Avenue, Nairobi' },
      { name: 'Westlands Pickup Bar', address: 'School Lane, Nairobi' }
    ]
  })

  console.log('Seed complete. Use admin@kukukueats.com / AdminPass!123 to log in.')
}

seed().catch((error) => {
  console.error('Seed failed', error)
  process.exit(1)
})


