import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
    const emails = process.argv.slice(2)

    if (emails.length === 0) {
        console.log('Uso: npx tsx scripts/promote-moderators.ts email1@ex.com email2@ex.com')
        process.exit(1)
    }

    for (const email of emails) {
        try {
            const user = await prisma.user.update({
                where: { email },
                data: { tipo: 'MODERATOR' },
                select: { id: true, nome: true, email: true, tipo: true },
            })

            console.log(`✅ Promovido: ${user.email} (tipo: ${user.tipo})`)
        } catch (error: any) {
            if (error.code === 'P2025') {
                console.log(`❌ Não encontrado: ${email}`)
            } else {
                console.log(`❌ Erro em ${email}: ${error.message}`)
            }
        }
    }
}

main()
    .catch((e) => {
        console.error('Erro inesperado:', e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })