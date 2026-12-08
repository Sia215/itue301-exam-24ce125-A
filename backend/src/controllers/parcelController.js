import Parcel from '../models/Parcel.js';
import Hub from '../models/Hub.js';
import parcelEmitter, { PARCEL_BOOKED, PARCEL_CANCELLED, PARCEL_STATUS_UPDATED } from '../events/parcelEvents.js';

// Status progression — only forward, one step at a time
const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

function calcCharge(weightKg, serviceType) {
  const base = 50 + 20 * weightKg;
  return Math.round(serviceType === 'express' ? base * 1.5 : base);
}

function generateTrackingId() {
  const ts = Date.now().toString().slice(-8);
  const rand = Math.floor(100 + Math.random() * 900);
  return `SP${ts}${rand}`;
}

// POST /api/v1/parcels
export async function bookParcel(req, res) {
  try {
    const { originHubId, destinationCity, weightKg, serviceType } = req.body;

    if (!originHubId || !destinationCity || !weightKg || !serviceType) {
      return res.status(400).json({ message: 'originHubId, destinationCity, weightKg and serviceType are required.' });
    }

    const w = Number(weightKg);
    if (!Number.isFinite(w) || w < 0.1 || w > 30) {
      return res.status(400).json({ message: 'weightKg must be between 0.1 and 30.' });
    }

    const svc = serviceType.toLowerCase();
    if (!['standard', 'express'].includes(svc)) {
      return res.status(400).json({ message: 'serviceType must be standard or express.' });
    }

    // Verify hub exists and is operational
    const hub = await Hub.findById(originHubId);
    if (!hub) return res.status(400).json({ message: 'Origin hub not found.' });
    if (!hub.isOperational) return res.status(400).json({ message: `Hub "${hub.name}" is not operational.` });

    const charge = calcCharge(w, svc);
    const trackingId = generateTrackingId();

    const parcel = await Parcel.create({
      trackingId,
      customerId: req.user.id,
      originHubId: hub._id,
      destinationCity: destinationCity.trim(),
      weightKg: w,
      serviceType: svc,
      charge,
    });

    const populated = await parcel.populate('originHubId', 'name city');

    // Emit only after DB save succeeded
    parcelEmitter.emit(PARCEL_BOOKED, populated);

    res.status(201).json(populated);
  } catch (err) {
    handleError(res, err);
  }
}

// GET /api/v1/parcels/:id
export async function getParcelById(req, res) {
  try {
    const parcel = await Parcel
      .findById(req.params.id)
      .populate('originHubId', 'name city')
      .populate('customerId', 'name email');
    if (!parcel) return res.status(404).json({ success: false, message: 'Parcel not found.' });

    // Customers may only see their own parcel
    const isOwner = parcel.customerId._id.toString() === req.user.id;
    const isStaff = ['agent', 'admin'].includes(req.user.role);
    if (!isOwner && !isStaff) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    res.json({ success: true, data: parcel });
  } catch (err) {
    handleError(res, err);
  }
}

// GET /api/v1/parcels/my
export async function getMyParcels(req, res) {
  try {
    const parcels = await Parcel
      .find({ customerId: req.user.id })
      .sort({ createdAt: -1 })
      .populate('originHubId', 'name city');
    res.json(parcels);
  } catch (err) {
    handleError(res, err);
  }
}

// GET /api/v1/parcels  (agent/admin only)
export async function getAllParcels(req, res) {
  try {
    const parcels = await Parcel
      .find()
      .sort({ createdAt: -1 })
      .populate('customerId', 'name email')
      .populate('originHubId', 'name city');
    res.json(parcels);
  } catch (err) {
    handleError(res, err);
  }
}

// PATCH /api/v1/parcels/:id/cancel
export async function cancelParcel(req, res) {
  try {
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) return res.status(404).json({ message: 'Parcel not found.' });
    if (!parcel.customerId || parcel.customerId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not your parcel.' });
    }
    if (parcel.status !== 'booked') {
      return res.status(400).json({ message: 'Only booked parcels can be cancelled.' });
    }
    const updated = await Parcel.findByIdAndUpdate(
      req.params.id,
      { status: 'cancelled' },
      { new: true, runValidators: false }
    );

    // Emit only after DB update succeeded
    parcelEmitter.emit(PARCEL_CANCELLED, updated);

    res.json(updated);
  } catch (err) {
    handleError(res, err);
  }
}

// PATCH /api/v1/parcels/:id/status  (agent/admin only)
export async function updateStatus(req, res) {
  try {
    const { status } = req.body;
    if (!status) return res.status(400).json({ message: 'status is required.' });

    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) return res.status(404).json({ message: 'Parcel not found.' });

    if (parcel.status === 'cancelled') {
      return res.status(400).json({ message: 'Cannot update a cancelled parcel.' });
    }

    const currentIndex = FLOW.indexOf(parcel.status);
    const newIndex = FLOW.indexOf(status);

    if (newIndex === -1) {
      return res.status(400).json({ message: `Invalid status. Allowed: ${FLOW.join(', ')}.` });
    }
    if (newIndex === currentIndex) {
      return res.json(parcel);
    }
    if (newIndex !== currentIndex + 1) {
      return res.status(400).json({
        message: `Invalid progression. Current: "${parcel.status}". Next allowed: "${FLOW[currentIndex + 1] ?? 'none (already delivered)'}"`,
      });
    }

    // Use findByIdAndUpdate to avoid full-document validation on legacy fields
    const updated = await Parcel.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: false }
    ).populate('originHubId', 'name city').populate('customerId', 'name email');

    // Emit only after DB update succeeded
    parcelEmitter.emit(PARCEL_STATUS_UPDATED, updated);

    res.json(updated);
  } catch (err) {
    handleError(res, err);
  }
}

// Centralised error handler
function handleError(res, err) {
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map(e => e.message);
    return res.status(400).json({ message: messages.join(' ') });
  }
  if (err.code === 11000) {
    return res.status(409).json({ message: 'Duplicate entry — this record already exists.' });
  }
  if (err.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid ID format.' });
  }
  res.status(500).json({ message: 'Server error. Please try again.' });
}
