import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import router from './app/routes';
import config from './app/config';

const app: Application = express();

const defaultAllowedOrigins = [
  'http://localhost:3000',
  'https://chondrika.com',
  'https://www.chondrika.com',
];

const envOrigins = config.frontendUrl
  ? config.frontendUrl
      .split(',')
      .map((url) => url.trim().replace(/\/+$/, ''))
      .filter(Boolean)
  : [];

const allowedOrigins = Array.from(new Set([...defaultAllowedOrigins, ...envOrigins]));

app.use(express.json());
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (e.g. server-to-server or mobile apps)
      if (!origin) {
        return callback(null, true);
      }

      // Strictly allow only exact whitelisted origins
      if (allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error(`CORS error: Origin ${origin} not allowed`));
      }
    },
    credentials: true,
  }),
);

app.use('/api/v1', router);

app.get('/', (_req: Request, res: Response) => {
  res.send('Hello World!');
});

export default app;
