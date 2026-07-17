import { Request, Response } from 'express';
import { HealthService } from '../services/health.service.js';

export class HealthController {
  private healthService: HealthService;

  constructor() {
    this.healthService = new HealthService();
  }

  check = async (_req: Request, res: Response): Promise<void> => {
    const isDbAlive = await this.healthService.checkDatabaseConnection();

    if (!isDbAlive) {
      res.status(500).json({ status: 'UP', database: 'DOWN' });
      return;
    }

    res.status(200).json({ status: 'UP', database: 'UP' });
  };
}
