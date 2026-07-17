import { Router } from 'express';
import { UserController } from '../controllers/user.controller.js';

const userRouter = Router();
const userController = new UserController();

userRouter.get('/users/:email/dashboard', userController.getDashboard);

export { userRouter };
