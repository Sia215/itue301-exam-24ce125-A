import { useEffect, useState } from 'react';
import { ArrowRight, Box, CheckCircle, Loader2, MapPin, PackageCheck, Weight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { apiFetch } from '../api.js';

export default function BookParcelPage() {
  const { token } = useAuth();

  // Hubs loaded from API
  const [hubs, setHubs] = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);

  // Form state
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [serviceType, setServiceType] = useState('standard');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [booked, setBooked] = useState(null);

  // Load operational hubs on mount
  useEffect(() => {
    apiFetch('/api/v1/hubs?operational=true', null)
      .then(r => r.json())
      .then(res => {
        const list = res.data ?? res;
        setHubs(list);
        if (list.length > 0) setOriginHubId(list[0]._id);
      })
      .catch(() => setError('Could not load hubs. Please refresh.'))
      .finally(() => setHubsLoading(false));
  }, []);

  const numericWeight = Number(weightKg);
  const estimatedCharge = weightKg && numericWeight > 0
    ? Math.round((50 + 20 * numericWeight) * (serviceType === 'express' ? 1.5 : 1))
    : 0;

  const selectedHub = hubs.find(h => h._id === originHubId);

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    if (!originHubId) return setError('Select an origin hub.');
    if (!destinationCity.trim()) return setError('Enter the destination city.');
    if (!weightKg || !Number.isFinite(numericWeight) || numericWeight < 0.1 || numericWeight > 30)
      return setError('Enter a parcel weight between 0.1 kg and 30 kg.');
    setLoading(true);
    try {
      const res = await apiFetch('/api/v1/parcels', token, {
        method: 'POST',
        body: JSON.stringify({
          originHubId,
          destinationCity: destinationCity.trim(),
          weightKg: numericWeight,
          serviceType, // already lowercase: 'standard' or 'express'
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message ?? 'Booking failed. Please try again.');
      setBooked(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const bookAnother = () => {
    setBooked(null);
    setDestinationCity('');
    setWeightKg('');
    setServiceType('standard');
    if (hubs.length > 0) setOriginHubId(hubs[0]._id);
    setError('');
  };

  // Success screen
  if (booked) {
    return <section className="content-page">
      <div className="booking-success">
        <div className="success-icon-wrap"><CheckCircle size={48} strokeWidth={1.5} /></div>
        <span className="eyebrow" style={{ color: 'var(--green)' }}>BOOKING CONFIRMED</span>
        <h1>Your parcel has been booked successfully!</h1>
        <p className="success-sub">Here are your shipment details. Save your tracking ID.</p>
        <div className="success-details">
          <div className="success-row"><span>Tracking ID</span><strong className="tracking-highlight">{booked.trackingId}</strong></div>
          <div className="success-row"><span>Destination</span><strong>{booked.destinationCity}</strong></div>
          <div className="success-row"><span>Service</span><strong style={{ textTransform: 'capitalize' }}>{booked.serviceType}</strong></div>
          <div className="success-row"><span>Weight</span><strong>{booked.weightKg} kg</strong></div>
          <div className="success-row success-row-total"><span>Charge</span><strong>₹{booked.charge}</strong></div>
        </div>
        <div className="success-actions">
          <Link className="button button-primary" to="/my-parcels"><PackageCheck size={17} /> View My Parcels</Link>
          <button className="button button-secondary" onClick={bookAnother}>Book another parcel</button>
        </div>
      </div>
    </section>;
  }

  return <section className="content-page">
    <div className="page-heading">
      <div><span className="eyebrow">SHIP WITH CONFIDENCE</span><h1>Book a Parcel</h1><p>Schedule your next delivery in just a few steps.</p></div>
      <div className="heading-icon"><PackageCheck size={25} /></div>
    </div>
    <div className="booking-layout">
      <form className="surface-card booking-form" onSubmit={submit} noValidate>
        <div className="section-heading"><span className="section-number">01</span><div><h2>Delivery details</h2><p>Tell us where your parcel is headed.</p></div></div>
        <div className="field-grid">
          <div className="field-group">
            <label htmlFor="origin">Origin hub</label>
            <div className="select-wrap"><MapPin size={17} />
              {hubsLoading
                ? <select disabled><option>Loading hubs…</option></select>
                : <select id="origin" value={originHubId} onChange={e => setOriginHubId(e.target.value)}>
                    {hubs.map(h => <option key={h._id} value={h._id}>{h.name} — {h.city}</option>)}
                  </select>
              }
            </div>
          </div>
          <div className="field-group">
            <label htmlFor="destination">Destination city</label>
            <div className="input-with-icon"><MapPin size={17} /><input id="destination" placeholder="e.g. Hyderabad" value={destinationCity} onChange={e => setDestinationCity(e.target.value)} /></div>
          </div>
          <div className="field-group">
            <label htmlFor="weight">Parcel weight</label>
            <div className="input-with-icon"><Weight size={17} /><input id="weight" type="number" min="0.1" max="30" step="0.1" placeholder="0.0" value={weightKg} onChange={e => setWeightKg(e.target.value)} /><span className="input-suffix">kg</span></div>
            <small className="field-help">Maximum parcel weight: 30 kg</small>
          </div>
        </div>

        <div className="section-heading service-heading"><span className="section-number">02</span><div><h2>Choose a service</h2><p>Select the delivery speed that suits you.</p></div></div>
        <div className="service-options">
          <button type="button" className={`service-option${serviceType === 'standard' ? ' selected' : ''}`} onClick={() => setServiceType('standard')}>
            <span className="radio-mark" /><span className="service-icon"><Box size={18} /></span>
            <span className="service-text"><strong>Standard</strong><small>Reliable delivery · 3–5 days</small></span>
            <span className="service-cost">Base rate</span>
          </button>
          <button type="button" className={`service-option${serviceType === 'express' ? ' selected' : ''}`} onClick={() => setServiceType('express')}>
            <span className="radio-mark" /><span className="service-icon express-icon"><ArrowRight size={18} /></span>
            <span className="service-text"><strong>Express <span className="express-pill">FASTER</span></strong><small>Priority delivery · 1–2 days</small></span>
            <span className="service-cost">× 1.5</span>
          </button>
        </div>

        <div className="charge-preview">
          <div><span>Estimated delivery charge</span><small>Final charge confirmed by server</small></div>
          <strong>₹{estimatedCharge}</strong>
        </div>

        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="button button-primary book-submit" type="submit" disabled={loading || hubsLoading}>
          {loading ? <><Loader2 size={17} className="spin-icon" /> Booking…</> : <>Book parcel <ArrowRight size={17} /></>}
        </button>
      </form>

      <aside className="surface-card order-summary">
        <div className="summary-top"><span className="summary-icon"><PackageCheck size={20} /></span><span className="eyebrow">YOUR ORDER</span></div>
        <h2>Summary</h2><p className="summary-intro">Review your shipment details.</p>
        <dl className="summary-list">
          <div><dt>Origin hub</dt><dd>{selectedHub ? `${selectedHub.name}` : '—'}</dd></div>
          <div><dt>Destination</dt><dd>{destinationCity.trim() || 'Not selected'}</dd></div>
          <div><dt>Parcel weight</dt><dd>{numericWeight > 0 ? `${numericWeight} kg` : '—'}</dd></div>
          <div><dt>Service type</dt><dd style={{ textTransform: 'capitalize' }}>{serviceType}</dd></div>
        </dl>
        <div className="summary-total"><span>Estimated total</span><strong>₹{estimatedCharge}</strong></div>
        <p className="summary-note">Final charge is calculated and confirmed by the server.</p>
        <div className="summary-route"><span /><div><strong>Pickup to doorstep</strong><small>One connected delivery journey</small></div></div>
      </aside>
    </div>
  </section>;
}
