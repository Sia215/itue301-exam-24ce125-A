import mongoose from 'mongoose';

const parcelSchema = new mongoose.Schema({
  trackingId: {
    type: String,
    required: true,
    unique: true,
  },
  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Customer',
    required: true,
  },
  originHubId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Hub',
    required: true,
  },
  destinationCity: { type: String, required: true, trim: true },
  weightKg: {
    type: Number,
    required: true,
    min: [0.1, 'Weight must be at least 0.1 kg'],
    max: [30, 'Weight cannot exceed 30 kg'],
  },
  serviceType: {
    type: String,
    enum: ['standard', 'express'],
    default: 'standard',
  },
  charge: { type: Number, min: 0 },
  status: {
    type: String,
    enum: ['booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'],
    default: 'booked',
  },
}, { timestamps: true, collection: 'parcels' });

// Compound index: fast lookup of a customer's parcels sorted newest first
parcelSchema.index({ customerId: 1, createdAt: -1 });

export default mongoose.model('Parcel', parcelSchema);
