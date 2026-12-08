import { useState } from 'react';
import ParcelCard from '../components/ParcelCard';

function MyParcelsPage() {
  const [parcels, setParcels] = useState([]);

  const handleCancel = (trackingId) => {
    setParcels((prev) =>
      prev.map((p) => (p.trackingId === trackingId ? { ...p, status: 'cancelled' } : p))
    );
  };

  return (
    <section>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Parcels</h1>
          <p className="page-subtitle">Track and manage your booked shipments.</p>
        </div>
      </div>

      {parcels.length === 0 ? (
        <div className="card">
          <p>No parcels booked yet. Connect to the backend in Task 2 to view live parcels.</p>
        </div>
      ) : (
        <div className="parcels-grid">
          {parcels.map((parcel) => (
            <ParcelCard
              key={parcel.trackingId}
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
