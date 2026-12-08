import { useEffect, useState } from 'react';
import { CheckCircle, Circle, Loader2, MapPin, Package, Scale, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { apiFetch } from '../api.js';

const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];
const FLOW_LABELS = {
  'booked': 'Booked',
  'in-transit': 'In Transit',
  'out-for-delivery': 'Out for Delivery',
  'delivered': 'Delivered',
};
const FLOW_DESC = {
  'booked': 'Your parcel has been booked and is awaiting pickup.',
  'in-transit': 'Your parcel is on its way to the destination.',
  'out-for-delivery': 'Your parcel is out for delivery today.',
  'delivered': 'Your parcel has been delivered successfully.',
};

export default function ParcelDetailModal({ parcelId, onClose }) {
  const { token } = useAuth();
  const [parcel, setParcel] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!parcelId) return;
    setLoading(true);
    setError('');
    apiFetch(`/api/v1/parcels/${parcelId}`, token)
      .then(r => r.json())
      .then(res => {
        // endpoint returns { success, data } or flat parcel
        setParcel(res.data ?? res);
      })
      .catch(() => setError('Could not load parcel details.'))
      .finally(() => setLoading(false));
  }, [parcelId, token]);

  const currentStep = parcel ? FLOW.indexOf(parcel.status) : -1;
  const isCancelled = parcel?.status === 'cancelled';

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <span className="eyebrow">PARCEL TRACKING</span>
            <h2 style={{ margin: '4px 0 0', fontSize: 18, color: 'var(--navy)' }}>
              {parcel?.trackingId ?? 'Loading…'}
            </h2>
          </div>
          <button className="modal-close" onClick={onClose} aria-label="Close"><X size={20} /></button>
        </div>

        {loading && (
          <div style={{ padding: '40px 0', textAlign: 'center', color: 'var(--muted)' }}>
            <Loader2 size={28} className="spin-icon" />
            <p style={{ marginTop: 12, fontSize: 13 }}>Loading parcel details…</p>
          </div>
        )}

        {!loading && error && (
          <div className="error-state" style={{ margin: '20px 0' }}>
            <p>{error}</p>
          </div>
        )}

        {!loading && parcel && (
          <>
            {/* Details grid */}
            <div className="modal-details">
              <div className="modal-detail-row">
                <span><MapPin size={13} /> Origin</span>
                <strong>{parcel.originHubId?.name ?? '—'}, {parcel.originHubId?.city ?? ''}</strong>
              </div>
              <div className="modal-detail-row">
                <span><MapPin size={13} /> Destination</span>
                <strong>{parcel.destinationCity}</strong>
              </div>
              <div className="modal-detail-row">
                <span><Scale size={13} /> Weight</span>
                <strong>{parcel.weightKg} kg</strong>
              </div>
              <div className="modal-detail-row">
                <span><Package size={13} /> Service</span>
                <strong style={{ textTransform: 'capitalize' }}>{parcel.serviceType}</strong>
              </div>
              <div className="modal-detail-row">
                <span>Charge</span>
                <strong style={{ color: 'var(--orange)', fontSize: 15 }}>₹{parcel.charge}</strong>
              </div>
              <div className="modal-detail-row">
                <span>Booked on</span>
                <strong>{new Date(parcel.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</strong>
              </div>
            </div>

            {/* Tracking timeline */}
            {isCancelled ? (
              <div className="tracking-cancelled">
                <span className="status-badge status-cancelled"><i />Cancelled</span>
                <p>This booking was cancelled.</p>
              </div>
            ) : (
              <div className="tracking-timeline">
                <p className="timeline-heading">Delivery progress</p>
                {FLOW.map((step, idx) => {
                  const done = idx <= currentStep;
                  const active = idx === currentStep;
                  return (
                    <div key={step} className={`timeline-step${active ? ' timeline-active' : ''}${done ? ' timeline-done' : ''}`}>
                      <div className="timeline-icon">
                        {done ? <CheckCircle size={18} /> : <Circle size={18} />}
                        {idx < FLOW.length - 1 && <div className={`timeline-line${done && idx < currentStep ? ' timeline-line-done' : ''}`} />}
                      </div>
                      <div className="timeline-content">
                        <strong>{FLOW_LABELS[step]}</strong>
                        {active && <small>{FLOW_DESC[step]}</small>}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
