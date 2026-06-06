export function getCompassDirection(heading) {
  const directions = ['Bắc', 'Đông Bắc', 'Đông', 'Đông Nam', 'Nam', 'Tây Nam', 'Tây', 'Tây Bắc'];
  const index = Math.round(heading / 45) % 8;
  return directions[index];
}

export function estimateTransitMinutes(route) {
  const walkKm = (route.walkToStop || 0) + (route.walkFromStop || 0);
  const busKm = route.busDistance || 0;
  const transfers = route.transfers || 0;
  const min = walkKm * 12 + busKm * 4 + transfers * 6;
  return Math.max(1, Math.round(min));
}

export function getRouteNumber(routeId) {
  const match = String(routeId).match(/^(\d+[A-Z]?)/);
  return match ? match[1] : String(routeId);
}

export function getRouteDirection(routeId) {
  return String(routeId).endsWith('_1') ? 'Lượt đi' : 'Lượt về';
}
