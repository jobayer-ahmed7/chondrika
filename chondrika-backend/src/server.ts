
import app from './app';
import config from './app/config';
import mongoose from 'mongoose';

let connectionPromise: Promise<typeof mongoose> | undefined;

const connectToDatabase = () => {
  connectionPromise ??= mongoose.connect(config.mongodbUrl as string);
  return connectionPromise;
};

const handler = async (req: Parameters<typeof app>[0], res: Parameters<typeof app>[1]) => {
  await connectToDatabase();
  app(req, res);
};

export default handler;

async function main() {
  try {
    await connectToDatabase();
    app.listen(config.port, () => {
      console.log(`Chondrika app listening on port ${config.port}`);
    });
  } catch (error) {
    console.error(error);
  }
}

if (process.env.VERCEL !== '1') {
  void main();
}
