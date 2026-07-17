import { Router } from 'express';
import { HealthController } from '../controllers/health.controller.js';

const healthRouter = Router();
const healthController = new HealthController();

healthRouter.get('/health', healthController.check);

export { healthRouter };
