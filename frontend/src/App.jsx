import { useEffect, useRef, useState } from 'react';
import './App.css';
import 'leaflet/dist/leaflet.css';
import MapView from './components/map/MapView.jsx';
import Sidebar from './components/sidebar/Sidebar.jsx';
import ConfirmPointModal from './components/modals/ConfirmPointModal.jsx';
import DetailModal from './components/modals/DetailModal.jsx';
import NavigationHud from './components/navigation/NavigationHud.jsx';
import LoadingScreen from './components/ui/LoadingScreen.jsx';
import { estimateTransitMinutes, getCompassDirection, getRouteDirection, getRouteNumber } from './utils/routeHelpers.js';
import { createUserLocationIcon, userLocationIcon } from './utils/mapIcons.js';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';
const API_URL = API_BASE.replace(/\/$/, '').endsWith('/api') ? API_BASE.replace(/\/$/, '') : `${API_BASE.replace(/\/$/, '')}/api`;

function App() {
  const [stops, setStops] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [selectedRoute, setSelectedRoute] = useState(null);
  const [highlightedStopData, setHighlightedStopData] = useState(null);
  const [loading, setLoading] = useState(true);

  const [userLocation, setUserLocation] = useState(null);
  const [userHeading, setUserHeading] = useState(0);
  const [isTracking, setIsTracking] = useState(false);
  const watchIdRef = useRef(null);

  const [searchQueryA, setSearchQueryA] = useState('');
  const [searchQueryB, setSearchQueryB] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [nearbyStops, setNearbyStops] = useState([]);
  const [searching, setSearching] = useState(false);

  const [pointA, setPointA] = useState(null);
  const [pointB, setPointB] = useState(null);
  const [straightLine, setStraightLine] = useState(null);

  const [routePath, setRoutePath] = useState(null);
  const [routeInfo, setRouteInfo] = useState(null);
  const [transitRoutes, setTransitRoutes] = useState([]);
  const [selectedTransitRoute, setSelectedTransitRoute] = useState(null);
  const [searchingTransit, setSearchingTransit] = useState(false);
  const [transitionPoints, setTransitionPoints] = useState([]);

  const [flyToLocation, setFlyToLocation] = useState(null);
  const [detailView, setDetailView] = useState(null);
  const [clickMode, setClickMode] = useState('A');
  const [routeFilter, setRouteFilter] = useState('');
  const [pendingPoint, setPendingPoint] = useState(null);

  const [showStopsLayer, setShowStopsLayer] = useState(true);
  const [showRoutesLayer, setShowRoutesLayer] = useState(true);
  const [showTayTuuStops, setShowTayTuuStops] = useState(true);
  const [baseLayer, setBaseLayer] = useState('osm');
  const [layerMenuOpen, setLayerMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('directions');

  const [isNavigating, setIsNavigating] = useState(false);
  const [navSteps, setNavSteps] = useState([]);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);

  const osrmCache = useRef(new Map());

  const getFilteredRoutes = () => {
    let filtered = routes;
    if (routeFilter.trim()) {
      const search = routeFilter.toLowerCase();
      filtered = routes.filter((route) => getRouteNumber(route.route_id).toLowerCase().includes(search));
    }
    const grouped = {};
    filtered.forEach((route) => {
      const num = getRouteNumber(route.route_id);
      if (!grouped[num]) grouped[num] = [];
      grouped[num].push(route);
    });
    return grouped;
  };

  useEffect(() => {
    Promise.all([
      fetch(`${API_URL}/stops?limit=500`).then((r) => r.json()),
      fetch(`${API_URL}/routes`).then((r) => r.json()),
    ])
      .then(([stopsData, routesData]) => {
        setStops(stopsData || []);
        setRoutes(routesData || []);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Error loading data:', err);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, []);

  const findNearbyStops = async (lat, lng, limit = 5) => {
    try {
      const response = await fetch(`${API_URL}/stops/nearby/${lat}/${lng}?limit=${limit}`);
      const data = await response.json();
      const uniqueStops = [];
      const seenPositions = new Set();
      for (const stop of data || []) {
        const posKey = `${parseFloat(stop.stop_lat).toFixed(5)},${parseFloat(stop.stop_lon).toFixed(5)}`;
        if (!seenPositions.has(posKey)) {
          seenPositions.add(posKey);
          uniqueStops.push(stop);
        }
      }
      setNearbyStops(uniqueStops);
    } catch (err) {
      console.error('Error finding nearby stops:', err);
    }
  };

  const calculateBearing = (lat1, lng1, lat2, lng2) => {
    const toRad = (deg) => (deg * Math.PI) / 180;
    const toDeg = (rad) => (rad * 180) / Math.PI;
    const dLng = toRad(lng2 - lng1);
    const lat1Rad = toRad(lat1);
    const lat2Rad = toRad(lat2);
    const y = Math.sin(dLng) * Math.cos(lat2Rad);
    const x = Math.cos(lat1Rad) * Math.sin(lat2Rad) - Math.sin(lat1Rad) * Math.cos(lat2Rad) * Math.cos(dLng);
    const bearing = toDeg(Math.atan2(y, x));
    return (bearing + 360) % 360;
  };

  // --- BẮT ĐẦU VÙNG SỬA LOGIC ĐỊNH VỊ ---
  const startTracking = () => {
    if (!navigator.geolocation) return alert('Trình duyệt không hỗ trợ Geolocation.');
    if (isTracking) return stopTracking();
    
    setIsTracking(true);
    let lastPosition = null;

    // Dọn dẹp luồng watch cũ nếu có để tránh trùng lặp
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
    }

    watchIdRef.current = navigator.geolocation.watchPosition(
      (position) => {
        const pos = { lat: position.coords.latitude, lng: position.coords.longitude };
        if (lastPosition && position.coords.speed > 0.5) {
          setUserHeading(calculateBearing(lastPosition.lat, lastPosition.lng, pos.lat, pos.lng));
        }
        setUserLocation(pos);
        if (!lastPosition) {
          setFlyToLocation({ location: pos, zoom: 17 });
          findNearbyStops(pos.lat, pos.lng);
        }
        lastPosition = pos;
      },
      (error) => {
        setIsTracking(false);
        setUserLocation(null);
        alert('Không thể lấy vị trí hiện tại, chi tiết lỗi: ' + error.message);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  const stopTracking = () => {
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setIsTracking(false);
    setUserLocation(null); // Xóa marker định vị khỏi bản đồ khi đã tắt tính năng
  };

  const getCurrentLocation = () => {
    if (!navigator.geolocation) return alert('Trình duyệt không hỗ trợ.');
    
    // Đồng bộ nút tĩnh với hệ thống tracking
    if (!isTracking) {
      startTracking();
    } else if (userLocation) {
      // Nếu đã tracking, chỉ cần focus lại camera về vị trí hiện tại
      setFlyToLocation({ location: userLocation, zoom: 17 });
    }
  };
  // --- KẾT THÚC VÙNG SỬA LOGIC ĐỊNH VỊ ---

  const setUserLocationAsPointA = () => {
    if (!userLocation) return;
    setPointA(userLocation);
    setSearchQueryA('📍 Vị trí của tôi');
    setClickMode('B');
    findNearbyStops(userLocation.lat, userLocation.lng);
  };

  const handleSearch = async (mode) => {
    const query = mode === 'A' ? searchQueryA : searchQueryB;
    if (!query.trim()) return;
    setSearching(true);
    setSearchResults([]);
    try {
      const response = await fetch(`${API_URL}/geocode?q=${encodeURIComponent(query + ', Hà Nội')}`);
      const data = await response.json();
      setSearchResults(data || []);
      if (!data || data.length === 0) alert('Không tìm thấy kết quả. Thử từ khóa khác!');
    } catch (err) {
      console.error('Error searching:', err);
      alert('Lỗi khi tìm kiếm. Vui lòng thử lại!');
    } finally {
      setSearching(false);
    }
  };

  const selectSearchResult = (result) => {
    const pos = { lat: parseFloat(result.lat), lng: parseFloat(result.lon) };
    if (clickMode === 'A') {
      setPointA(pos);
      setSearchQueryA(result.display_name);
      findNearbyStops(pos.lat, pos.lng);
    } else {
      setPointB(pos);
      setSearchQueryB(result.display_name);
      if (pointA) setStraightLine([[pointA.lat, pointA.lng], [pos.lat, pos.lng]]);
    }
    setFlyToLocation({ location: pos, zoom: 16 });
    setSearchResults([]);
  };

  const swapPoints = () => {
    const tempPoint = pointA;
    setPointA(pointB);
    setPointB(tempPoint);
    const tempText = searchQueryA;
    setSearchQueryA(searchQueryB);
    setSearchQueryB(tempText);
    setClickMode(clickMode === 'A' ? 'B' : 'A');
  };

  const handleMapClick = async (latlng) => setPendingPoint({ latlng, mode: clickMode });

  const confirmPoint = async () => {
    if (!pendingPoint) return;
    const { latlng, mode } = pendingPoint;
    const coordsText = `Tọa độ: ${latlng.lat.toFixed(4)}, ${latlng.lng.toFixed(4)}`;
    if (mode === 'A') {
      setPointA(latlng);
      setSearchQueryA(coordsText);
      findNearbyStops(latlng.lat, latlng.lng);
    } else {
      setPointB(latlng);
      setSearchQueryB(coordsText);
      if (pointA) setStraightLine([[pointA.lat, pointA.lng], [latlng.lat, latlng.lng]]);
    }
    setPendingPoint(null);
  };

  const cancelPoint = () => setPendingPoint(null);

  const findRoute = async () => {
    if (!pointA || !pointB) return alert('Vui lòng chọn điểm A và điểm B');
    setStraightLine(null);
    try {
      const response = await fetch(`${API_URL}/route/${pointA.lat}/${pointA.lng}/${pointB.lat}/${pointB.lng}`);
      const data = await response.json();
      if (data.routes && data.routes.length > 0) {
        const route = data.routes[0];
        const coords = route.geometry.coordinates.map((c) => [c[1], c[0]]);
        setRoutePath(coords);
        setRouteInfo({ distance: (route.distance / 1000).toFixed(2) + ' km', duration: Math.round(route.duration / 60) + ' phút' });
      }
    } catch (err) {
      alert('Không thể tìm đường đi');
    }
  };

  const findTransitRoute = async () => {
    if (!pointA || !pointB) return alert('Vui lòng chọn điểm A và điểm B');
    setSearchingTransit(true);
    setTransitRoutes([]);
    setSelectedTransitRoute(null);
    setRoutePath(null);
    setRouteInfo(null);
    setStraightLine(null);
    setTransitionPoints([]);
    try {
      const response = await fetch(`${API_URL}/transit-route/${pointA.lat}/${pointA.lng}/${pointB.lat}/${pointB.lng}`);
      const data = await response.json();
      if (data.routes && data.routes.length > 0) {
        setTransitRoutes(data.routes.slice(0, 3));
      } else {
        alert(data.message || 'Không tìm thấy tuyến xe buýt phù hợp.');
      }
    } catch (err) {
      alert('Lỗi khi tìm tuyến xe buýt.');
    } finally {
      setSearchingTransit(false);
    }
  };

  const fetchOsrmRoute = async (from, to) => {
    const key = `${from.lat},${from.lng}->${to.lat},${to.lng}`;
    if (osrmCache.current.has(key)) return osrmCache.current.get(key);
    const response = await fetch(`${API_URL}/route/${from.lat}/${from.lng}/${to.lat}/${to.lng}`);
    const data = await response.json();
    osrmCache.current.set(key, data);
    return data;
  };

  const selectTransitRoute = async (route) => {
    setSelectedTransitRoute(route);
    const allPaths = [];
    const transitions = [];
    if (!route.legs || route.legs.length === 0) return;

    for (let i = 0; i < route.legs.length; i++) {
      const leg = route.legs[i];
      const prevLeg = i > 0 ? route.legs[i - 1] : null;

      if (prevLeg) {
        if (prevLeg.type === "walk" && leg.type === "bus") {
          const matchBoarding = String(leg.routeNumber).match(/(\d+[A-Z]?)/);
          const routeBoarding = matchBoarding ? matchBoarding[1] : leg.routeNumber;
          const boardingLabel = (
            <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "15px", fontWeight: "bold", color: "#4b5563", padding: "2px 4px" }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="#9ca3af">
                <path d="M4 16c0 .88.39 1.67 1 2.22V20c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h8v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1.78c.61-.55 1-1.34 1-2.22V6c0-3.5-3.58-4-8-4s-8 .5-8 4v10zm3.5 1c-.83 0-1.5-.67-1.5-1.5S6.67 14 7.5 14s1.5.67 1.5 1.5S8.33 17 7.5 17zm9 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zm-10-8V6h11v4H6.5z"/>
              </svg>
              <span>Lên xe {routeBoarding}</span>
            </div>
          );
          transitions.push({ position: [leg.from.lat, leg.from.lon], type: "boarding", label: boardingLabel });
        } else if (prevLeg.type === "bus" && leg.type === "walk") {
          const matchAlighting = String(prevLeg.routeNumber).match(/(\d+[A-Z]?)/);
          const routeAlighting = matchAlighting ? matchAlighting[1] : prevLeg.routeNumber;
          const alightingLabel = (
            <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "15px", fontWeight: "bold", color: "#4b5563", padding: "2px 4px" }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="#9ca3af">
                <path d="M4 16c0 .88.39 1.67 1 2.22V20c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h8v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1.78c.61-.55 1-1.34 1-2.22V6c0-3.5-3.58-4-8-4s-8 .5-8 4v10zm3.5 1c-.83 0-1.5-.67-1.5-1.5S6.67 14 7.5 14s1.5.67 1.5 1.5S8.33 17 7.5 17zm9 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zm-10-8V6h11v4H6.5z"/>
              </svg>
              <span>Xuống xe {routeAlighting}</span>
            </div>
          );
          transitions.push({ position: [prevLeg.to.lat, prevLeg.to.lon], type: "alighting", label: alightingLabel });
        } else if (prevLeg.type === "bus" && leg.type === "transfer") {
          let nextBusLeg = null;
          for (let j = i + 1; j < route.legs.length; j++) {
            if (route.legs[j].type === "bus") {
              nextBusLeg = route.legs[j];
              break;
            }
          }

          if (nextBusLeg) {
            const match1 = String(prevLeg.routeNumber).match(/(\d+[A-Z]?)/);
            const route1 = match1 ? match1[1] : prevLeg.routeNumber;
            const match2 = String(nextBusLeg.routeNumber).match(/(\d+[A-Z]?)/);
            const route2 = match2 ? match2[1] : nextBusLeg.routeNumber;

            const transferLabel = (
              <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "15px", fontWeight: "bold", color: "#4b5563", padding: "2px 4px" }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="#9ca3af">
                  <path d="M4 16c0 .88.39 1.67 1 2.22V20c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h8v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1.78c.61-.55 1-1.34 1-2.22V6c0-3.5-3.58-4-8-4s-8 .5-8 4v10zm3.5 1c-.83 0-1.5-.67-1.5-1.5S6.67 14 7.5 14s1.5.67 1.5 1.5S8.33 17 7.5 17zm9 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zm-10-8V6h11v4H6.5z"/>
                </svg>
                <span>{route1}</span>
                <span style={{ color: "#9ca3af", fontSize: "18px", paddingBottom: "2px" }}>›</span>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="#9ca3af">
                  <path d="M4 16c0 .88.39 1.67 1 2.22V20c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h8v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1.78c.61-.55 1-1.34 1-2.22V6c0-3.5-3.58-4-8-4s-8 .5-8 4v10zm3.5 1c-.83 0-1.5-.67-1.5-1.5S6.67 14 7.5 14s1.5.67 1.5 1.5S8.33 17 7.5 17zm9 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zm-10-8V6h11v4H6.5z"/>
                </svg>
                <span>{route2}</span>
              </div>
            );

            transitions.push({ position: [leg.from.lat, leg.from.lon], type: "transfer", label: transferLabel });
          } else {
            transitions.push({ position: [leg.from.lat, leg.from.lon], type: "transfer", label: "🔄 Chuyển tuyến" });
          }
        }
      }

      if (leg.type === "transfer") {
        allPaths.push({ type: "walk", coords: [[leg.from.lat, leg.from.lon], [leg.to.lat, leg.to.lon]] });
        continue;
      }

      if (leg.type === "walk") {
        const walkDist =
          Math.sqrt(
            Math.pow((leg.to.lat - leg.from.lat) * 111, 2) +
              Math.pow((leg.to.lon - leg.from.lon) * 111 * Math.cos((leg.from.lat * Math.PI) / 180), 2)
          ) * 1000;
        if (walkDist <= 150) {
          allPaths.push({ type: "walk", coords: [[leg.from.lat, leg.from.lon], [leg.to.lat, leg.to.lon]] });
        } else {
          try {
            const data = await fetchOsrmRoute({ lat: leg.from.lat, lng: leg.from.lon }, { lat: leg.to.lat, lng: leg.to.lon });
            if (data.routes && data.routes[0]) {
              allPaths.push({ type: "walk", coords: data.routes[0].geometry.coordinates.map((c) => [c[1], c[0]]) });
            }
          } catch {
            allPaths.push({ type: "walk", coords: [[leg.from.lat, leg.from.lon], [leg.to.lat, leg.to.lon]] });
          }
        }
      } else if (leg.type === "bus") {
        try {
          const data = await fetchOsrmRoute({ lat: leg.from.lat, lng: leg.from.lon }, { lat: leg.to.lat, lng: leg.to.lon });
          if (data.routes && data.routes[0]) {
            allPaths.push({ type: "bus", coords: data.routes[0].geometry.coordinates.map((c) => [c[1], c[0]]), routeNumber: leg.routeNumber });
          }
        } catch {
          allPaths.push({ type: "bus", coords: [[leg.from.lat, leg.from.lon], [leg.to.lat, leg.to.lon]], routeNumber: leg.routeNumber });
        }
      }
    }
    const generatedSteps = [];
    route.legs.forEach((leg) => {
      const pos = [leg.from.lat, leg.from.lon];
      if (leg.type === 'walk') generatedSteps.push({ icon: '🚶', text: 'Đi bộ', position: pos });
      else if (leg.type === 'bus') {
        const match = String(leg.routeNumber).match(/(\d+[A-Z]?)/);
        const rNum = match ? match[1] : leg.routeNumber;
        generatedSteps.push({ icon: '🚌', text: `Lên xe ${rNum}`, position: pos });
      }
    });
    setNavSteps(generatedSteps);
    setRoutePath(allPaths);
    setTransitionPoints(transitions);
  };

  const startNavigation = () => {
    setIsNavigating(true);
    setCurrentStepIndex(0);
    if (!isTracking) startTracking();
    if (pointA) setFlyToLocation({ location: pointA, zoom: 18 });
    else if (userLocation) setFlyToLocation({ location: userLocation, zoom: 18 });
  };

  const stopNavigation = () => {
    setIsNavigating(false);
    if (pointA) setFlyToLocation({ location: pointA, zoom: 14 });
  };

  const moveNavStep = (nextIndex) => {
    if (nextIndex < 0 || nextIndex >= navSteps.length) return;
    setCurrentStepIndex(nextIndex);
    if (navSteps[nextIndex]?.position) {
      setFlyToLocation({ location: { lat: navSteps[nextIndex].position[0], lng: navSteps[nextIndex].position[1] }, zoom: 18 });
    }
  };

  const handleStopClick = (stop) => {
    setHighlightedStopData(stop);
    setFlyToLocation({ location: { lat: parseFloat(stop.stop_lat), lng: parseFloat(stop.stop_lon) }, zoom: 18 });
    setTimeout(() => setHighlightedStopData(null), 10000);
  };

  const handleStopDoubleClick = async (stop) => {
    try {
      const response = await fetch(`${API_URL}/stops/${stop.stop_id}`);
      const data = await response.json();
      setDetailView({ type: 'stop', data });
    } catch (err) {
      console.error(err);
    }
  };

  const handleRouteSelect = async (routeId) => {
    try {
      const response = await fetch(`${API_URL}/routes/${routeId}`);
      const data = await response.json();
      setSelectedRoute(data);
      if (data.stops && data.stops.length > 0) {
        const bounds = data.stops.map((s) => [parseFloat(s.stop_lat), parseFloat(s.stop_lon)]);
        setFlyToLocation({ location: bounds[0], zoom: 13 });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleRouteDoubleClick = async (route) => {
    try {
      const response = await fetch(`${API_URL}/routes/${route.route_id}`);
      const data = await response.json();
      setDetailView({ type: 'route', data, onFlyToStop: (s) => setFlyToLocation({ location: { lat: s.stop_lat, lng: s.stop_lon }, zoom: 17 }) });
    } catch (err) {
      console.error(err);
    }
  };

  const clearPaths = () => {
    setRoutePath(null);
    setStraightLine(null);
    setRouteInfo(null);
    setTransitRoutes([]);
    setSelectedTransitRoute(null);
    setTransitionPoints([]);
  };

  const handleSetHighlightedStopAsPointB = () => {
    if (!highlightedStopData) return;
    setPointB({ lat: parseFloat(highlightedStopData.stop_lat), lng: parseFloat(highlightedStopData.stop_lon) });
    setSearchQueryB(highlightedStopData.stop_name || highlightedStopData.stop_id);
    if (pointA) setStraightLine([[pointA.lat, pointA.lng], [parseFloat(highlightedStopData.stop_lat), parseFloat(highlightedStopData.stop_lon)]]);
  };

  const routeSearchProps = {
    selectedRoute,
    routeFilter,
    setRouteFilter,
    getFilteredRoutes,
    getRouteNumber,
    getRouteDirection,
    handleRouteSelect,
    handleRouteDoubleClick,
    setSelectedRoute,
  };

  const directionsProps = {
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
  };

  if (loading) return <LoadingScreen text="Đang tải hệ thống..." />;

  return (
    <div className="modern-app">
      <MapView
        baseLayer={baseLayer}
        showRoutesLayer={showRoutesLayer}
        showStopsLayer={showStopsLayer}
        showTayTuuStops={showTayTuuStops}
        userLocation={userLocation}
        userHeading={userHeading}
        isTracking={isTracking}
        highlightedStopData={highlightedStopData}
        selectedRoute={selectedRoute}
        pointA={pointA}
        pointB={pointB}
        straightLine={straightLine}
        routePath={routePath}
        transitionPoints={transitionPoints}
        flyToLocation={flyToLocation}
        onMapClick={handleMapClick}
        onToggleTracking={startTracking}
        onSetUserLocationAsPointA={setUserLocationAsPointA}
        onSetHighlightedStopAsPointB={handleSetHighlightedStopAsPointB}
        onFlyToStop={(stop) => setFlyToLocation({ location: { lat: stop.stop_lat, lng: stop.stop_lon }, zoom: 17 })}
        getCompassDirection={getCompassDirection}
        
        onToggleRoutesLayer={() => setShowRoutesLayer(!showRoutesLayer)}
        onToggleStopsLayer={() => setShowStopsLayer(!showStopsLayer)}
        onToggleTayTuuStops={() => setShowTayTuuStops(!showTayTuuStops)}
      />

      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        directionsProps={directionsProps}
        routeSearchProps={routeSearchProps}
        hidden={isNavigating}
      />

      {/* NÚT CHUYỂN LAYER BẢN ĐỒ / ĐỊA HÌNH / VỆ TINH */}
      <div className="layer-toggle-modern" style={{ display: isNavigating ? 'none' : 'flex' }}>
        <button 
          className={`layer-btn-modern ${baseLayer === 'osm' ? 'active' : ''}`} 
          onClick={() => setBaseLayer('osm')}
        >
          <span className="layer-dot"></span> Bản đồ
        </button>
        
        <button 
          className={`layer-btn-modern ${baseLayer === 'satellite' ? 'active' : ''}`} 
          onClick={() => setBaseLayer('satellite')}
        >
          <span className="layer-dot"></span> Vệ tinh
        </button>

        <button 
          className={`layer-btn-modern ${baseLayer === 'topo' ? 'active' : ''}`} 
          onClick={() => setBaseLayer('topo')}
        >
          <span className="layer-dot"></span> Địa hình
        </button>
      </div>

      <ConfirmPointModal pendingPoint={pendingPoint} onCancel={cancelPoint} onConfirm={confirmPoint} />

      <DetailModal
        detailView={detailView}
        onClose={() => setDetailView(null)}
        onSetPointBFromStop={(data) => {
          setPointB({ lat: parseFloat(data.stop_lat), lng: parseFloat(data.stop_lon) });
          setSearchQueryB(data.stop_name || data.stop_id);
          if (pointA) setStraightLine([[pointA.lat, pointA.lng], [parseFloat(data.stop_lat), parseFloat(data.stop_lon)]]);
          setDetailView(null);
        }}
        onSelectRoute={(data) => { setSelectedRoute(data); setDetailView(null); }}
      />

      <NavigationHud
        isNavigating={isNavigating}
        navSteps={navSteps}
        currentStepIndex={currentStepIndex}
        onPrevious={() => moveNavStep(currentStepIndex - 1)}
        onNext={() => moveNavStep(currentStepIndex + 1)}
        onStop={stopNavigation}
      />
    </div>
  );
}

export default App;