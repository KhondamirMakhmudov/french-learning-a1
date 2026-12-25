// Bitta PrismaClient (dev rejimida qayta yuklashda ulanishlar ko'payib ketmasligi uchun)
import { PrismaClient } from '@/generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

const g = globalThis;
export const prisma =
  g.__prisma || new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
if (process.env.NODE_ENV !== 'production') g.__prisma = prisma;
