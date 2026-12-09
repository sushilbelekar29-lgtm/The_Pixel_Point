import 'dotenv/config';
import { createBackendApp } from './app.ts';
import { getBackendConfig } from './config/environment.ts';

const config = getBackendConfig();
const app = createBackendApp();

const server = app.listen(config.port, '0.0.0.0', () => {
  console.log(`The Pixel Point standalone backend running on port ${config.port}`);
});

const shutdown = (signal: string) => {
  console.log(`Received ${signal}, shutting down standalone backend gracefully...`);
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(1), 8000).unref();
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
