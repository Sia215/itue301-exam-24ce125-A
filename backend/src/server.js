import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';

const app = express();
const port = Number(process.env.PORT) || 3000;
const frontendOrigin = process.env.FRONTEND_ORIGIN || 'http://localhost:5173';
const mongoUri = process.env.MONGODB_URI;

app.use(cors({ origin: frontendOrigin }));
app.use(express.json());

app.get('/api/health', (_req, res) => {
  const database = mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';
  res.json({ status: 'ok', database });
});

async function start() {
  if (!mongoUri) {
    throw new Error('MONGODB_URI is missing. Add it to backend/.env.');
  }

  await mongoose.connect(mongoUri);
  console.log('Connected to MongoDB');

  app.listen(port, () => {
    console.log(`API listening on http://localhost:${port}`);
  });
}

start().catch((error) => {
  console.error('Could not start the API:', error.message);
  process.exit(1);
});
