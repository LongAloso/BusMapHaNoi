import L from 'leaflet';

// Fix icon default for Leaflet in Vite
// (kept here so it is executed once when icons are imported)
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

export const busStopHighlightIcon = new L.Icon({
  iconUrl: 'data:image/svg+xml;base64,' + btoa(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="60" height="60">
      <ellipse cx="32" cy="58" rx="12" ry="3" fill="rgba(0,0,0,0.3)"/>
      <ellipse cx="32" cy="58" rx="20" ry="6" fill="none" stroke="#16a34a" stroke-width="2" opacity="0.7"/>
      <ellipse cx="32" cy="58" rx="28" ry="8" fill="none" stroke="#16a34a" stroke-width="1" stroke-dasharray="2 3" opacity="0.5"/>

      <rect x="30" y="48" width="4" height="10" rx="1" fill="#475569"/>

      <polygon points="32,4 56,28 32,52 8,28" fill="#16a34a" stroke="#ffffff" stroke-width="3"/>

      <rect x="22" y="18" width="20" height="18" rx="2" fill="#ffffff"/>
      <rect x="27" y="20" width="10" height="1.5" fill="#fde047"/>
      <rect x="24" y="22.5" width="16" height="7" rx="1" fill="#16a34a"/>
      <circle cx="26" cy="33" r="1.5" fill="#fde047"/>
      <circle cx="38" cy="33" r="1.5" fill="#fde047"/>
      <rect x="30" y="32.5" width="4" height="1" fill="#15803d"/>
      <rect x="23" y="36" width="3" height="2.5" rx="0.5" fill="#1e293b"/>
      <rect x="38" y="36" width="3" height="2.5" rx="0.5" fill="#1e293b"/>
    </svg>
  `),
  iconSize: [60, 60],
  // Điểm neo (Anchor) được đặt tại gốc cột mốc (x=32, y=58)
  iconAnchor: [30, 58], 
  // Cửa sổ thông tin (Popup) mở ra ngay trên đỉnh của hình kim cương
  popupAnchor: [0, -58], 
});

export const pointAIcon = new L.Icon({
  iconUrl: 'data:image/svg+xml;base64,' + btoa(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="36" height="36">
      <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" fill="#00966B" stroke="white" stroke-width="2"/>
      <text x="12" y="13" text-anchor="middle" fill="white" font-size="10" font-weight="bold">A</text>
    </svg>
  `),
  iconSize: [36, 36],
  iconAnchor: [18, 36],
  popupAnchor: [0, -36],
});

export const pointBIcon = new L.Icon({
  iconUrl: 'data:image/svg+xml;base64,' + btoa(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="36" height="36">
      <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" fill="#ef4444" stroke="white" stroke-width="2"/>
      <text x="12" y="13" text-anchor="middle" fill="white" font-size="10" font-weight="bold">B</text>
    </svg>
  `),
  iconSize: [36, 36],
  iconAnchor: [18, 36],
  popupAnchor: [0, -36],
});

export const userLocationIcon = new L.Icon({
  iconUrl: 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="32" height="32">
      <circle cx="16" cy="16" r="14" fill="#0ea5e9" opacity="0.15"/>
      <circle cx="16" cy="16" r="8" fill="#0ea5e9" opacity="0.3"/>
      <circle cx="16" cy="16" r="5" fill="#0ea5e9" stroke="white" stroke-width="2"/>
    </svg>
  `),
  iconSize: [32, 32],
  iconAnchor: [16, 16],
  popupAnchor: [0, -16],
});

export function createUserLocationIcon(heading) {
  const svgString = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="48" height="48">
      <g transform="translate(24, 24) rotate(${heading})">
        <circle cx="0" cy="0" r="16" fill="#1a73e8" opacity="0.2"/>
        <path d="M 0,-18 L -6,10 L 0,6 L 6,10 Z" fill="#1a73e8" stroke="white" stroke-width="2"/>
        <circle cx="0" cy="0" r="4" fill="white" stroke="#1a73e8" stroke-width="2"/>
      </g>
    </svg>
  `;
  return new L.Icon({
    iconUrl: 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgString),
    iconSize: [48, 48],
    iconAnchor: [24, 24],
    popupAnchor: [0, -24],
  });
}

export const boardingIcon = new L.Icon({
  iconUrl: 'data:image/svg+xml;base64,' + btoa(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="32" height="32">
      <circle cx="16" cy="16" r="15" fill="#10b981" stroke="white" stroke-width="2"/>
      <path d="M16 8 L16 22 M16 8 L11 13 M16 8 L21 13" stroke="white" stroke-width="2.5" stroke-linecap="round" fill="none"/>
    </svg>
  `),
  iconSize: [32, 32],
  iconAnchor: [16, 16],
  popupAnchor: [0, -16],
});

export const alightingIcon = new L.Icon({
  iconUrl: 'data:image/svg+xml;base64,' + btoa(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="32" height="32">
      <circle cx="16" cy="16" r="15" fill="#f59e0b" stroke="white" stroke-width="2"/>
      <path d="M16 24 L16 10 M16 24 L11 19 M16 24 L21 19" stroke="white" stroke-width="2.5" stroke-linecap="round" fill="none"/>
    </svg>
  `),
  iconSize: [32, 32],
  iconAnchor: [16, 16],
  popupAnchor: [0, -16],
});

export const transferIcon = new L.Icon({
  iconUrl: 'data:image/svg+xml;base64,' + btoa(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="32" height="32">
      <circle cx="16" cy="16" r="15" fill="#8b5cf6" stroke="white" stroke-width="2"/>
      <path d="M8 16 L24 16 M20 12 L24 16 L20 20" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    </svg>
  `),
  iconSize: [32, 32],
  iconAnchor: [16, 16],
  popupAnchor: [0, -16],
});
