import { Request, Response } from 'express';
import { UserService } from '../services/user.service.js';

export class UserController {
  private userService: UserService;

  constructor() {
    this.userService = new UserService();
  }

  getDashboard = async (req: Request, res: Response): Promise<void> => {
    try {
      const { email } = req.params;

      if (!email || typeof email !== 'string') {
        res.status(400).json({ error: 'O parâmetro email inválido ou obrigatório.' });
        return;
      }

      const dashboardData = await this.userService.getDashboardData(email);
      res.status(200).json(dashboardData);
    } catch (error) {
      if (error instanceof Error && error.message === 'USER_NOT_FOUND') {
        res.status(404).json({ error: 'Usuário não encontrado.' });
        return;
      }

      res.status(500).json({ error: 'Erro interno ao buscar dados do painel.' });
    }
  };
}
