import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import Customer from '../models/Customer.js';
import Hub from '../models/Hub.js';
import Parcel from '../models/Parcel.js';

const MONGO_URI = process.env.MONGO_URI || process.env.MONGODB_URI;

const customers = [
  { name: 'Riya Mehta',   email: 'riya@example.com',  password: 'test1234', role: 'customer' },
  { name: 'Arjun Shah',   email: 'arjun@example.com', password: 'test1234', role: 'customer' },
];

const parcelTemplates = [
  { destinationCity: 'Mumbai',    weightKg: 1.5,  serviceType: 'standard', status: 'booked',            charge: 75  },
  { destinationCity: 'Delhi',     weightKg: 3.0,  serviceType: 'express',  status: 'in-transit',        charge: 210 },
  { destinationCity: 'Pune',      weightKg: 0.5,  serviceType: 'standard', status: 'delivered',         charge: 50  },
  { destinationCity: 'Jaipur',    weightKg: 5.0,  serviceType: 'express',  status: 'out-for-delivery',  charge: 350 },
  { destinationCity: 'Hyderabad', weightKg: 2.2,  serviceType: 'standard', status: 'cancelled',         charge: 110 },
  { destinationCity: 'Chennai',   weightKg: 0.8,  serviceType: 'express',  status: 'booked',            charge: 96  },
  { destinationCity: 'Kolkata',   weightKg: 4.5,  serviceType: 'standard', status: 'in-transit',        charge: 225 },
  { destinationCity: 'Bengaluru', weightKg: 1.0,  serviceType: 'express',  status: 'delivered',         charge: 120 },
  { destinationCity: 'Nagpur',    weightKg: 7.0,  serviceType: 'standard', status: 'booked',            charge: 350 },
  { destinationCity: 'Indore',    weightKg: 2.8,  serviceType: 'express',  status: 'out-for-delivery',  charge: 196 },
];

async function seed() {
  await mongoose.connect(MONGO_URI);
  console.log('Connected to MongoDB');

  // Get operational hubs
  const hubs = await Hub.find({ isOperational: true });
  if (!hubs.length) {
    console.error('No operational hubs found. Run seed:hubs first.');
    process.exit(1);
  }

  // Upsert customers (skip if email exists)
  const customerDocs = [];
  for (const c of customers) {
    let doc = await Customer.findOne({ email: c.email });
    if (!doc) {
      const hashed = await bcrypt.hash(c.password, 10);
      doc = await Customer.create({ ...c, password: hashed });
      console.log(`  OK    Customer "${c.name}" created`);
    } else {
      console.log(`  SKIP  Customer "${c.name}" already exists`);
    }
    customerDocs.push(doc);
  }

  // Insert parcels
  let inserted = 0;
  for (let i = 0; i < parcelTemplates.length; i++) {
    const t = parcelTemplates[i];
    const trackingId = `SP${Date.now()}${i}`;
    const customer = customerDocs[i % customerDocs.length];
    const hub = hubs[i % hubs.length];

    await Parcel.create({
      trackingId,
      customerId: customer._id,
      originHubId: hub._id,
      ...t,
    });
    console.log(`  OK    Parcel #${i + 1} → ${t.destinationCity} [${t.status}]`);
    inserted++;
  }

  console.log(`\nSeeding complete — ${inserted} parcels inserted.`);
  await mongoose.disconnect();
}

seed().catch(err => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
