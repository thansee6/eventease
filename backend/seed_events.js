import { PrismaClient } from '@prisma/client';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const prisma = new PrismaClient();

async function main() {
  console.log('Seed started...');

  const dumpPath = path.join(__dirname, 'local_db_dump.json');
  if (fs.existsSync(dumpPath)) {
    console.log('Found local_db_dump.json, importing local data...');
    const data = JSON.parse(fs.readFileSync(dumpPath, 'utf8'));

    // Clear existing data in correct order
    try { await prisma.notification.deleteMany(); } catch (e) {}
    try { await prisma.emailLog.deleteMany(); } catch (e) {}
    try { await prisma.whatsappLog.deleteMany(); } catch (e) {}
    try { await prisma.setting.deleteMany(); } catch (e) {}
    try { await prisma.refund.deleteMany(); } catch (e) {}
    try { await prisma.payment.deleteMany(); } catch (e) {}
    try { await prisma.bookingTicket.deleteMany(); } catch (e) {}
    try { await prisma.booking.deleteMany(); } catch (e) {}
    try { await prisma.event.deleteMany(); } catch (e) {}
    try { await prisma.eventCategory.deleteMany(); } catch (e) {}
    try { await prisma.user.deleteMany(); } catch (e) {}

    // 1. Seed users
    if (data.users && data.users.length > 0) {
      console.log(`Seeding ${data.users.length} users...`);
      for (const u of data.users) {
        await prisma.user.create({
          data: {
            id: u.id,
            name: u.name,
            email: u.email,
            phone: u.phone,
            password_hash: u.password_hash,
            role: u.role,
            is_verified: u.is_verified,
            created_at: new Date(u.created_at),
            updated_at: new Date(u.updated_at)
          }
        });
      }
      try {
        await prisma.$executeRawUnsafe(`SELECT setval(pg_get_serial_sequence('users', 'id'), COALESCE(MAX(id), 1)) FROM users;`);
      } catch (err) {
        console.warn('Could not reset sequence for users:', err.message);
      }
    }

    // 2. Seed categories
    if (data.categories && data.categories.length > 0) {
      console.log(`Seeding ${data.categories.length} categories...`);
      for (const cat of data.categories) {
        await prisma.eventCategory.create({
          data: {
            id: cat.id,
            name: cat.name
          }
        });
      }
      try {
        await prisma.$executeRawUnsafe(`SELECT setval(pg_get_serial_sequence('event_categories', 'id'), COALESCE(MAX(id), 1)) FROM event_categories;`);
      } catch (err) {
        console.warn('Could not reset sequence for event_categories:', err.message);
      }
    }

    // 3. Seed events
    if (data.events && data.events.length > 0) {
      console.log(`Seeding ${data.events.length} events...`);
      for (const e of data.events) {
        await prisma.event.create({
          data: {
            id: e.id,
            organizer_id: e.organizer_id,
            category_id: e.category_id,
            title: e.title,
            description: e.description,
            venue_name: e.venue_name,
            address: e.address,
            latitude: e.latitude,
            longitude: e.longitude,
            start_datetime: new Date(e.start_datetime),
            end_datetime: new Date(e.end_datetime),
            ticket_price: e.ticket_price,
            total_seats: e.total_seats,
            available_seats: e.available_seats,
            banner_url: e.banner_url,
            status: e.status,
            created_at: new Date(e.created_at),
            updated_at: new Date(e.updated_at)
          }
        });
      }
      try {
        await prisma.$executeRawUnsafe(`SELECT setval(pg_get_serial_sequence('events', 'id'), COALESCE(MAX(id), 1)) FROM events;`);
      } catch (err) {
        console.warn('Could not reset sequence for events:', err.message);
      }
    }

    // 4. Seed other data if exists
    if (data.bookings && data.bookings.length > 0) {
      console.log(`Seeding ${data.bookings.length} bookings...`);
      for (const b of data.bookings) {
        await prisma.booking.create({
          data: {
            id: b.id,
            booking_code: b.booking_code,
            user_id: b.user_id,
            event_id: b.event_id,
            quantity: b.quantity,
            total_amount: b.total_amount,
            booking_status: b.booking_status,
            payment_status: b.payment_status,
            created_at: new Date(b.created_at),
            updated_at: new Date(b.updated_at)
          }
        });
      }
      try {
        await prisma.$executeRawUnsafe(`SELECT setval(pg_get_serial_sequence('bookings', 'id'), COALESCE(MAX(id), 1)) FROM bookings;`);
      } catch (err) {
        console.warn('Could not reset sequence for bookings:', err.message);
      }
    }

    if (data.bookingTickets && data.bookingTickets.length > 0) {
      console.log(`Seeding ${data.bookingTickets.length} booking tickets...`);
      for (const t of data.bookingTickets) {
        await prisma.bookingTicket.create({
          data: {
            id: t.id,
            booking_id: t.booking_id,
            ticket_code: t.ticket_code,
            qr_code: t.qr_code,
            is_checked_in: t.is_checked_in,
            checked_in_at: t.checked_in_at ? new Date(t.checked_in_at) : null,
            created_at: new Date(t.created_at)
          }
        });
      }
      try {
        await prisma.$executeRawUnsafe(`SELECT setval(pg_get_serial_sequence('booking_tickets', 'id'), COALESCE(MAX(id), 1)) FROM booking_tickets;`);
      } catch (err) {
        console.warn('Could not reset sequence for booking_tickets:', err.message);
      }
    }

    if (data.payments && data.payments.length > 0) {
      console.log(`Seeding ${data.payments.length} payments...`);
      for (const p of data.payments) {
        await prisma.payment.create({
          data: {
            id: p.id,
            booking_id: p.booking_id,
            gateway: p.gateway,
            gateway_order_id: p.gateway_order_id,
            gateway_payment_id: p.gateway_payment_id,
            gateway_signature: p.gateway_signature,
            amount: p.amount,
            currency: p.currency,
            status: p.status,
            paid_at: p.paid_at ? new Date(p.paid_at) : null,
            created_at: new Date(p.created_at)
          }
        });
      }
      try {
        await prisma.$executeRawUnsafe(`SELECT setval(pg_get_serial_sequence('payments', 'id'), COALESCE(MAX(id), 1)) FROM payments;`);
      } catch (err) {
        console.warn('Could not reset sequence for payments:', err.message);
      }
    }

    if (data.refunds && data.refunds.length > 0) {
      console.log(`Seeding ${data.refunds.length} refunds...`);
      for (const r of data.refunds) {
        await prisma.refund.create({
          data: {
            id: r.id,
            payment_id: r.payment_id,
            amount: r.amount,
            reason: r.reason,
            status: r.status,
            gateway_refund_id: r.gateway_refund_id,
            created_at: new Date(r.created_at),
            updated_at: new Date(r.updated_at)
          }
        });
      }
      try {
        await prisma.$executeRawUnsafe(`SELECT setval(pg_get_serial_sequence('refunds', 'id'), COALESCE(MAX(id), 1)) FROM refunds;`);
      } catch (err) {
        console.warn('Could not reset sequence for refunds:', err.message);
      }
    }

    if (data.settings && data.settings.length > 0) {
      console.log(`Seeding ${data.settings.length} settings...`);
      for (const s of data.settings) {
        await prisma.setting.create({
          data: {
            id: s.id,
            key: s.key,
            value: s.value
          }
        });
      }
      try {
        await prisma.$executeRawUnsafe(`SELECT setval(pg_get_serial_sequence('settings', 'id'), COALESCE(MAX(id), 1)) FROM settings;`);
      } catch (err) {
        console.warn('Could not reset sequence for settings:', err.message);
      }
    }

    console.log('Seeded database with local dump successfully!');
  } else {
    // FALLBACK
    console.log('No local_db_dump.json found, running default fallback seed...');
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
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
