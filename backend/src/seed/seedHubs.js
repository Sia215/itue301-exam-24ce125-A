import 'dotenv/config';
import mongoose from 'mongoose';
import Hub from '../models/Hub.js';

const MONGO_URI = process.env.MONGO_URI || process.env.MONGODB_URI;

const hubs = [
  { name: 'Ahmedabad Central Hub', city: 'Ahmedabad', pincode: '380001', isOperational: true },
  { name: 'Surat Distribution Hub', city: 'Surat',     pincode: '395003', isOperational: true },
  { name: 'Vadodara Regional Hub',  city: 'Vadodara',  pincode: '390001', isOperational: false },
];

async function seed() {
  await mongoose.connect(MONGO_URI);
  console.log('Connected to MongoDB');

  let inserted = 0;
  let skipped = 0;

  for (const hub of hubs) {
    const exists = await Hub.findOne({ name: hub.name });
    if (exists) {
      console.log(`  SKIP  "${hub.name}" already exists`);
      skipped++;
    } else {
      await Hub.create(hub);
      console.log(`  OK    "${hub.name}" inserted`);
      inserted++;
    }
  }

  console.log(`\nSeeding complete — ${inserted} inserted, ${skipped} skipped.`);
  await mongoose.disconnect();
}

seed().catch(err => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
