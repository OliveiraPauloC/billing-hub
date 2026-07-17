import { Router } from 'express';
import { SubscriptionController } from '../controllers/subscription.controller.js';

const subscriptionRouter = Router();
const subscriptionController = new SubscriptionController();

subscriptionRouter.post('/subscriptions/checkout', subscriptionController.create);

export { subscriptionRouter };
