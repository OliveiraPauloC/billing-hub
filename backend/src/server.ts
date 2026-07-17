import express from 'express';
import { healthRouter } from './routes/health.routes.js';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(express.json());

app.use('/api', healthRouter);

app.listen(PORT, () => {
  console.log(`[Server]: Rodando na porta ${PORT}`);
});