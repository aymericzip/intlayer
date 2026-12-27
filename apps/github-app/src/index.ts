import dotenv from 'dotenv';
import { loadConfig } from './config';
import { createServer } from './createServer';

const environmentName = process.env.NODE_ENV || 'development';

dotenv.config({
  path: [
    `.env.${environmentName}.local`,
    `.env.${environmentName}`,
    '.env.local',
    '.env',
  ],
  quiet: true,
});

const config = loadConfig(process.env);
const app = await createServer(config);

await app.listen({ port: config.port, host: '0.0.0.0' });
