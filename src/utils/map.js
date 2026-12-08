/** Link to OpenStreetMap for a point (opens in a new tab, no map library needed). */
export function mapUrl(latitude, longitude, zoom = 15) {
  if (latitude == null || longitude == null) return null
  return `https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}#map=${zoom}/${latitude}/${longitude}`
}
