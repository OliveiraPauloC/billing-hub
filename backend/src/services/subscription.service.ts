import { prisma } from '../config/database.js';
import { Subscription, Invoice } from '@prisma/client';

interface CreateSubscriptionInput {
  name: string;
  email: string;
  planId: string;
}

interface CreateSubscriptionResult {
  subscription: Subscription;
  invoice: Invoice;
}

export class SubscriptionService {
  async createCheckout(input: CreateSubscriptionInput): Promise<CreateSubscriptionResult> {
    const plan = await prisma.plan.findUnique({
      where: { id: input.planId, isActive: true },
    });

    if (!plan) {
      throw new Error('PLAN_NOT_FOUND');
    }

    const existingSubscription = await prisma.subscription.findFirst({
      where: {
        user: { email: input.email },
        status: { in: ['ACTIVE', 'PAST_DUE'] },
      },
    });

    if (existingSubscription) {
      throw new Error('USER_ALREADY_HAS_ACTIVE_SUBSCRIPTION');
    }

    const startDate = new Date();
    const endDate = new Date();

    if (plan.interval === 'MONTHLY') {
      endDate.setMonth(endDate.getMonth() + 1);
    } else {
      endDate.setFullYear(endDate.getFullYear() + 1);
    }

    return await prisma.$transaction(async (tx) => {
      const user = await tx.user.upsert({
        where: { email: input.email },
        update: { name: input.name },
        create: { email: input.email, name: input.name },
      });

      const subscription = await tx.subscription.create({
        data: {
          userId: user.id,
          planId: plan.id,
          status: 'ACTIVE',
          currentPeriodStart: startDate,
          currentPeriodEnd: endDate,
        },
        include: {
          user: true,
        },
      });

      const invoice = await tx.invoice.create({
        data: {
          userId: user.id,
          subscriptionId: subscription.id,
          amountInCents: plan.priceInCents,
          status: 'PENDING',
          dueDate: startDate,
        },
      });

      return { subscription, invoice };
    });
  }
}
