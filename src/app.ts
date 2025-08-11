import express from 'express';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import promBundle from 'express-prom-bundle';
import dotenv from 'dotenv';

import authRoutes from './routes/auth.routes';
import playbookRoutes from './routes/playbooks.routes';
import { errorHandler } from './middleware/error.middleware';

dotenv.config();

const app = express();

app.use(cors({ origin: 'http://localhost:3005', credentials: true }));
app.use(express.json());
app.use(rateLimit({ windowMs: 60 * 1000, max: 60 }));
app.use(promBundle({ includeMethod: true, includePath: true, includeStatusCode: true }));

app.use('/auth', authRoutes);
app.use('/playbooks', playbookRoutes);

app.post('/simulateTrigger', require('./controllers/playbooks.controller').simulateTrigger);

app.use(errorHandler);

export default app;
