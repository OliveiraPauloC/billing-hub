import { prisma } from '../config/database.js';
import { Invoice } from '@prisma/client';

interface ProcessPaymentWebhookInput {
  invoiceId: string;
  status: 'PAID' | 'FAILED';
  paymentMethod: string;
}

export class WebhookService {
  async processPayment(input: ProcessPaymentWebhookInput): Promise<Invoice> {
    const invoice = await prisma.invoice.findUnique({
      where: { id: input.invoiceId },
    });

    if (!invoice) {
      throw new Error('INVOICE_NOT_FOUND');
    }

    return await prisma.invoice.update({
      where: { id: input.invoiceId },
      data: {
        status: input.status === 'PAID' ? 'PAID' : 'FAILED',
        paymentMethod: input.paymentMethod,
        paidAt: input.status === 'PAID' ? new Date() : null,
      },
    });
  }
}
