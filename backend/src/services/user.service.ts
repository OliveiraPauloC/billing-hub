import { prisma } from '../config/database.js';

export class UserService {
  async getDashboardData(email: string) {
    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        subscriptions: {
          include: {
            plan: true
          },
          orderBy: { createdAt: 'desc' }
        },
        invoices: {
          orderBy: { createdAt: 'desc' }
        }
      }
    });

    if (!user) {
      throw new Error('USER_NOT_FOUND');
    }

    return user;
  }
}
