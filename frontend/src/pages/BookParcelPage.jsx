import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../api/client';
import { useAuth } from '../context/useAuth';

function BookParcelPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [hubs, setHubs] = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('1');
  const [serviceType, setServiceType] = useState('standard');

  const [submitting, setSubmitting] = useState(false);
  const [bookedParcel, setBookedParcel] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    async function fetchHubs() {
      setHubsLoading(true);
      try {
        const { data } = await apiClient.get('/hubs');
        if (!cancelled) {
          const list = data.hubs || [];
          setHubs(list);
          const firstOperational = list.find((h) => h.isOperational) || list[0];
          if (firstOperational) {
            setOriginHubId(firstOperational._id);
          }
        }
      } catch {
        if (!cancelled) {
          setError('Unable to load origin hubs. Please try again.');
        }
      } finally {
        if (!cancelled) {
          setHubsLoading(false);
        }
      }
    }

    fetchHubs();
    return () => {
      cancelled = true;
    };
  }, []);

  // Derived directly during render (not stored in separate state)
  const parsedWeight = Number(weightKg);
  const estimatedCharge =
    parsedWeight > 0
      ? Math.round((50 + 20 * parsedWeight) * (serviceType === 'express' ? 1.5 : 1))
      : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBookedParcel(null);

    if (!originHubId) {
      setError('Please select an origin hub.');
      return;
    }
    if (!destinationCity.trim()) {
      setError('Destination city is required.');
      return;
    }
    if (!Number.isFinite(parsedWeight) || parsedWeight < 0.1 || parsedWeight > 30) {
      setError('Weight must be between 0.1 and 30 kg.');
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await apiClient.post(
        '/parcels',
        {
          originHubId,
          destinationCity: destinationCity.trim(),
          weightKg: parsedWeight,
          serviceType,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setBookedParcel(data.parcel);
      setDestinationCity('');
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setError(err.response?.data?.message || 'Failed to book parcel. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="card" style={{ maxWidth: '580px', margin: '0 auto' }}>
      <h1 className="page-title">Book a Parcel</h1>
      <p className="page-subtitle" style={{ marginBottom: '20px' }}>
        Enter shipment details to calculate the tariff and generate a tracking ID.
      </p>

      {error && <div className="alert alert-error">{error}</div>}
      {bookedParcel && (
        <div className="alert alert-success">
          Parcel booked successfully! Tracking ID:{' '}
          <strong>{bookedParcel.trackingId}</strong> (Charge: ₹{bookedParcel.charge})
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label" htmlFor="originHub">
            Origin Hub
          </label>
          <select
            id="originHub"
            className="form-control"
            value={originHubId}
            onChange={(e) => setOriginHubId(e.target.value)}
            disabled={hubsLoading}
            required
          >
            {hubsLoading ? (
              <option value="">Loading hubs...</option>
            ) : (
              hubs.map((hub) => (
                <option key={hub._id} value={hub._id}>
                  {hub.name} ({hub.city}){hub.isOperational ? '' : ' — Inactive'}
                </option>
              ))
            )}
          </select>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="destinationCity">
            Destination City
          </label>
          <input
            id="destinationCity"
            type="text"
            className="form-control"
            value={destinationCity}
            onChange={(e) => setDestinationCity(e.target.value)}
            placeholder="e.g. Rajkot"
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="weightKg">
            Weight (kg)
          </label>
          <input
            id="weightKg"
            type="number"
            step="0.1"
            min="0.1"
            max="30"
            className="form-control"
            value={weightKg}
            onChange={(e) => setWeightKg(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="serviceType">
            Service Type
          </label>
          <select
            id="serviceType"
            className="form-control"
            value={serviceType}
            onChange={(e) => setServiceType(e.target.value)}
          >
            <option value="standard">Standard</option>
            <option value="express">Express (1.5x speed tariff)</option>
          </select>
        </div>

        <div className="estimate-box">Estimated charge: ₹{estimatedCharge}</div>

        <button
          type="submit"
          className="btn btn-primary"
          style={{ width: '100%' }}
          disabled={submitting || hubsLoading}
        >
          {submitting ? 'Booking parcel...' : 'Confirm Booking'}
        </button>
      </form>
    </section>
  );
}

export default BookParcelPage;
