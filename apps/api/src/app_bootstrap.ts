// apps/api/src/app_bootstrap.ts
import express, { Request, Response } from 'express';
import dashboardRoutes from './routes'; // Assuming index-based routing for now
import sourceRoutes from './routes'; 

const app = express();
app.use(express.json());

// API Routes
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/sources', sourceRoutes);
// ... the rest would be added here

app.get('/health', (req: Request, res: Response) => res.json({ status: 'ok' }));

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`API Skeleton server is running on port ${PORT}`);
});
