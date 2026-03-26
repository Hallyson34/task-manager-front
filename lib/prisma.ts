import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client'; // ← CORRETO: { PrismaClient } não default!

// Cria o pool usando DATABASE_URL (pooled connection)
const pool = new Pool({ 
  connectionString: process.env.DATABASE_URL,
});

const adapter = new PrismaPg(pool);

// Cria o PrismaClient com o adapter
const prismaClientSingleton = () => {
  return new PrismaClient({ adapter });
};

declare global {
  var prismaGlobal: undefined | ReturnType<typeof prismaClientSingleton>;
}

const prisma = globalThis.prismaGlobal ?? prismaClientSingleton();

export { prisma };

if (process.env.NODE_ENV !== 'production') {
  globalThis.prismaGlobal = prisma;
}