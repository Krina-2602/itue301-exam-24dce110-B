import { useState } from 'react';

const SAMPLE_HUBS = [
  { _id: 'hub-amd', name: 'Ahmedabad Central Hub', city: 'Ahmedabad', isOperational: true },
  { _id: 'hub-srt', name: 'Surat South Hub', city: 'Surat', isOperational: true },
  { _id: 'hub-vdq', name: 'Vadodara Maintenance Hub', city: 'Vadodara', isOperational: false },
];

function BookParcelPage() {
  const [originHubId, setOriginHubId] = useState(SAMPLE_HUBS[0]._id);
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('1');
  const [serviceType, setServiceType] = useState('standard');
  const [bookedTrackingId, setBookedTrackingId] = useState('');
  const [error, setError] = useState('');

  // Derived directly during render (not stored in separate state)
  const parsedWeight = Number(weightKg);
  const estimatedCharge =
    parsedWeight > 0
      ? Math.round((50 + 20 * parsedWeight) * (serviceType === 'express' ? 1.5 : 1))
      : 0;

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!destinationCity.trim()) {
      setError('Destination city is required.');
      return;
    }
    if (!Number.isFinite(parsedWeight) || parsedWeight < 0.1 || parsedWeight > 30) {
      setError('Weight must be between 0.1 and 30 kg.');
      return;
    }

    setBookedTrackingId(`SP${Date.now()}`);
  };

  return (
    <section className="card" style={{ maxWidth: '580px', margin: '0 auto' }}>
      <h1 className="page-title">Book a Parcel</h1>
      <p className="page-subtitle" style={{ marginBottom: '20px' }}>
        Enter shipment details to calculate the tariff and generate a tracking ID.
      </p>

      {error && <div className="alert alert-error">{error}</div>}
      {bookedTrackingId && (
        <div className="alert alert-success">
          Parcel booked! Tracking ID: <strong>{bookedTrackingId}</strong>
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
          >
            {SAMPLE_HUBS.map((hub) => (
              <option key={hub._id} value={hub._id}>
                {hub.name} ({hub.city}){hub.isOperational ? '' : ' — Inactive'}
              </option>
            ))}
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

        <div className="estimate-box">
          Estimated charge: ₹{estimatedCharge}
        </div>

        <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
          Confirm Booking
        </button>
      </form>
    </section>
  );
}

export default BookParcelPage;
