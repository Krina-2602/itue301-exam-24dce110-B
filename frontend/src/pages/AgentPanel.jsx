function AgentPanel() {
  return (
    <section className="card">
      <h1 className="page-title">Agent Operations Panel</h1>
      <p className="page-subtitle" style={{ marginTop: '8px' }}>
        Authorized delivery agents can manage parcel status transitions and hub availability here.
      </p>
      <div className="alert alert-info" style={{ marginTop: '20px', marginBottom: 0 }}>
        Status update controls placeholder — parcel status progression follows:{' '}
        <strong>booked → in-transit → out-for-delivery → delivered</strong>.
      </div>
    </section>
  );
}

export default AgentPanel;
