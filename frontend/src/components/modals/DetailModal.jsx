export default function DetailModal({ detailView, onClose, onSetPointBFromStop, onSelectRoute }) {
  if (!detailView) return null;

  return (
    <div className="modern-overlay" onClick={onClose}>
      <div className="modern-dialog detail-dialog" onClick={(e) => e.stopPropagation()}>
        <button className="close-x" onClick={onClose}>✕</button>

        {detailView.type === 'stop' && (
          <>
            <h2>🚏 {detailView.data.stop_name}</h2>
            <div className="tags">
              {detailView.data.routes?.map((r) => <span key={r.route_id} className="tag">{r.route_short_name}</span>)}
            </div>
            <button className="btn-full" onClick={() => onSetPointBFromStop(detailView.data)}>Đặt làm điểm B</button>
          </>
        )}

        {detailView.type === 'route' && (
          <>
            <h2>🚍 Tuyến {detailView.data.route_short_name}</h2>
            <p className="desc">{detailView.data.route_long_name}</p>
            <div className="stop-flow">
              {detailView.data.stops?.map((s, i) => (
                <div key={i} className="sf-item" onClick={() => detailView.onFlyToStop?.(s)}>
                  <span className="dot"></span> {s.stop_name}
                </div>
              ))}
            </div>
            <button className="btn-full primary" onClick={() => onSelectRoute(detailView.data)}>Vẽ tuyến lên bản đồ</button>
          </>
        )}
      </div>
    </div>
  );
}
