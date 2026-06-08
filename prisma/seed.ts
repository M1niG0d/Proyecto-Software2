import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const hashedPassword = await bcrypt.hash('admin123', 10);

  // Admin
  const admin = await prisma.user.upsert({
    where: { email: 'admin@glowstyle.com' },
    update: {},
    create: {
      email: 'admin@glowstyle.com',
      name: 'Admin User',
      password: hashedPassword,
      role: 'ADMIN'
    }
  });

  // Services
  const services = [
    { name: 'Corte de Cabello', description: 'Corte moderno y estilizado', price: 25.0, duration: 30 },
    { name: 'Tinte Completo', description: 'Color vibrante de larga duración', price: 60.0, duration: 120 },
    { name: 'Manicure & Pedicure', description: 'Cuidado profesional de uñas', price: 35.0, duration: 90 },
    { name: 'Tratamiento Capilar', description: 'Hidratación profunda', price: 45.0, duration: 60 }
  ];

  for (const s of services) {
    await prisma.service.create({ data: s });
  }

  // Employee User
  const empUser = await prisma.user.create({
    data: {
      email: 'maria@glowstyle.com',
      name: 'María González',
      password: hashedPassword,
      role: 'EMPLOYEE'
    }
  });

  await prisma.employee.create({
    data: {
      userId: empUser.id,
      specialty: 'Estilista Senior',
      bio: 'Especialista en color y corte',
      schedules: {
        create: [
          { dayOfWeek: 1, startTime: '09:00', endTime: '18:00' },
          { dayOfWeek: 2, startTime: '09:00', endTime: '18:00' },
          { dayOfWeek: 3, startTime: '09:00', endTime: '18:00' },
          { dayOfWeek: 4, startTime: '09:00', endTime: '18:00' },
          { dayOfWeek: 5, startTime: '09:00', endTime: '18:00' }
        ]
      }
    }
  });

  console.log('Seeding finished.');
}

main()
  .catch((e) => console.error(e))
  .finally(async () => await prisma.$disconnect());
