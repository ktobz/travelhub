import { useEffect, useRef, useState } from 'react';
import api from '../lib/api';
import PageShell from '../components/PageShell';

const LEAFLET_CSS = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
const LEAFLET_JS = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';

function loadLeaflet() {
  if (typeof window === 'undefined') return Promise.resolve(null);
  if (window.L) return Promise.resolve(window.L);
  return new Promise((resolve, reject) => {
    if (!document.querySelector(`link[href="${LEAFLET_CSS}"]`)) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = LEAFLET_CSS;
      document.head.appendChild(link);
    }
    const existing = document.querySelector(`script[src="${LEAFLET_JS}"]`);
    if (existing) {
      existing.addEventListener('load', () => resolve(window.L));
      existing.addEventListener('error', reject);
      return;
    }
    const script = document.createElement('script');
    script.src = LEAFLET_JS;
    script.async = true;
    script.onload = () => resolve(window.L);
    script.onerror = reject;
    document.body.appendChild(script);
  });
}

export default function MapsPage() {
  const mapRef = useRef(null);
  const mapObj = useRef(null);
  const leafletRef = useRef(null);
  const destLayer = useRef(null);
  const liveLayer = useRef(null);
  const [destinations, setDestinations] = useState([]);
  const [selected, setSelected] = useState(null);
  const [live, setLive] = useState(null);
  const [loadingLive, setLoadingLive] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/api/destinations').then(({ data }) => setDestinations(data.destinations || [])).catch(() => {});
  }, []);

  useEffect(() => {
    let cancelled = false;
    loadLeaflet()
      .then((L) => {
        if (!L || cancelled || mapObj.current || !mapRef.current) return;
        const map = L.map(mapRef.current, { zoomControl: true, worldCopyJump: true }).setView([25, 10], 2);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 18,
          attribution: '© OpenStreetMap contributors',
        }).addTo(map);
        destLayer.current = L.layerGroup().addTo(map);
        liveLayer.current = L.layerGroup().addTo(map);
        leafletRef.current = L;
        mapObj.current = map;
      })
      .catch(() => setError('Unable to load the map library.'));
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    const L = leafletRef.current;
    if (!L || !destLayer.current) return;
    destLayer.current.clearLayers();
    destinations
      .filter((d) => d.latitude != null && d.longitude != null)
      .forEach((d) => {
        const marker = L.circleMarker([d.latitude, d.longitude], {
          radius: 6, color: '#4338ca', weight: 2, fillColor: '#6366f1', fillOpacity: 0.85,
        }).addTo(destLayer.current);
        marker.bindPopup(
          `<strong>${d.city}</strong><br/>${d.country} · ${d.code}<br/>` +
          `<span style="color:#4338ca">from ${d.price}</span>`
        );
        marker.on('click', () => setSelected(d));
      });
  }, [destinations]);

  const showLive = async () => {
    if (!selected) { setError('Select a destination marker first.'); return; }
    setError('');
    setLoadingLive(true);
    try {
      const { data } = await api.get(`/api/flights/live?destination=${selected.code}&radius=3`);
      setLive(data);
      const L = leafletRef.current;
      if (L && liveLayer.current) {
        liveLayer.current.clearLayers();
        (data.aircraft || []).forEach((a) => {
          L.circleMarker([a.latitude, a.longitude], {
            radius: 3.5, color: '#f59e0b', weight: 1, fillColor: '#fbbf24', fillOpacity: 0.9,
          }).bindPopup(`<strong>${a.callsign || a.icao24}</strong><br/>${a.country || ''}<br/>${a.altitudeM ? Math.round(a.altitudeM) + ' m' : ''}`)
            .addTo(liveLayer.current);
        });
        mapObj.current.setView([data.center.lat, data.center.lng], 6);
      }
    } catch {
      setError('Live flight data is temporarily unavailable.');
    } finally {
      setLoadingLive(false);
    }
  };

  return (
    <PageShell
      title="Travel Map — TravelHub"
      description="Explore destinations and live air traffic on an interactive map."
      eyebrow="Explore"
      heading="The World, Mapped"
      subheading="Browse our destinations and overlay real-time air traffic around any city."
      wide
    >
      {error ? <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700">{error}</div> : null}

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <button onClick={showLive} disabled={!selected || loadingLive}
          className="btn-primary disabled:opacity-50">
          {loadingLive ? 'Fetching live traffic…' : selected ? `Show live flights near ${selected.city}` : 'Select a destination'}
        </button>
        {live ? (
          <span className="text-sm text-gray-500">{live.count} aircraft within {live.center.radiusDeg}° of {selected?.city}</span>
        ) : null}
      </div>

      <div className="grid gap-6 lg:grid-cols-4">
        <div className="overflow-hidden rounded-2xl border border-gray-100 shadow-sm lg:col-span-3">
          <div ref={mapRef} style={{ height: '560px', width: '100%' }} />
        </div>
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-500">Destinations</h2>
          <div className="max-h-[480px] space-y-1 overflow-y-auto">
            {destinations.map((d) => (
              <button key={d.code} onClick={() => { setSelected(d); if (mapObj.current && d.latitude) mapObj.current.setView([d.latitude, d.longitude], 8); }}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm ${selected?.code === d.code ? 'bg-primary-50 text-primary-700' : 'hover:bg-gray-50 text-gray-700'}`}>
                <span>{d.city}</span>
                <span className="text-xs text-gray-400">{d.code}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </PageShell>
  );
}
