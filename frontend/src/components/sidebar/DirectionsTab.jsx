export default function DirectionsTab({
  isTracking,
  startTracking,
  userLocation,
  setUserLocationAsPointA,
  searchQueryA,
  setSearchQueryA,
  searchQueryB,
  setSearchQueryB,
  clickMode,
  setClickMode,
  handleSearch,
  searching,
  searchResults,
  selectSearchResult,
  swapPoints,
  pointA,
  pointB,
  searchingTransit,
  findTransitRoute,
  findRoute,
  routePath,
  transitRoutes,
  clearPaths,
  routeInfo,
  selectedTransitRoute,
  isNavigating,
  startNavigation,
  estimateTransitMinutes,
  getRouteNumber,
  nearbyStops,
  handleStopClick,
  selectTransitRoute,
}) {
  return (
    <>
      <div style={{ marginBottom: '15px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <button className={`tracking-btn ${isTracking ? 'active' : ''}`} type="button" onClick={startTracking}>
          {isTracking ? (
            <>📡 Đang theo dõi GPS...</>
          ) : (
            <>
            <svg viewBox="0 0 64 64" width="18" height="18" fill="currentColor">
              <path d="M32 26a6 6 0 1 1 0 12 6 6 0 1 1 0-12z M32 8a24 24 0 1 1 0 48 24 24 0 1 1 0-48z M32 12a20 20 0 1 0 0 40 20 20 0 1 0 0-40z M30 0h4v16h-4z M30 48h4v16h-4z M0 30h16v4H0z M48 30h16v4H48z"/>
            </svg>

          

           Vị trí của tôi (Bật/Tắt Tracking)</>
          )}
        </button>

        {(isTracking && userLocation) && (
          <button className="set-start-btn" type="button" onClick={setUserLocationAsPointA}>
            🎯 Dùng vị trí này làm điểm xuất phát
          </button>
        )}
      </div>

      <div className="modern-route-inputs">
        <div className="mri-icons">
          <div className="pin start-pin"></div>
          <div className="mri-dotted-line"></div>
          <div className="pin end-pin">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
            </svg>
          </div>
        </div>

        <div className="mri-inputs">
          <div className={`mri-input-row ${clickMode === 'A' ? 'focused' : ''}`}>
            <input
              type="text"
              placeholder="Chọn điểm đi..."
              value={searchQueryA}
              onChange={(e) => setSearchQueryA(e.target.value)}
              onFocus={() => setClickMode('A')}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch('A')}
            />
          </div>
          <div className="mri-divider"></div>
          <div className={`mri-input-row ${clickMode === 'B' ? 'focused' : ''}`}>
            <input
              type="text"
              placeholder="Chọn điểm đến..."
              value={searchQueryB}
              onChange={(e) => setSearchQueryB(e.target.value)}
              onFocus={() => setClickMode('B')}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch('B')}
            />
          </div>
        </div>

        <button className="mri-swap-btn" onClick={swapPoints} title="Đảo chiều">
          <img src="/transfer.png" alt="Đảo chiều" width="18" height="18" style={{ display: 'block', filter: 'brightness(0) invert(1)', transform: 'rotate(90deg)' }} />
        </button>
      </div>

      {searching && <div className="search-status">⏳ Đang tìm kiếm...</div>}

      {searchResults.length > 0 && (
        <div className="search-results-pop">
          {searchResults.map((res, i) => (
            <div key={i} className="res-item" onClick={() => selectSearchResult(res)}>
              📍 {res.display_name}
            </div>
          ))}
        </div>
      )}

      <div className="route-actions">
        <button className="primary-btn" onClick={findTransitRoute} disabled={!pointA || !pointB || searchingTransit}>
          {searchingTransit ? 'Đang tìm tuyến...' : '🚌 Tìm xe buýt'}
        </button>
        <button className="secondary-btn" onClick={findRoute} disabled={!pointA || !pointB}>🏍️ Xe cá nhân</button>
        {(routePath || transitRoutes.length > 0) && <button className="clear-btn" onClick={clearPaths}>Xóa lộ trình</button>}
      </div>

      {routeInfo && (
        <div className="route-summary card">
          <span>📏 {routeInfo.distance}</span>
          <span>⏳ {routeInfo.duration}</span>
        </div>
      )}

      {transitRoutes.length > 0 && (
        <div className="transit-list">
          <h4 className="sec-title">Gợi ý lộ trình</h4>
          {transitRoutes.sort((a, b) => estimateTransitMinutes(a) - estimateTransitMinutes(b)).map((route, idx) => {
            const estMin = estimateTransitMinutes(route);
            const busLegs = route.legs.filter((l) => l.type === 'bus');
            return (
              <div key={idx} className={`transit-card ${selectedTransitRoute === route ? 'selected' : ''}`} onClick={() => selectTransitRoute(route)}>
                <div className="tc-header">
                  <span className="time">{estMin} phút</span>
                  <div className="badges" style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                    {busLegs.map((l, i) => {
                      const match = String(l.routeNumber).match(/(\d+[A-Z]?)/);
                      const displayRoute = match ? match[1] : l.routeNumber;
                      return (
                        <span key={i} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#4b5563', fontWeight: 'bold', fontSize: '16px' }}>
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="#9ca3af">
                              <path d="M4 16c0 .88.39 1.67 1 2.22V20c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h8v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1.78c.61-.55 1-1.34 1-2.22V6c0-3.5-3.58-4-8-4s-8 .5-8 4v10zm3.5 1c-.83 0-1.5-.67-1.5-1.5S6.67 14 7.5 14s1.5.67 1.5 1.5S8.33 17 7.5 17zm9 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zm-10-8V6h11v4H6.5z"/>
                            </svg>
                            <span>{displayRoute}</span>
                          </div>
                          {i < busLegs.length - 1 && <span style={{ color: '#9ca3af', fontSize: '18px', fontWeight: 'bold', paddingBottom: '2px' }}>›</span>}
                        </span>
                      );
                    })}
                  </div>
                </div>
                <div className="tc-summary">Đi bộ: {((route.walkToStop + route.walkFromStop) * 1000).toFixed(0)}m • Đổi tuyến xe: {route.transfers} lần</div>
              </div>
            );
          })}

          {selectedTransitRoute && !isNavigating && (
            <button className="btn-start-nav" onClick={startNavigation} style={{ marginTop: '15px' }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" style={{ verticalAlign: "middle", marginRight: "8px" }}>
                  <path d="M12 2L4.5 20.29l.71.71L12 18l6.79 3 .71-.71z" />
                </svg>
              Bắt đầu chuyến đi
            </button>
          )}
        </div>
      )}

      {nearbyStops.length > 0 && (
        <div className="nearby-list">
          <h4 className="sec-title">Trạm gần bạn</h4>
          {nearbyStops.map((stop) => {
            let displayName = stop.stop_name;
            if (!displayName || displayName.includes('STOP_') || displayName.includes('n/a')) {
              if (stop.stop_desc && stop.stop_desc !== 'n/a') {
                displayName = stop.stop_desc;
              } else {
                const shortCode = stop.stop_id ? stop.stop_id.split('_').pop() : '';
                displayName = `Trạm dừng ${shortCode}`;
              }
            }
            return (
              <div key={stop.stop_id} className="nearby-item" onClick={() => handleStopClick(stop)}>
                <span className="stop-name">{displayName}</span>
                <span className="dist">{stop.distance.toFixed(2)}km</span>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
