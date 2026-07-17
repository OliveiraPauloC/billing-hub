import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  await prisma.plan.upsert({
    where: { id: 'plan_monthly_default' },
    update: {},
    create: {
      id: 'plan_monthly_default',
      name: 'Plano Pro Mensal',
      description: 'Acesso total aos recursos com faturamento mensal',
      priceInCents: 4990,
      interval: 'MONTHLY',
      isActive: true,
    },
  });

  await prisma.plan.upsert({
    where: { id: 'plan_yearly_default' },
    update: {},
    create: {
      id: 'plan_yearly_default',
      name: 'Plano Pro Anual',
      description: 'Acesso total aos recursos com faturamento anual e desconto',
      priceInCents: 49900,
      interval: 'YEARLY',
      isActive: true,
    },
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
