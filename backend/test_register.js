import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function testRegister() {
  try {
    const email = 'testuser' + Date.now() + '@example.com';
    const password = 'Password123';
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    console.log('Attempting to create user...');
    const user = await prisma.user.create({
      data: {
        name: 'Test User',
        email: email,
        password_hash: hashedPassword,
        role: 'USER'
      },
    });

    console.log('User created successfully:', user.id);
  } catch (error) {
    console.error('CRITICAL ERROR DURING CREATE:', error);
  } finally {
    await prisma.$disconnect();
  }
}

testRegister();
