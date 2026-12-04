import "dotenv/config";
import { prisma } from "../src/libs/prisma";

async function main() {
  const email = process.argv[2];

  if (!email) {
    console.error("Uso: npx tsx scripts/promote-moderators.ts <email>");
    process.exit(1);
  }

  const user = await prisma.user.findUnique({
    where: { email: email.toLowerCase() },
    select: { id: true, nome: true, email: true, tipo: true },
  });

  if (!user) {
    console.error(`Usuário com email "${email}" não encontrado.`);
    process.exit(1);
  }

  if (user.tipo === "MODERATOR") {
    console.log(`O usuário ${user.nome} (${user.email}) já é moderador.`);
    process.exit(0);
  }

  const updated = await prisma.user.update({
    where: { id: user.id },
    data: {
      tipo: "MODERATOR",
      twoFactorSetupRequired: true,
    },
    select: { id: true, nome: true, email: true, tipo: true, twoFactorSetupRequired: true },
  });

  console.log(`✅ Usuário promovido a moderador com sucesso:`);
  console.log(`   Nome: ${updated.nome}`);
  console.log(`   Email: ${updated.email}`);
  console.log(`   Tipo: ${updated.tipo}`);
  console.log(`   2FA obrigatório no próximo login: ${updated.twoFactorSetupRequired}`);
}

main().catch((error) => {
  console.error("Erro ao promover moderador:", error);
  process.exit(1);
});
