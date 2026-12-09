import compression from 'compression';
import cors from 'cors';
import express, { type Express, type NextFunction, type Request, type Response } from 'express';
import { createMailClubRouter } from './routes/mailClubRouter.ts';
import {
  apiCspMiddleware,
  buildStrictCorsOptions,
  logSecurityEvent,
  securityHeadersMiddleware,
} from './middleware/securityAndRateLimit.ts';

export function createBackendApp(): Express {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  app.use(compression());
  app.use(securityHeadersMiddleware);
  app.use('/api', apiCspMiddleware, cors(buildStrictCorsOptions()));
  app.use(createMailClubRouter());

  app.use((err: unknown, req: Request, res: Response, _next: NextFunction) => {
    const message = err instanceof Error ? err.message : '';
    if (message.includes('CORS')) {
      logSecurityEvent('cors_origin_rejected', {
        path: req.path,
        origin: typeof req.headers.origin === 'string' ? req.headers.origin.slice(0, 120) : 'unknown',
      });
      res.status(403).json({ error: 'Origin rejected by CORS policy.' });
      return;
    }

    const status =
      typeof err === 'object' && err !== null && 'status' in err
        ? Number((err as { status?: number }).status) || 400
        : 500;
    res.status(status >= 400 && status < 500 ? status : 500).json({
      error: status < 500 ? 'Invalid request payload.' : 'Internal server error.',
    });
  });

  return app;
}
