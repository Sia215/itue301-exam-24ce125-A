import { ArrowUpRight, Loader2, MapPin, Package, Scale } from 'lucide-react';

const STATUS_LABEL = {
  'booked': 'Booked',
  'in-transit': 'In Transit',
  'out-for-delivery': 'Out for Delivery',
  'delivered': 'Delivered',
  'cancelled': 'Cancelled',
};

export default function ParcelCard({ parcel, onCancel, cancelling, onViewDetail }) {
  const { _id, trackingId, destinationCity, originHubId, weightKg, serviceType, status, charge, createdAt } = parcel;

  const handleCancel = () => {
    if (window.confirm(`Cancel booking ${trackingId}? This cannot be undone.`)) {
      onCancel(_id);
    }
  };

  const bookingDate = createdAt
    ? new Date(createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
    : null;

  const isExpress = serviceType?.toLowerCase() === 'express';

  return <article className="parcel-card">
    <div className="parcel-card-top">
      <div className="tracking-label">
        <Package size={16} />
        <span>TRACKING ID</span>
        <strong>{trackingId}</strong>
      </div>
      <span className={`status-badge status-${status}`}><i />{STATUS_LABEL[status] ?? status}</span>
    </div>

    <div className="parcel-destination">
      <span className="destination-pin"><MapPin size={18} /></span>
      <div>
        {originHubId?.city && <small>FROM {originHubId.city.toUpperCase()}</small>}
        <h3>{destinationCity}</h3>
      </div>
      <ArrowUpRight className="destination-arrow" size={19} />
    </div>

    <div className="parcel-card-bottom">
      <div className="parcel-meta">
        <span><Scale size={15} />{weightKg} kg</span>
        <span className="service-label">
          {isExpress && <b>EXPRESS</b>}
          <span style={{ textTransform: 'capitalize' }}>{serviceType}</span>
        </span>
        {bookingDate && <span style={{ color: 'var(--muted)', fontSize: 9 }}>{bookingDate}</span>}
      </div>
      <strong className="parcel-charge">₹{charge}</strong>
    </div>

    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      {onViewDetail && (
        <button className="text-button" style={{ fontSize: 10, padding: '8px 0' }} onClick={() => onViewDetail(parcel)}>
          View details
        </button>
      )}
      {status === 'booked' && (
        <button className="cancel-link" onClick={handleCancel} disabled={cancelling}>
          {cancelling ? <><Loader2 size={13} className="spin-icon" /> Cancelling…</> : 'Cancel booking'}
        </button>
      )}
    </div>
  </article>;
}
