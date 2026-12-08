const STATUS_COLOR_MAP = {
  booked: { backgroundColor: '#dbeafe', color: '#1d4ed8', border: '1px solid #93c5fd' },
  'in-transit': { backgroundColor: '#ffedd5', color: '#c2410c', border: '1px solid #fdba74' },
  'out-for-delivery': { backgroundColor: '#f3e8ff', color: '#7e22ce', border: '1px solid #d8b4fe' },
  delivered: { backgroundColor: '#dcfce7', color: '#15803d', border: '1px solid #86efac' },
  cancelled: { backgroundColor: '#f3f4f6', color: '#4b5563', border: '1px solid #d1d5db' },
};

function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) {
  const badgeStyle = STATUS_COLOR_MAP[status] || STATUS_COLOR_MAP.cancelled;

  return (
    <article className="parcel-card">
      <div className="parcel-card-header">
        <span className="tracking-id">{trackingId}</span>
        <div className="badges-row">
          {serviceType === 'express' && <span className="express-tag">EXPRESS</span>}
          <span className="status-pill" style={badgeStyle}>
            {status}
          </span>
        </div>
      </div>

      <div className="parcel-details">
        <div>
          <span className="parcel-detail-label">Destination</span>
          <span className="parcel-detail-value">{destinationCity}</span>
        </div>
        <div>
          <span className="parcel-detail-label">Weight</span>
          <span className="parcel-detail-value">{weightKg} kg</span>
        </div>
        <div>
          <span className="parcel-detail-label">Service</span>
          <span className="parcel-detail-value" style={{ textTransform: 'capitalize' }}>
            {serviceType}
          </span>
        </div>
        <div>
          <span className="parcel-detail-label">Charge</span>
          <span className="parcel-detail-value">₹{charge}</span>
        </div>
      </div>

      <div className="parcel-card-footer">
        <span style={{ fontSize: '0.82rem', color: '#64748b' }}>
          Status: <strong>{status}</strong>
        </span>
        {status === 'booked' && typeof onCancel === 'function' && (
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => onCancel(trackingId)}
          >
            Cancel
          </button>
        )}
      </div>
    </article>
  );
}

export default ParcelCard;
