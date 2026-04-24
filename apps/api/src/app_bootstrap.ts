// apps/api/src/app_bootstrap.ts
import dotenv from 'dotenv';
dotenv.config(); // Must be called before any env var is read

import express, { Request, Response } from 'express';
import routes from './routes';

const app = express();
app.use(express.json());

app.use('/api', routes);

app.get('/health', (req: Request, res: Response) => res.json({ status: 'ok' }));

const PORT = Number(process.env.PORT) || 3001;

app.listen(PORT, () => {
  console.log(`API server running on http://localhost:${PORT}`);
});
