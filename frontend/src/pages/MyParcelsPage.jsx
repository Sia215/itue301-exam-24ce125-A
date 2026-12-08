import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, PackageCheck, Plus, Send, Truck } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import ParcelCard from '../components/ParcelCard.jsx';
import ParcelDetailModal from '../components/ParcelDetailModal.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { apiFetch } from '../api.js';

const FILTERS = ['All', 'booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'];
const FILTER_LABELS = {
  All: 'All',
  'booked': 'Booked',
  'in-transit': 'In Transit',
  'out-for-delivery': 'Out for Delivery',
  'delivered': 'Delivered',
  'cancelled': 'Cancelled',
};

function SkeletonCard() {
  return <article className="parcel-card skeleton-card">
    <div className="skeleton-line" style={{ width: '55%', height: 12, marginBottom: 10 }} />
    <div className="skeleton-line" style={{ width: '35%', height: 10, marginBottom: 20 }} />
    <div className="skeleton-line" style={{ width: '70%', height: 22, marginBottom: 8 }} />
    <div className="skeleton-line" style={{ width: '45%', height: 10 }} />
  </article>;
}

export default function MyParcelsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('All');
  const [cancellingId, setCancellingId] = useState(null);
  const [toast, setToast] = useState(null);
  const [detailParcelId, setDetailParcelId] = useState(null);

  useEffect(() => {
    let cancelled = false;
    async function fetchParcels() {
      setLoading(true);
      setError('');
      try {
        const res = await apiFetch('/api/v1/parcels/my', token);
        if (res.status === 401) { logout(); navigate('/'); return; }
        if (!res.ok) throw new Error('fetch failed');
        const data = await res.json();
        if (!cancelled) setParcels(data);
      } catch {
        if (!cancelled) setError('Unable to load your parcels. Please try again.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    fetchParcels();
    return () => { cancelled = true; };
  }, [token]);

  const handleCancel = async (parcelId) => {
    setCancellingId(parcelId);
    try {
      const res = await apiFetch(`/api/v1/parcels/${parcelId}/cancel`, token, { method: 'PATCH' });
      if (res.status === 401) { logout(); navigate('/'); return; }
      const data = await res.json();
      if (!res.ok) throw new Error(data.message ?? 'Cancellation failed.');
      setParcels(prev => prev.map(p => p._id === parcelId ? data : p));
      showToast('Booking cancelled successfully.');
    } catch (err) {
      showToast(err.message, true);
    } finally {
      setCancellingId(null);
    }
  };

  const showToast = (msg, isError = false) => {
    setToast({ msg, isError });
    setTimeout(() => setToast(null), 3500);
  };

  const filteredParcels = useMemo(() =>
    filter === 'All' ? parcels : parcels.filter(p => p.status === filter),
    [filter, parcels]
  );

  const stats = [
    { label: 'Total parcels', value: parcels.length, icon: <PackageCheck />, tone: 'navy' },
    { label: 'Booked', value: parcels.filter(p => p.status === 'booked').length, icon: <Send />, tone: 'blue' },
    { label: 'In transit', value: parcels.filter(p => p.status === 'in-transit' || p.status === 'out-for-delivery').length, icon: <Truck />, tone: 'orange' },
    { label: 'Delivered', value: parcels.filter(p => p.status === 'delivered').length, icon: <PackageCheck />, tone: 'green' },
  ];

  return <section className="content-page">
    {toast && (
      <div className={`toast-notification${toast.isError ? ' toast-error' : ''}`} role="status">
        {toast.msg}
      </div>
    )}

    {detailParcelId && (
      <ParcelDetailModal
        parcelId={detailParcelId}
        onClose={() => setDetailParcelId(null)}
      />
    )}

    <div className="page-heading heading-with-action">
      <div><span className="eyebrow">YOUR SHIPMENTS</span><h1>My Parcels</h1><p>Manage and track all your shipments.</p></div>
      <Link className="button button-primary" to="/book"><Plus size={18} /> Book new parcel</Link>
    </div>

    <div className="stats-grid">
      {stats.map(stat => (
        <article className="stat-card" key={stat.label}>
          <span className={`stat-icon stat-${stat.tone}`}>{stat.icon}</span>
          <div><strong>{stat.value}</strong><span>{stat.label}</span></div>
          <ArrowRight className="stat-arrow" size={16} />
        </article>
      ))}
    </div>

    <div className="parcel-list-heading">
      <div>
        <h2>Your shipments</h2>
        <span>{filteredParcels.length} {filteredParcels.length === 1 ? 'parcel' : 'parcels'}</span>
      </div>
      <div className="filter-scroll" role="group" aria-label="Filter by status">
        {FILTERS.map(f => (
          <button
            key={f}
            className={`filter-chip${filter === f ? ' selected' : ''}`}
            onClick={() => setFilter(f)}
          >
            {FILTER_LABELS[f]}
          </button>
        ))}
      </div>
    </div>

    {loading && (
      <div className="parcel-grid">
        {[1, 2, 3, 4].map(n => <SkeletonCard key={n} />)}
      </div>
    )}

    {!loading && error && (
      <div className="error-state" role="alert">
        <PackageCheck size={28} />
        <p>{error}</p>
        <button className="button button-secondary" onClick={() => window.location.reload()}>
          Try again
        </button>
      </div>
    )}

    {!loading && !error && (
      filteredParcels.length
        ? <div className="parcel-grid">
            {filteredParcels.map(parcel => (
              <ParcelCard
                key={parcel._id}
                parcel={parcel}
                onCancel={handleCancel}
                cancelling={cancellingId === parcel._id}
                onViewDetail={p => setDetailParcelId(p._id)}
              />
            ))}
          </div>
        : <div className="empty-state">
            <PackageCheck size={30} />
            <h3>{filter === 'All' ? 'No parcels yet' : `No ${FILTER_LABELS[filter]} parcels`}</h3>
            <p>{filter === 'All' ? 'Book your first parcel to get started.' : 'Try another status filter.'}</p>
            {filter === 'All' && <Link className="button button-secondary" to="/book">Book a parcel</Link>}
          </div>
    )}
  </section>;
}
