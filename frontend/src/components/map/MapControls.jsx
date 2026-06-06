import { useEffect, useRef } from 'react';
import { Marker, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';

export function WmsOverlay({ url, layers, zIndex = 400 }) {
  const map = useMap();

  useEffect(() => {
    const wms = L.tileLayer.wms(url, {
      layers,
      format: 'image/png',
      transparent: true,
      tiled: true,
      maxZoom: 22,
      format_options: 'dpi:180',
      env: 'size:8',
    });
    wms.setZIndex(zIndex);
    wms.addTo(map);

    return () => map.removeLayer(wms);
  }, [map, url, layers, zIndex]);

  return null;
}

export function AutoOpenMarker({ position, icon, children }) {
  const markerRef = useRef(null);

  useEffect(() => {
    if (markerRef.current) markerRef.current.openPopup();
  }, [position]);

  return (
    <Marker ref={markerRef} position={position} icon={icon}>
      {children}
    </Marker>
  );
}

export function MapClickHandler({ onMapClick, onZoomChange }) {
  const map = useMapEvents({
    click: (e) => onMapClick(e.latlng),
    zoomend: () => onZoomChange && onZoomChange(map.getZoom()),
  });
  return null;
}

export function FlyToLocation({ location, zoom }) {
  const map = useMap();
  useEffect(() => {
    if (location) map.flyTo(location, zoom || map.getZoom(), { duration: 1 });
  }, [location, zoom, map]);
  return null;
}

export function ZoomControl() {
  const map = useMap();
  const divRef = useRef(null);

  useEffect(() => {
    if (divRef.current) {
      L.DomEvent.disableClickPropagation(divRef.current);
      L.DomEvent.disableScrollPropagation(divRef.current);
    }
  }, []);

  return (
    <div ref={divRef} className="floating-ctrl zoom-ctrl">
      <button onClick={() => map.zoomIn()} title="Phóng to">+</button>
      <div className="divider"></div>
      <button onClick={() => map.zoomOut()} title="Thu nhỏ">−</button>
    </div>
  );
}

export function NavigationControl({ userLocation, isTracking, onToggleTracking }) {
  const map = useMap();
  const divRef = useRef(null);

  useEffect(() => {
    if (divRef.current) {
      L.DomEvent.disableClickPropagation(divRef.current);
      L.DomEvent.disableScrollPropagation(divRef.current);
    }
  }, []);

  const handleNavigation = () => {
    if (userLocation && !isTracking) {
      map.flyTo(userLocation, 18, { duration: 0.5 });
    }
    onToggleTracking();
  };

  return (
    <div ref={divRef} className="floating-ctrl nav-ctrl">
      <button onClick={handleNavigation} className={isTracking ? 'active' : ''} title="Theo dõi vị trí">
        <svg viewBox="0 0 24 24" width="20" height="20">
          {isTracking ? (
            <>
              <circle cx="12" cy="12" r="10" fill="#1a73e8" opacity="0.2"/>
              <circle cx="12" cy="12" r="6" fill="#1a73e8"/>
              <circle cx="12" cy="12" r="3" fill="#fff"/>
            </>
          ) : (
            <path d="M12 2L4.5 20.29l.71.71L12 18l6.79 3 .71-.71z" fill="currentColor"/>
          )}
        </svg>
      </button>
    </div>
  );
}