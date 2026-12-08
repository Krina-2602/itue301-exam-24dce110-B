import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../api/client';
import ParcelCard from '../components/ParcelCard';
import { useAuth } from '../context/useAuth';

const STATUS_OPTIONS = [
  'All',
  'booked',
  'in-transit',
  'out-for-delivery',
  'delivered',
  'cancelled',
];

function MyParcelsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  useEffect(() => {
    let cancelled = false;

    async function fetchMyParcels() {
      setLoading(true);
      setError('');
      try {
        const { data } = await apiClient.get('/parcels/my', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        if (!cancelled) {
          setParcels(data.parcels || []);
        }
      } catch (err) {
        if (err.response?.status === 401) {
          logout();
          navigate('/', { replace: true });
          return;
        }
        if (!cancelled) {
          setError('Unable to load your parcels. Please try again.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchMyParcels();
    return () => {
      cancelled = true;
    };
  }, [token, logout, navigate]);

  const handleCancel = async (trackingId) => {
    const target = parcels.find((p) => p.trackingId === trackingId);
    if (!target) return;

    try {
      const { data } = await apiClient.patch(
        `/parcels/${target._id}/cancel`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setParcels((prev) =>
        prev.map((p) => (p._id === target._id ? { ...p, ...data.parcel } : p))
      );
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setError(err.response?.data?.message || 'Failed to cancel parcel.');
    }
  };

  // Derived filtered list at render time without a new API request
  const filteredParcels =
    statusFilter === 'All'
      ? parcels
      : parcels.filter((parcel) => parcel.status === statusFilter);

  return (
    <section>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Parcels</h1>
          <p className="page-subtitle">Track and manage your booked shipments.</p>
        </div>

        <div className="filter-bar">
          <label className="form-label" htmlFor="statusFilter" style={{ marginBottom: 0 }}>
            Status:
          </label>
          <select
            id="statusFilter"
            className="form-control filter-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading && <div className="alert alert-info">Loading your parcels...</div>}
      {error && <div className="alert alert-error">{error}</div>}

      {!loading && !error && filteredParcels.length === 0 && (
        <div className="card">
          <p>
            {parcels.length === 0
              ? 'You have not booked any parcels yet.'
              : `No parcels match status "${statusFilter}".`}
          </p>
        </div>
      )}

      {!loading && filteredParcels.length > 0 && (
        <div className="parcels-grid">
          {filteredParcels.map((parcel) => (
            <ParcelCard
              key={parcel._id || parcel.trackingId}
              trackingId={parcel.trackingId}
              destinationCity={parcel.destinationCity}
              weightKg={parcel.weightKg}
              serviceType={parcel.serviceType}
              status={parcel.status}
              charge={parcel.charge}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export default MyParcelsPage;
