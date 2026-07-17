import { Request, Response } from 'express';
import { SubscriptionService } from '../services/subscription.service.js';

export class SubscriptionController {
  private subscriptionService: SubscriptionService;

  constructor() {
    this.subscriptionService = new SubscriptionService();
  }

  create = async (req: Request, res: Response): Promise<void> => {
    try {
      const { name, email, planId } = req.body;

      if (!name || !email || !planId) {
        res.status(400).json({ error: 'Os campos name, email e planId são obrigatórios.' });
        return;
      }

      const result = await this.subscriptionService.createCheckout({ name, email, planId });

      res.status(201).json(result);
    } catch (error) {
      if (error instanceof Error) {
        if (error.message === 'PLAN_NOT_FOUND') {
          res.status(404).json({ error: 'O plano informado não existe ou está inativo.' });
          return;
        }

        if (error.message === 'USER_ALREADY_HAS_ACTIVE_SUBSCRIPTION') {
          res.status(409).json({ error: 'Este e-mail já possui uma assinatura ativa ou em atraso.' });
          return;
        }
      }

      res.status(500).json({ error: 'Erro interno ao processar a assinatura.' });
    }
  };
}
