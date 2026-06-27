import type { Server } from 'http';
import app from './app';
import config from './app/config';
import mongoose from 'mongoose';

let server: Server;

async function main() {
  try {
    await mongoose.connect(config.mongodbUrl as string);

    server = app.listen(config.port, () => {
      console.log(`Example app listening on port ${config.port}`);
    });
  } catch (error) {
    console.error(error);
  }
}

void main();


// if unexpected error occurs, we will close the server and exit the process

process.on('unhandledRejection', (err) => {
  console.log(`Unhandled rejection detected, shutting down...`, err);
  if (server) {
    server.close(() => {
      process.exit(1);
    });
  } else {
    process.exit(1);
  }
});

process.on('uncaughtException', (err) => {
  console.log(`Uncaught exception detected, shutting down...`, err);

  process.exit(1);
});
