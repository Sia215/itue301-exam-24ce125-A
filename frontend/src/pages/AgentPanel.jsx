import { useEffect, useState } from 'react';
import { Check, ClipboardList, Loader2, PackageCheck, Truck } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { apiFetch } from '../api.js';

const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];
const STATUS_LABEL = { 'booked': 'Booked', 'in-transit': 'In Transit', 'out-for-delivery': 'Out for Delivery', 'delivered': 'Delivered', 'cancelled': 'Cancelled' };

function nextStatus(current) {
  const idx = FLOW.indexOf(current);
  return idx >= 0 && idx < FLOW.length - 1 ? FLOW[idx + 1] : null;
}

export default function AgentPanel() {
  const { token } = useAuth();
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [savingId, setSavingId] = useState(null);
  const [savedId, setSavedId] = useState('');

  useEffect(() => {
    apiFetch('/api/v1/parcels', token)
      .then(r => r.json())
      .then(data => { setParcels(Array.isArray(data) ? data : []); })
      .catch(() => setError('Unable to load parcels.'))
      .finally(() => setLoading(false));
  }, [token]);

  const updateStatus = async (parcelId, status) => {
    setSavingId(parcelId);
    try {
      const res = await apiFetch(`/api/v1/parcels/${parcelId}/status`, token, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (res.ok) {
        setParcels(prev => prev.map(p => p._id === parcelId ? data : p));
        setSavedId(parcelId);
        setTimeout(() => setSavedId(''), 2000);
      }
    } finally {
      setSavingId(null);
    }
  };

  const assigned = parcels.filter(p => p.status !== 'cancelled');
  const pending = assigned.filter(p => p.status !== 'delivered');
  const completed = assigned.filter(p => p.status === 'delivered');

  return <section className="content-page">
    <div className="page-heading">
      <div><span className="eyebrow">OPERATIONS OVERVIEW</span><h1>Agent Dashboard</h1><p>Manage parcel delivery operations.</p></div>
      <div className="heading-icon"><ClipboardList size={24} /></div>
    </div>
    <div className="stats-grid agent-stats">
      <article className="stat-card"><span className="stat-icon stat-navy"><PackageCheck /></span><div><strong>{assigned.length}</strong><span>Total assigned</span></div></article>
      <article className="stat-card"><span className="stat-icon stat-orange"><Truck /></span><div><strong>{pending.length}</strong><span>Pending deliveries</span></div></article>
      <article className="stat-card"><span className="stat-icon stat-green"><Check /></span><div><strong>{completed.length}</strong><span>Completed</span></div></article>
    </div>

    {loading && <div className="loading-card">Loading parcels…</div>}
    {error && <div className="error-state"><p>{error}</p></div>}

    {!loading && !error && <div className="surface-card agent-table-card">
      <div className="table-heading">
        <div><h2>All parcels</h2><p>Update a shipment as it moves through delivery.</p></div>
        <span className="table-count">{pending.length} active</span>
      </div>
      {assigned.length ? <div className="agent-list">{assigned.map(parcel => (
        <div className="agent-row" key={parcel._id}>
          <div className="agent-parcel-icon"><PackageCheck size={18} /></div>
          <div className="agent-parcel-info">
            <strong>{parcel.destinationCity}</strong>
            <small>{parcel.trackingId} · {parcel.weightKg} kg · {parcel.customerId?.name ?? 'Customer'}</small>
          </div>
          <span className={`status-badge status-${parcel.status}`}><i />{STATUS_LABEL[parcel.status] ?? parcel.status}</span>
          {(() => {
            const next = nextStatus(parcel.status);
            if (!next || parcel.status === 'cancelled') {
              return <span style={{ fontSize: 10, color: 'var(--muted)' }}>{parcel.status === 'delivered' ? 'Delivered ✓' : 'Cancelled'}</span>;
            }
            return (
              <select
                aria-label={`Update status for ${parcel.trackingId}`}
                value={parcel.status}
                onChange={e => updateStatus(parcel._id, e.target.value)}
                disabled={savingId === parcel._id}
              >
                <option value={parcel.status}>{STATUS_LABEL[parcel.status]} (current)</option>
                <option value={next}>→ {STATUS_LABEL[next]}</option>
              </select>
            );
          })()}
          {savingId === parcel._id && <span className="saved-label"><Loader2 size={13} className="spin-icon" /></span>}
          {savedId === parcel._id && savingId !== parcel._id && <span className="saved-label"><Check size={14} />Saved</span>}
        </div>
      ))}</div>
      : <div className="empty-state"><PackageCheck size={30} /><h3>No parcels assigned</h3></div>}
    </div>}
  </section>;
}
