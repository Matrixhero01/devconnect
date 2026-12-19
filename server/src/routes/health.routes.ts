import { Router } from 'express';
import type { HealthStatusDTO } from '@devconnect/shared';
import { env } from '../config/env.js';
import { prisma } from '../lib/prisma.js';
import { sendSuccess } from '../utils/apiResponse.js';

const router = Router();

router.get('/', async (_req, res) => {
  let database: HealthStatusDTO['database'] = 'not_configured';

  if (env.databaseUrl) {
    try {
      await prisma.$queryRaw`SELECT 1`;
      database = 'connected';
    } catch {
      database = 'not_configured';
    }
  }

  const health: HealthStatusDTO = {
    status: 'ok',
    service: 'devconnect-api',
    environment: env.nodeEnv,
    timestamp: new Date().toISOString(),
    database,
  };

  sendSuccess(res, health, 'DevConnect API is healthy');
});

export default router;
