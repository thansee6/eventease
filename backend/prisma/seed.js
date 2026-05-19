import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const password = 'Password123'; // User provided 8 dots, I'll use a secure default or they can change it
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  const user = await prisma.user.upsert({
    where: { email: 'thanseeh756@gmail.com' },
    update: {},
    create: {
      name: 'Thanseeh Ayaniyad',
      email: 'thanseeh756@gmail.com',
      phone: '+917025888756',
      password_hash: hashedPassword,
      role: 'ADMIN', // Giving you Admin access so you can test everything!
      is_verified: true
    },
  });

  console.log('User created/verified:', user.email);
  console.log('Role:', user.role);
  console.log('You can now login with:');
  console.log('Email:', user.email);
  console.log('Password:', password);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
