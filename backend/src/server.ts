import express from 'express';
import cors from 'cors';
import { healthRouter } from './routes/health.routes.js';
import { subscriptionRouter } from './routes/subscription.routes.js';
import { webhookRouter } from './routes/webhook.routes.js';
import { userRouter } from './routes/user.routes.js';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.use('/api', healthRouter);
app.use('/api', subscriptionRouter);
app.use('/api', webhookRouter);
app.use('/api', userRouter);

app.listen(PORT, () => {
  console.log(`[Server]: Rodando na porta ${PORT}`);
});
