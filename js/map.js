/* Live maps (Leaflet + OpenStreetMap). Drag the pin or tap the map to set a delivery spot. */
const baseMap = (el, c, z) => {
  const m = L.map(el).setView(c, z);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap contributors' }).addTo(m);
  return m;
};
const pinIcon = () => L.divIcon({ className: 'pin', iconSize: [22, 22], iconAnchor: [11, 11] });
function initShopMap() {
  const el = document.getElementById('shopmap'); if (!window.L || !el) return;
  const c = [CONFIG.shop.lat, CONFIG.shop.lng], m = baseMap(el, c, 15);
  L.marker(c, { icon: pinIcon() }).addTo(m).bindPopup('<b>Ride with Guide</b><br>New Baneshwor, Kathmandu').openPopup();
}
let dMap, dPin, auto = true;
window.deliveryPos = { lat: CONFIG.shop.lat, lng: CONFIG.shop.lng }; window.deliveryMoved = false;
function setPos(ll, geocode = true) {
  deliveryPos = { lat: ll.lat, lng: ll.lng }; deliveryMoved = true;
  document.getElementById('co').textContent = ll.lat.toFixed(5) + ', ' + ll.lng.toFixed(5);
  if (!geocode) return;
  fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${ll.lat}&lon=${ll.lng}`).then(r => r.json()).then(d => {
    const f = document.getElementById('bl'); if (d.display_name && (auto || !f.value)) { f.value = d.display_name.split(',').slice(0, 3).join(','); auto = true; }
  }).catch(() => {});
}
function initDeliveryMap() {
  if (!window.L) return;
  if (!dMap) {
    const c = [CONFIG.shop.lat, CONFIG.shop.lng]; dMap = baseMap(document.getElementById('map'), c, 14);
    dPin = L.marker(c, { icon: pinIcon(), draggable: true }).addTo(dMap);
    dPin.on('dragend', () => setPos(dPin.getLatLng()));
    dMap.on('click', e => { dPin.setLatLng(e.latlng); setPos(e.latlng); });
    document.getElementById('bl').addEventListener('input', () => auto = false);
    document.getElementById('loc').onclick = () => navigator.geolocation
      ? navigator.geolocation.getCurrentPosition(p => { const ll = { lat: p.coords.latitude, lng: p.coords.longitude }; dMap.setView(ll, 16); dPin.setLatLng(ll); setPos(ll); }, () => alert('Could not get your location. Move the pin on the map instead.'))
      : alert('Location is not supported in this browser.');
  }
  setTimeout(() => dMap.invalidateSize(), 60);
}
