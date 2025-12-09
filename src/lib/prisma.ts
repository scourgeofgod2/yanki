import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

// Database connection optimizasyonları
const createPrismaClient = () => {
  return new PrismaClient({
    datasources: {
      db: {
        url: process.env.DATABASE_URL +
             '?connect_timeout=300' +           // Connection timeout 300 saniye
             '&pool_timeout=300' +              // Pool timeout 300 saniye
             '&connection_limit=10' +           // Maksimum 10 connection
             '&pool_size=10' +                  // Connection pool size
             '&statement_timeout=30s' +         // SQL statement timeout
             '&lock_timeout=60s' +              // Lock timeout
             '&idle_in_transaction_session_timeout=300s' // Idle timeout
      }
    },
    log: process.env.NODE_ENV === 'development'
      ? ['query', 'error', 'warn']
      : ['error'],
  })
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient()

// Development ortamında global instance'ı sakla
if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma
}

// Graceful shutdown için cleanup handler
if (typeof window === 'undefined') {
  process.on('beforeExit', async () => {
    console.log('🔄 Prisma connection kapatılıyor...')
    await prisma.$disconnect()
  })
}