import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const email = 'thanseeh756@gmail.com';
  const newPassword = 'qwer1234';
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(newPassword, salt);

  const user = await prisma.user.update({
    where: { email },
    data: {
      password_hash: hashedPassword,
      role: 'ADMIN' // Ensure admin access
    },
  });

  console.log('Password reset successfully for:', user.email);
  console.log('New Password:', newPassword);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
