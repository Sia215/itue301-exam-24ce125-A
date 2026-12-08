import { EventEmitter } from 'events';

// Single shared emitter for the whole application.
// Using a module-level singleton ensures listeners are registered only once
// and there is no risk of duplicate registrations across hot-reloads.
const parcelEmitter = new EventEmitter();

// ── Event name constants ──────────────────────────────────────────────────
export const PARCEL_BOOKED          = 'parcelBooked';
export const PARCEL_CANCELLED       = 'parcelCancelled';
export const PARCEL_STATUS_UPDATED  = 'parcelStatusUpdated';

// ── Listeners ─────────────────────────────────────────────────────────────
// Registered immediately when this module is first imported.
// Each listener is wrapped in try/catch so a listener error never
// crashes the server or blocks the HTTP response.

parcelEmitter.on(PARCEL_BOOKED, (parcel) => {
  try {
    console.log(
      `[event] parcelBooked  | trackingId: ${parcel.trackingId}` +
      ` | destination: ${parcel.destinationCity}` +
      ` | charge: ₹${parcel.charge}`
    );
  } catch (err) {
    console.error('[event] parcelBooked listener error:', err.message);
  }
});

parcelEmitter.on(PARCEL_CANCELLED, (parcel) => {
  try {
    console.log(
      `[event] parcelCancelled | trackingId: ${parcel.trackingId}` +
      ` | customerId: ${parcel.customerId}`
    );
  } catch (err) {
    console.error('[event] parcelCancelled listener error:', err.message);
  }
});

parcelEmitter.on(PARCEL_STATUS_UPDATED, (parcel) => {
  try {
    console.log(
      `[event] parcelStatusUpdated | trackingId: ${parcel.trackingId}` +
      ` | newStatus: ${parcel.status}`
    );
  } catch (err) {
    console.error('[event] parcelStatusUpdated listener error:', err.message);
  }
});

export default parcelEmitter;
