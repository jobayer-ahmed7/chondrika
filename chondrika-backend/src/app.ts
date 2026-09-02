import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import router from './app/routes';
import config from './app/config';

const app: Application = express();


app.use(express.json());
app.use(
  cors({
    origin: config.frontendUrl,
    credentials: true,
  }),
);
app.use('/api/v1', router);

app.get('/', (_req: Request, res: Response) => {
  res.send('Hello World!');
});

export default app;
