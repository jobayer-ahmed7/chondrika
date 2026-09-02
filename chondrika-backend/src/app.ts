import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import router from './app/routes';

const app: Application = express();

app.use(express.json());
app.use(
  cors({
    origin: ['http://localhost:3000', 'https://chondrika.com'],
    credentials: true,
  }),
);
app.use('/api/v1', router);

app.get('/', (_req: Request, res: Response) => {
  res.send('Hello World!');
});

export default app;
