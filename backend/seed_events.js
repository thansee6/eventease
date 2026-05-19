import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seed started...');

  // 1. Create Admin if not exists (to be organizer)
  const admin = await prisma.user.upsert({
    where: { email: 'thanseeh756@gmail.com' },
    update: { role: 'ADMIN' },
    create: {
      name: 'Thanseeh Admin',
      email: 'thanseeh756@gmail.com',
      password_hash: '$2a$10$7Z2v.v/fR5M9vBv7.YnK1.S6.Y6.v7.v7.v7.v7.v7.v7.v7.v7', // qwer1234
      role: 'ADMIN',
      phone: '+91 9876543210',
      is_verified: true
    },
  });

  // 2. Create Categories
  const categoriesData = [
    { name: 'Music' },
    { name: 'Technology' },
    { name: 'Sports' },
    { name: 'Arts & Culture' },
    { name: 'Food & Drink' },
    { name: 'Business' }
  ];

  for (const cat of categoriesData) {
    await prisma.eventCategory.upsert({
      where: { name: cat.name },
      update: {},
      create: cat
    });
  }

  const categories = await prisma.eventCategory.findMany();
  const catMap = categories.reduce((acc, c) => ({ ...acc, [c.name]: c.id }), {});

  // 2.5 Clear existing data in correct order
  try { await prisma.payment.deleteMany(); } catch (e) {}
  try { await prisma.bookingTicket.deleteMany(); } catch (e) {}
  try { await prisma.booking.deleteMany(); } catch (e) {}
  try { await prisma.event.deleteMany(); } catch (e) {}

  // 3. Create Events
  const events = [
    {
      title: 'Neon Nights Music Festival',
      description: 'Experience a night of electronic bliss with top DJs from around the world. Stunning visuals and immersive sound.',
      venue_name: 'Grand Arena',
      address: 'Skyline Plaza, Sector 12, Bengaluru',
      start_datetime: new Date('2026-07-15T18:00:00Z'),
      end_datetime: new Date('2026-07-15T23:59:00Z'),
      ticket_price: 1499.00,
      total_seats: 500,
      available_seats: 500,
      banner_url: '/images/music.png',
      category_id: catMap['Music'],
      organizer_id: admin.id,
      status: 'PUBLISHED'
    },
    {
      title: 'Global Tech Summit 2026',
      description: 'The premier event for innovators and developers. Keynotes from industry leaders on AI, Blockchain, and Future Tech.',
      venue_name: 'Innovation Hub',
      address: 'Cyber City Phase II, Gurgaon',
      start_datetime: new Date('2026-08-20T09:00:00Z'),
      end_datetime: new Date('2026-08-22T17:00:00Z'),
      ticket_price: 2999.00,
      total_seats: 1000,
      available_seats: 1000,
      banner_url: '/images/tech.png',
      category_id: catMap['Technology'],
      organizer_id: admin.id,
      status: 'PUBLISHED'
    },
    {
      title: 'Culinary Masterclass: Italian Cuisine',
      description: 'Join Chef Marco for a hands-on journey through authentic Italian cooking. Learn secrets of handmade pasta and desserts.',
      venue_name: 'The Gourmet Kitchen',
      address: 'Olive Street, South Mumbai',
      start_datetime: new Date('2026-06-10T11:00:00Z'),
      end_datetime: new Date('2026-06-10T15:00:00Z'),
      ticket_price: 1999.00,
      total_seats: 50,
      available_seats: 50,
      banner_url: '/images/food.png',
      category_id: catMap['Food & Drink'],
      organizer_id: admin.id,
      status: 'PUBLISHED'
    },
    {
      title: 'Street Art & Graffiti Workshop',
      description: 'Unleash your creativity. Learn graffiti techniques from renowned street artists in this urban workshop.',
      venue_name: 'The Art Yard',
      address: 'Old Town Square, Kochi',
      start_datetime: new Date('2026-09-05T10:00:00Z'),
      end_datetime: new Date('2026-09-05T18:00:00Z'),
      ticket_price: 799.00,
      total_seats: 100,
      available_seats: 100,
      banner_url: '/images/art.png',
      category_id: catMap['Arts & Culture'],
      organizer_id: admin.id,
      status: 'PUBLISHED'
    },
    {
      title: 'Championship Football Finals',
      description: 'The ultimate showdown. Witness the top two teams battle for glory in this high-octane football finale.',
      venue_name: 'City Stadium',
      address: 'Stadium Road, Chennai',
      start_datetime: new Date('2026-10-12T16:00:00Z'),
      end_datetime: new Date('2026-10-12T20:00:00Z'),
      ticket_price: 499.00,
      total_seats: 5000,
      available_seats: 5000,
      banner_url: '/images/sports.png',
      category_id: catMap['Sports'],
      organizer_id: admin.id,
      status: 'PUBLISHED'
    }
  ];

  for (const event of events) {
    await prisma.event.create({ data: event });
  }

  console.log('Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
