import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🧹 Cleaning database and seeding ONLY user accounts (no mock telemetry)...');

  // Clean existing tables
  await prisma.antiCheatEvent.deleteMany();
  await prisma.petrolReimbursement.deleteMany();
  await prisma.visitPhoto.deleteMany();
  await prisma.garageVisit.deleteMany();
  await prisma.leadFollowup.deleteMany();
  await prisma.leadNote.deleteMany();
  await prisma.lead.deleteMany();
  await prisma.locationPoint.deleteMany();
  await prisma.workSession.deleteMany();
  await prisma.garage.deleteMany();
  await prisma.user.deleteMany();

  // 1. Create Admin User
  await prisma.user.create({
    data: {
      id: 'admin-1',
      name: 'System Admin',
      email: 'admin@sales.com',
      phone: '9900112233',
      password: 'admin123',
      role: 'ADMIN',
      targetVisits: 0,
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80',
    },
  });

  // 2. Create Salesperson Users (0 sessions, 0 location points, 0 visits, 0 leads)
  await prisma.user.create({
    data: {
      id: 'sp-1',
      name: 'Ravi Kumar',
      email: 'sales@sales.com',
      phone: '9876543210',
      password: 'sales123',
      role: 'SALESPERSON',
      targetVisits: 5,
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80',
    },
  });

  await prisma.user.create({
    data: {
      id: 'sp-2',
      name: 'Kiran Sharma',
      email: 'kiran.sharma@sales.com',
      phone: '9876543211',
      password: 'kiran123',
      role: 'SALESPERSON',
      targetVisits: 5,
      avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=250&q=80',
    },
  });

  await prisma.user.create({
    data: {
      id: 'sp-3',
      name: 'Ajay Verma',
      email: 'ajay.verma@sales.com',
      phone: '9876543212',
      password: 'ajay123',
      role: 'SALESPERSON',
      targetVisits: 5,
      avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=250&q=80',
    },
  });

  await prisma.user.create({
    data: {
      id: 'sp-4',
      name: 'Suresh Patel',
      email: 'suresh.patel@sales.com',
      phone: '9876543213',
      password: 'suresh123',
      role: 'SALESPERSON',
      targetVisits: 5,
      avatarUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=250&q=80',
    },
  });

  console.log('✅ Database cleaned! Ready for 100% REAL LIVE mobile app check-ins.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
