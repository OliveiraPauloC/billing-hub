import { Request, Response } from 'express';
import { WebhookService } from '../services/webhook.service.js';

export class WebhookController {
  private webhookService: WebhookService;

  constructor() {
    this.webhookService = new WebhookService();
  }

  handlePayment = async (req: Request, res: Response): Promise<void> => {
    try {
      const { invoiceId, status, paymentMethod } = req.body;

      if (!invoiceId || !status || !paymentMethod) {
        res.status(400).json({ error: 'Campos invoiceId, status e paymentMethod são obrigatórios.' });
        return;
      }

      const updatedInvoice = await this.webhookService.processPayment({
        invoiceId,
        status,
        paymentMethod,
      });

      res.status(200).json({ message: 'Webhook processado com sucesso', invoice: updatedInvoice });
    } catch (error) {
      if (error instanceof Error && error.message === 'INVOICE_NOT_FOUND') {
        res.status(404).json({ error: 'Fatura não encontrada.' });
        return;
      }

      res.status(500).json({ error: 'Erro interno ao processar o webhook.' });
    }
  };
}
