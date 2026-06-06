import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import { AutoOpenMarker, FlyToLocation, MapClickHandler, NavigationControl, WmsOverlay, ZoomControl } from './MapControls.jsx';
import { boardingIcon, busStopHighlightIcon, createUserLocationIcon, alightingIcon, pointAIcon, pointBIcon, transferIcon, userLocationIcon } from '../../utils/mapIcons.js';

const GEO = {
  hanoi: 'http://localhost:8080/geoserver/hanoi_bus/wms',
  taytuu: 'http://localhost:8080/geoserver/gis_taytuu/wms',
};

export default function MapView({
  baseLayer,
  showRoutesLayer,
  showStopsLayer,
  showTayTuuStops,
  userLocation,
  userHeading,
  isTracking,
  highlightedStopData,
  selectedRoute,
  pointA,
  pointB,
  straightLine,
  routePath,
  transitionPoints,
  flyToLocation,
  onMapClick,
  onToggleTracking,
  onSetUserLocationAsPointA,
  onSetHighlightedStopAsPointB,
  onFlyToStop,
  getCompassDirection,
  // Thêm 3 props mới để nhận hàm xử lý click từ Component cha
  onToggleRoutesLayer, 
  onToggleStopsLayer,
  onToggleTayTuuStops
}) {
  return (
    <div className="map-bg" style={{ position: 'relative', width: '100%', height: '100vh' }}>
      
      {/* CỤM NÚT TẮT/BẬT LAYER GEOSERVER */}
      <div style={{ position: 'absolute', top: '20px', right: '15px', zIndex: 1000, display: 'flex', flexDirection: 'column', gap: '8px' }}>
      
        {/* Nút bật/tắt trạm Tây Tựu */}
        {onToggleTayTuuStops && (
          <button className="custom-action-btn" onClick={onToggleTayTuuStops} style={buttonStyle}>
            {showTayTuuStops ? '🚌 Trạm Bus' : '🚏 Trạm Bus'}
          </button>
        )}
        {/* {showTayTuuStops ? '🟢 Trạm Bus' : '🔴 Trạm Bus'} */}
      </div>

      <MapContainer center={[21.0285, 105.8542]} zoom={13} style={{ height: '100%', width: '100%' }} zoomControl={false}>
        {/* Render Bản đồ OSM mặc định */}
        {baseLayer === 'osm' && (
          <TileLayer 
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" 
          />
        )}
        
        {/* Render Bản đồ Địa hình (Topo) */}
        {baseLayer === 'topo' && (
          <TileLayer 
            url="https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png" 
            maxZoom={17}
            attribution="Map data: &copy; OpenStreetMap contributors, SRTM | Map style: &copy; OpenTopoMap (CC-BY-SA)"
          />
        )}

        {/* Giữ lại Vệ tinh (satellite) nếu dự án của bạn vẫn đang xài */}
        {baseLayer === 'satellite' && (
          <TileLayer 
            url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}" 
            maxZoom={19} 
          />
        )}

        <ZoomControl />
        <NavigationControl userLocation={userLocation} isTracking={isTracking} onToggleTracking={onToggleTracking} />

        {showRoutesLayer && <WmsOverlay url={GEO.hanoi} layers="hanoi_bus:v_route_lines" zIndex={450} />}
        {showStopsLayer && <WmsOverlay url={GEO.hanoi} layers="hanoi_bus:v_stops_geom" zIndex={500} />}
        {showTayTuuStops && <WmsOverlay url={GEO.taytuu} layers="gis_taytuu:bus_stop" zIndex={510} />}

        <MapClickHandler onMapClick={onMapClick} />
        {flyToLocation && <FlyToLocation location={flyToLocation.location} zoom={flyToLocation.zoom} />}

        {userLocation && (
          <Marker position={userLocation} icon={isTracking ? createUserLocationIcon(userHeading) : userLocationIcon}>
            <Popup className="modern-popup">
              <div className="popup-content">
                <strong>📍 Vị trí của tôi</strong>
                <p>{userLocation.lat.toFixed(5)}, {userLocation.lng.toFixed(5)}</p>
                {isTracking && <p className="heading-info">🧭 {Math.round(userHeading)}° {getCompassDirection(userHeading)}</p>}
                <button onClick={onSetUserLocationAsPointA} className="btn-set-point">Đặt làm điểm A</button>
              </div>
            </Popup>
          </Marker>
        )}

        {highlightedStopData && (
          <Marker position={[parseFloat(highlightedStopData.stop_lat), parseFloat(highlightedStopData.stop_lon)]} icon={busStopHighlightIcon} zIndexOffset={1000}>
            <Popup autoClose={false} closeOnClick={false} className="modern-popup">
              <div className="popup-content highlight">
                <span className="badge">⭐ TRẠM VỪA CHỌN</span>
                <strong>{highlightedStopData.stop_name || highlightedStopData.stop_id}</strong>
                <button onClick={onSetHighlightedStopAsPointB} className="btn-set-point b">Đặt làm điểm B</button>
              </div>
            </Popup>
          </Marker>
        )}

        {selectedRoute && selectedRoute.stops && (
          <Polyline positions={selectedRoute.stops.map((s) => [parseFloat(s.stop_lat), parseFloat(s.stop_lon)])} color="#2563eb" weight={5} opacity={0.8} />
        )}

        {pointA && <Marker position={pointA} icon={pointAIcon}><Popup><strong>Xuất phát (A)</strong></Popup></Marker>}
        {pointB && <Marker position={pointB} icon={pointBIcon}><Popup><strong>Điểm đến (B)</strong></Popup></Marker>}
        {straightLine && <Polyline positions={straightLine} color="#94a3b8" weight={3} opacity={0.6} dashArray="8, 8" />}

        {routePath && (
          <>
            {Array.isArray(routePath[0]) ? (
              <Polyline positions={routePath} color="#ef4444" weight={5} opacity={0.8} />
            ) : (
              <>
                {routePath.filter((p) => p.type === 'walk').map((path, idx) => (
                  <Polyline key={`walk-${idx}`} positions={path.coords} color="#64748b" weight={5} opacity={0.8} dashArray="5,5" />
                ))}
                {routePath.filter((p) => p.type === 'bus').map((path, idx) => (
                  <Polyline key={`bus-${idx}`} positions={path.coords} color="#3b82f6" weight={6} opacity={0.9} />
                ))}
              </>
            )}
          </>
        )}

        {transitionPoints.map((point, idx) => (
          <AutoOpenMarker key={idx} position={point.position} icon={point.type === 'boarding' ? boardingIcon : point.type === 'alighting' ? alightingIcon : transferIcon}>
            <Popup autoClose={false} closeOnClick={false}>{point.label}</Popup>
          </AutoOpenMarker>
        ))}
      </MapContainer>
    </div>
  );
}

// CSS nội tuyến cho các nút bấm trông hiện đại hơn
const buttonStyle = {
  padding: '11px 15px',
  backgroundColor: '#f6f4f4',
  color: '#334155', /* Đổi sang màu xám xanh cho đồng bộ */
  border: '1px solid transparent', /* Bỏ viền cứng, dùng shadow làm nổi bật */
  borderRadius: '10px', /* Bo góc tròn hơn cho match với nút map */
  boxShadow: '0 2px 6px rgba(0, 0, 0, 0.12)', /* Bóng đổ mềm và bồng bềnh hơn */
  cursor: 'pointer',
  fontSize: '14.5px', /* Tăng size chữ lên một chút cho dễ nhìn */
  fontWeight: '600',
  textAlign: 'left',
  transition: 'all 0.2s ease'
};