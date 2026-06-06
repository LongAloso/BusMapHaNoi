export default function RouteSearchTab({
  selectedRoute,
  routeFilter,
  setRouteFilter,
  getFilteredRoutes,
  getRouteNumber,
  getRouteDirection,
  handleRouteSelect,
  handleRouteDoubleClick,
  setSelectedRoute,
}) {
  return (
    <>
      {selectedRoute && (
        <div className="active-route-banner">
          <span>Đang xem tuyến số: <b>{getRouteNumber(selectedRoute.route_id)}</b></span>
          <button onClick={() => setSelectedRoute(null)}>✕</button>
        </div>
      )}

      <input
        className="route-filter-input"
        type="text"
        value={routeFilter}
        onChange={(e) => setRouteFilter(e.target.value)}
        placeholder="Tìm kiếm lộ trình xe bus (VD: 01, 32)..."
      />

      <div className="route-list-container">
        {Object.entries(getFilteredRoutes()).map(([num, variants]) => {
          const r = variants[0];
          const routeNum = getRouteNumber(r.route_id);
          let routeName = r.route_long_name;
          if (!routeName || routeName.includes('n/a')) routeName = `Lộ trình tuyến xe buýt số ${routeNum}`;

          return (
            <div key={num} className="modern-route-card">
              <div className="mrc-icon-wrapper">🚌</div>
              <div className="mrc-content">
                <div className="mrc-title">Tuyến số {routeNum}</div>
                <div className="mrc-desc">Bảo Yến Bus</div>
                <div className="mrc-meta">
                  <div className="mrc-meta-item">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="12" r="10"></circle>
                      <polyline points="12 6 12 12 16 14"></polyline>
                    </svg>
                    05:00 - 22:00</div>
                  <div className="mrc-meta-item">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="12" r="10"></circle>
                      <path d="M12 16v-8"></path>
                      <path d="M9.5 10.5h4a1.5 1.5 0 0 1 0 3h-3a1.5 1.5 0 0 0 0 3h4"></path>
                    </svg>
                    10,000 VNĐ</div>
                </div>
                <div className="mrc-directions">
                  {variants.map((v) => {
                    const isSelected = selectedRoute?.route_id === v.route_id;
                    return (
                      <button
                        key={v.route_id}
                        onClick={() => handleRouteSelect(v.route_id)}
                        onDoubleClick={() => handleRouteDoubleClick(v)}
                        className={`dir-btn ${isSelected ? 'active' : ''}`}
                        title="Click đúp để xem chi tiết trạm dừng"
                      >
                        {getRouteDirection(v.route_id)}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
