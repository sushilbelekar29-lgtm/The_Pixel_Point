import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createBackendApp } from './backend/src/app.ts';
import { getBackendConfig } from './backend/src/config/environment.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const config = getBackendConfig();
const PORT = config.port || 3000;
const isProduction = config.nodeEnv === 'production';

async function startUnifiedPreviewServer() {
  const app = createBackendApp();

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      configFile: path.resolve(__dirname, 'frontend', 'vite.config.ts'),
      envDir: __dirname,
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'frontend', 'dist');
    const indexFile = path.join(distPath, 'index.html');
    const hasDistIndex = fs.existsSync(indexFile);
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      if (hasDistIndex) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`The Pixel Point preview server running at http://localhost:${PORT}`);
  });

  const shutdown = (signal: string) => {
    console.log(`Received ${signal}, closing preview server...`);
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(1), 8000).unref();
  };
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

startUnifiedPreviewServer().catch((err) => {
  console.error('Failed to start preview server:', err);
  process.exit(1);
});
