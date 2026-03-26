// scripts/create-admin.ts
/**
 * Script para criar o primeiro usuário admin
 *
 * Execute na raiz do projeto: npx tsx scripts/create-admin.ts
 *
 * Você precisará instalar tsx: npm install -D tsx
 */

import path from 'path'
import { fileURLToPath } from 'url'
import dotenv from 'dotenv'

// Carrega .env da raiz do projeto (pasta acima de scripts/)
const scriptDir = path.dirname(fileURLToPath(import.meta.url))
dotenv.config({ path: path.resolve(scriptDir, '..', '.env') })
dotenv.config({ path: path.resolve(process.cwd(), '.env') })

import { Pool } from 'pg'
import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '@prisma/client'
import { createClient } from '@supabase/supabase-js'
import * as readline from 'readline'

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
})

const question = (query: string): Promise<string> => {
  return new Promise((resolve) => rl.question(query, resolve))
}

async function createAdmin() {
  console.log('🔐 Criar Primeiro Usuário Admin\n')

  // Validar variáveis de ambiente
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    console.error('❌ Variáveis de ambiente do Supabase não configuradas!')
    console.error('Configure NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY no arquivo .env')
    console.error('O .env deve ficar na raiz do projeto (pasta onde está o package.json).')
    process.exit(1)
  }

  if (!process.env.DATABASE_URL) {
    console.error('❌ DATABASE_URL não configurada!')
    console.error('Adicione DATABASE_URL no arquivo .env na raiz do projeto.')
    process.exit(1)
  }

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  )

  // Prisma neste projeto usa adapter pg (igual a lib/prisma.ts)
  const pool = new Pool({ connectionString: process.env.DATABASE_URL })
  const adapter = new PrismaPg(pool)
  const prisma = new PrismaClient({ adapter })

  try {
    // Coletar dados
    const email = await question('Email: ')
    const password = await question('Senha (mínimo 6 caracteres): ')
    const name = await question('Nome completo: ')

    console.log('\n🔄 Criando usuário...')

    // Criar no Supabase Auth (como admin para auto-confirmar)
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          name,
        },
      },
    })

    if (authError || !authData.user) {
      console.error('❌ Erro ao criar usuário no Supabase:', authError?.message)
      process.exit(1)
    }

    console.log('✅ Usuário criado no Supabase Auth')

    // Criar perfil no Prisma
    const user = await prisma.user.create({
      data: {
        id: authData.user.id,
        email,
        name,
        isAdmin: true,
        isActive: true,
      },
    })

    console.log('✅ Perfil criado no banco de dados')
    console.log('\n🎉 Admin criado com sucesso!')
    console.log(`\nID: ${user.id}`)
    console.log(`Email: ${user.email}`)
    console.log(`Nome: ${user.name}`)
    console.log(`Admin: ${user.isAdmin}`)
    console.log('\n⚠️  IMPORTANTE: Confirme o email no Supabase Dashboard')
    console.log('Authentication > Users > Confirmar email manualmente')
  } catch (error) {
    console.error('❌ Erro:', error)
  } finally {
    await prisma.$disconnect()
    rl.close()
  }
}

createAdmin()
