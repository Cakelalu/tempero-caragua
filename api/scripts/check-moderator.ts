import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
    const emails = process.argv.slice(2)

    if (emails.length === 0) {
        console.log('Uso: npx tsx scripts/check-moderator.ts email1@ex.com email2@ex.com')
        process.exit(1)
    }

    for (const email of emails) {
        const user = await prisma.user.findUnique({
            where: { email },
            select: { id: true, nome: true, email: true, tipo: true },
        })

        if (user) {
            console.log(`${user.email} → tipo: ${user.tipo}`)
        } else {
            console.log(`${email} → não encontrado`)
        }
    }

    await prisma.$disconnect()
}

main().catch((e) => {
    console.error(e)
    process.exit(1)
})