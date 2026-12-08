import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

function AgentPanel() {
  const { role } = useAuth();

  if (role !== 'agent') {
    return <Navigate to="/my-parcels" replace />;
  }

  return (
    <section className="card">
      <h1 className="page-title">Agent Operations Panel</h1>
      <p className="page-subtitle" style={{ marginTop: '8px' }}>
        Authorized delivery agents can manage parcel status transitions and hub availability here.
      </p>
      <div className="alert alert-info" style={{ marginTop: '20px', marginBottom: 0 }}>
        Status updates placeholder — use <code>PATCH /api/v1/parcels/:id/status</code> to advance
        shipments along <strong>booked → in-transit → out-for-delivery → delivered</strong> and{' '}
        <code>PATCH /api/v1/hubs/:id</code> to toggle hub operational availability.
      </div>
    </section>
  );
}

export default AgentPanel;
