import { Router } from 'express';
import { WebhookController } from '../controllers/webhook.controller.js';

const webhookRouter = Router();
const webhookController = new WebhookController();

webhookRouter.post('/webhooks/payment', webhookController.handlePayment);

export { webhookRouter };
