import { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { getMapboxToken, webglSupported, ROYAL_BLUE, ROYAL_BLUE_DARK, GLOW_BLUE } from '../../lib/mapbox';
import IsometricFallback from './IsometricFallback';

const BASE_STYLE = {
  version: 8,
  sources: {},
  layers: [],
};

function markerElement(pin) {
  const el = document.createElement('div');
  const live = Boolean(pin.live);
  el.style.cssText = live
    ? [
        'background:#f59e0b',
        'color:#0D2247',
        'font:700 11px "Fira Code",monospace',
        'padding:2px 6px',
        'border-radius:999px',
        'border:1.5px solid #fff',
        'box-shadow:0 1px 6px rgba(245,158,11,0.5)',
        'cursor:default',
        'white-space:nowrap',
      ].join(';')
    : [
        'background:#0052CC',
        'color:#fff',
        'font:700 12px "Fira Code",monospace',
        'padding:4px 8px',
        'border-radius:999px',
        'border:2px solid #fff',
        'box-shadow:0 2px 8px rgba(0,61,155,0.4)',
        'cursor:pointer',
        'white-space:nowrap',
      ].join(';');
  el.textContent = live ? (pin.label || '') : (pin.price || '');
  return el;
}

/**
 * Interactive 3D Mapbox GL JS (v3.7) map.
 * Uses a Style Spec v8 config with GeoJSON-only sources (no remote tiles), so
 * it renders buildings/water/roads/route from local data with a Royal Blue theme.
 */
export default function Mapbox3D({
  center,
  zoom = 6,
  pitch = 58,
  bearing = -24,
  route = [],
  pins = [],
  water = [],
  roads = [],
  buildings = [],
  height = 520,
  onReady,
  onPinClick,
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markersRef = useRef([]);
  const onPinClickRef = useRef(onPinClick);
  onPinClickRef.current = onPinClick;
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const token = getMapboxToken();
    if (!token || !containerRef.current || !webglSupported()) {
      setFailed(true);
      return;
    }

    mapboxgl.accessToken = token;

    let map;
    try {
      map = new mapboxgl.Map({
        container: containerRef.current,
        accessToken: token,
        style: BASE_STYLE,
        center,
        zoom,
        pitch,
        bearing,
        maxPitch: 85,
        antialias: true,
        attributionControl: false,
      });
    } catch (error) {
      setFailed(true);
      return;
    }

    mapRef.current = map;
    map.addControl(new mapboxgl.NavigationControl({ showCompass: false, visualizePitch: true }), 'top-right');

    const onError = (e) => {
      if (e && e.error) console.error('[Mapbox3D]', e.error);
    };
    map.on('error', onError);

    map.on('load', () => {
      // Light surface background
      map.addLayer({ id: 'background', type: 'background', paint: { 'background-color': '#F7FAFC' } });

      // Coastal/bay water polygons
      map.addSource('water', { type: 'geojson', data: { type: 'FeatureCollection', features: water } });
      map.addLayer({
        id: 'water-fill',
        type: 'fill',
        source: 'water',
        paint: { 'fill-color': '#cfe4ff', 'fill-opacity': 0.75 },
      });

      // Road network
      map.addSource('roads', { type: 'geojson', data: { type: 'FeatureCollection', features: roads } });
      map.addLayer({
        id: 'roads-line',
        type: 'line',
        source: 'roads',
        layout: { 'line-join': 'round', 'line-cap': 'round' },
        paint: { 'line-color': '#a7bad3', 'line-width': 2 },
      });

      // 3D buildings / skyline towers
      map.addSource('buildings', { type: 'geojson', data: { type: 'FeatureCollection', features: buildings } });
      map.addLayer({
        id: 'buildings-3d',
        type: 'fill-extrusion',
        source: 'buildings',
        paint: {
          'fill-extrusion-color': ROYAL_BLUE_DARK,
          'fill-extrusion-height': ['get', 'height'],
          'fill-extrusion-base': ['get', 'base'],
          'fill-extrusion-opacity': 0.92,
        },
      });

      // Route arc: glowing casing + Royal Blue dashed line
      map.addSource('route', {
        type: 'geojson',
        data: { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: route } },
      });
      map.addLayer({
        id: 'route-glow',
        type: 'line',
        source: 'route',
        layout: { 'line-join': 'round', 'line-cap': 'round' },
        paint: { 'line-color': GLOW_BLUE, 'line-width': 10, 'line-opacity': 0.28, 'line-blur': 4 },
      });
      map.addLayer({
        id: 'route-dash',
        type: 'line',
        source: 'route',
        layout: { 'line-join': 'round', 'line-cap': 'round' },
        paint: { 'line-color': ROYAL_BLUE, 'line-width': 3, 'line-dasharray': [2, 2] },
      });

      // Price pins
      pins.forEach((pin) => addMarker(pin));

      if (onReady) {
        onReady({
          map,
          setPins: (list) => {
            markersRef.current.forEach((m) => m.remove());
            markersRef.current = [];
            (list || []).forEach((pin) => addMarker(pin));
          },
          setRoute: (coords) => {
            const source = map.getSource('route');
            if (source) {
              source.setData({
                type: 'Feature',
                properties: {},
                geometry: { type: 'LineString', coordinates: coords },
              });
            }
          },
        });
      }
    });

    const resizeObserver = new ResizeObserver(() => map.resize());
    resizeObserver.observe(containerRef.current);

    return () => {
      resizeObserver.disconnect();
      markersRef.current.forEach((m) => m.remove());
      map.off('error', onError);
      map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function addMarker(pin) {
    const map = mapRef.current;
    if (!map) return;
    const el = markerElement(pin);
    if (!pin.live) {
      el.addEventListener('click', () => onPinClickRef.current?.(pin));
    }
    const marker = new mapboxgl.Marker({ element: el }).setLngLat([pin.lng, pin.lat]).addTo(map);
    markersRef.current.push(marker);
  }

  if (failed || !getMapboxToken()) {
    return <IsometricFallback route={route} pins={pins.filter((p) => !p.live)} height={height} />;
  }

  return <div ref={containerRef} style={{ width: '100%', height }} className="rounded-xl border border-navy-100/60" />;
}
