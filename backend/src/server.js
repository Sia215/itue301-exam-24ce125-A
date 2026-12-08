import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import authRoutes from './routes/auth.js';
import parcelRoutes from './routes/parcels.js';
import hubRoutes from './routes/hubs.js';

// Register models so Mongoose knows about them
import './models/Customer.js';
import './models/Hub.js';
import './models/Parcel.js';

const app = express();
const port = Number(process.env.PORT) || 3000;
const frontendOrigin = process.env.FRONTEND_ORIGIN || 'http://localhost:5173';
const mongoUri = process.env.MONGO_URI || process.env.MONGODB_URI;

app.use(cors({
  origin: (origin, cb) => {
    if (!origin || origin === frontendOrigin || /^http:\/\/localhost:\d+$/.test(origin)) {
      cb(null, true);
    } else {
      cb(new Error('Not allowed by CORS'));
    }
  },
}));
app.use(express.json());

app.get('/api/health', (_req, res) => {
  const database = mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';
  res.json({ status: 'ok', database });
});

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/parcels', parcelRoutes);
app.use('/api/v1/hubs', hubRoutes);

// Global error handler — never expose stack traces
app.use((err, _req, res, _next) => {
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map(e => e.message);
    return res.status(400).json({ message: messages.join(' ') });
  }
  if (err.code === 11000) return res.status(409).json({ message: 'Duplicate entry.' });
  if (err.name === 'CastError') return res.status(400).json({ message: 'Invalid ID format.' });
  res.status(500).json({ message: 'Server error. Please try again.' });
});

async function start() {
  if (!mongoUri) throw new Error('MONGODB_URI is missing. Add it to backend/.env.');
  await mongoose.connect(mongoUri);
  console.log('Connected to MongoDB');
  app.listen(port, () => console.log(`API listening on http://localhost:${port}`));
}

start().catch((error) => {
  console.error('Could not start the API:', error.message);
  process.exit(1);
});
