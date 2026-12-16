import { useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import api from '../lib/api';
import { ROYAL_BLUE } from '../lib/mapbox';

const Mapbox3D = dynamic(() => import('../components/mapbox/Mapbox3D'), { ssr: false });

const LHR = [-0.4543, 51.47];
const DXB = [55.3644, 25.2528];
const SFO = [-122.3789, 37.6213];
const LAX = [-118.4085, 33.9416];
const SAN = [-117.1611, 32.7157];

function arc(a, b, steps = 48) {
  const dLng = b[0] - a[0];
  const dLat = b[1] - a[1];
  const dist = Math.sqrt(dLng * dLng + dLat * dLat);
  const bump = Math.min(6, dist * 0.35);
  const pts = [];
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const lng = a[0] + dLng * t;
    const lat = a[1] + dLat * t + Math.sin(Math.PI * t) * bump;
    pts.push([lng, lat]);
  }
  return pts;
}

function sampleBuildings(center, n = 14) {
  return Array.from({ length: n }).map((_, i) => {
    const lng = center[0] + ((i % 5) - 2) * 0.04;
    const lat = center[1] + (Math.floor(i / 5) - 1) * 0.025;
    return {
      type: 'Feature',
      properties: { height: 40 + ((i * 37) % 120), base: 0 },
      geometry: { type: 'Polygon', coordinates: [[
        [lng, lat], [lng + 0.015, lat], [lng + 0.015, lat + 0.015], [lng, lat + 0.015], [lng, lat],
      ]] },
    };
  });
}

function sampleWater(center) {
  return [{
    type: 'Feature',
    properties: {},
    geometry: { type: 'Polygon', coordinates: [[
      [center[0] - 0.5, center[1] - 0.35],
      [center[0] + 0.4, center[1] - 0.3],
      [center[0] + 0.35, center[1] - 0.2],
      [center[0] - 0.4, center[1] - 0.22],
      [center[0] - 0.5, center[1] - 0.35],
    ]] },
  }];
}

function sampleRoads(a, b) {
  return [{
    type: 'Feature',
    properties: {},
    geometry: { type: 'LineString', coordinates: [a, b] },
  }];
}

const TRIPS = {
  flight: {
    id: 'flight',
    label: '3D Flight Route · EK5 LHR → DXB',
    center: [27.5, 38.4],
    origin: LHR,
    destination: DXB,
    destinationCode: 'DXB',
    modes: {
      'Flight Only': {
        route: () => arc(LHR, DXB),
        pins: () => [
          { id: 'lhr', lng: LHR[0], lat: LHR[1], price: '$1,204', label: 'LHR' },
          { id: 'dxb', lng: DXB[0], lat: DXB[1], price: '$1,204', label: 'DXB' },
        ],
      },
      'Flight + Train': {
        route: () => [...arc(LHR, DXB, 30), ...arc(DXB, DXB, 1)],
        pins: () => [
          { id: 'lhr', lng: LHR[0], lat: LHR[1], price: '$1,204', label: 'LHR' },
          { id: 'dxb', lng: DXB[0], lat: DXB[1], price: '$1,204', label: 'DXB' },
          { id: 'dxb-t', lng: DXB[0] + 0.4, lat: DXB[1] + 0.3, price: '$86', label: 'Rail' },
        ],
      },
      Hotel: {
        route: () => arc(LHR, DXB, 20),
        pins: () => [
          { id: 'dxb-h', lng: DXB[0], lat: DXB[1], price: '$540', label: 'Hotel' },
        ],
      },
    },
  },
  bundle: {
    id: 'bundle',
    label: '3D Map & Live Trip Bundle · SFO → LA → San Diego',
    center: [-118.4, 34.4],
    origin: SFO,
    destination: SAN,
    destinationCode: 'SAN',
    modes: {
      Flight: {
        route: () => [...arc(SFO, LAX), ...arc(LAX, SAN)],
        pins: () => [
          { id: 'sfo', lng: SFO[0], lat: SFO[1], price: '$129', label: 'SFO' },
          { id: 'lax', lng: LAX[0], lat: LAX[1], price: '$129', label: 'LAX' },
          { id: 'san', lng: SAN[0], lat: SAN[1], price: '$129', label: 'SAN' },
        ],
      },
      Hotel: {
        route: () => arc(SFO, SAN, 24),
        pins: () => [
          { id: 'sfo-h', lng: SFO[0], lat: SFO[1], price: '$340', label: 'SF Hotel' },
          { id: 'san-h', lng: SAN[0], lat: SAN[1], price: '$280', label: 'SD Hotel' },
        ],
      },
      Train: {
        route: () => arc(SFO, LAX, 32),
        pins: () => [
          { id: 'sfo-r', lng: SFO[0], lat: SFO[1], price: '$68', label: 'SFO Rail' },
          { id: 'lax-r', lng: LAX[0], lat: LAX[1], price: '$68', label: 'LAX Rail' },
        ],
      },
    },
  },
};

const PAYMENT_GATEWAYS = [
  { id: 'paystack', label: 'Paystack', methods: ['Card', 'Bank', 'USSD'] },
  { id: 'flutterwave', label: 'Flutterwave', methods: ['Card', 'Wallet', 'Transfer'] },
];

export default function ThreeDMapsPage() {
  const router = useRouter();
  const [tripId, setTripId] = useState('flight');
  const trip = TRIPS[tripId];
  const [mode, setMode] = useState(Object.keys(trip.modes)[0]);
  const [selected, setSelected] = useState(trip.modes[mode].pins()[0]);
  const [api, setApi] = useState(null);
  const [gateway, setGateway] = useState('paystack');
  const [method, setMethod] = useState('Card');
  const [showLive, setShowLive] = useState(false);
  const [liveAircraft, setLiveAircraft] = useState([]);
  const [loadingLive, setLoadingLive] = useState(false);
  const [liveError, setLiveError] = useState('');

  const water = useMemo(() => sampleWater(trip.destination), [tripId]);
  const buildings = useMemo(
    () => [...sampleBuildings(trip.origin), ...sampleBuildings(trip.destination)],
    [tripId]
  );
  const roads = useMemo(() => sampleRoads(trip.origin, trip.destination), [tripId]);

  const pins = trip.modes[mode].pins();
  const route = trip.modes[mode].route();
  const visiblePins = showLive ? [...pins, ...liveAircraft] : pins;

  const syncPins = (base) => {
    api?.setPins(showLive ? [...base, ...liveAircraft] : base);
  };

  const switchMode = (next) => {
    setMode(next);
    const firstPin = TRIPS[tripId].modes[next].pins()[0];
    setSelected(firstPin);
    if (api) {
      api.setRoute(TRIPS[tripId].modes[next].route());
      syncPins(TRIPS[tripId].modes[next].pins());
    }
  };

  const toggleLive = async () => {
    if (showLive) {
      setShowLive(false);
      setLiveAircraft([]);
      api?.setPins(pins);
      setLiveError('');
      return;
    }
    setShowLive(true);
    setLoadingLive(true);
    setLiveError('');
    try {
      // Use lat/lng so live traffic works for any destination (not just ones
      // present in the catalog).
      const [destLng, destLat] = trip.destination;
      const { data } = await api.get(`/api/flights/live?lat=${destLat}&lng=${destLng}&radius=3`);
      const aircraft = (data.aircraft || []).map((a) => ({
        id: a.icao24,
        lng: a.longitude,
        lat: a.latitude,
        label: a.callsign || a.icao24,
        live: true,
      }));
      setLiveAircraft(aircraft);
      api?.setPins([...pins, ...aircraft]);
    } catch (error) {
      setShowLive(false);
      setLiveAircraft([]);
      setLiveError(
        error?.response?.data?.detail ||
          error?.response?.data?.error ||
          'Live flight data is temporarily unavailable.'
      );
    } finally {
      setLoadingLive(false);
    }
  };

  const selectPin = (pin) => {
    if (pin.live) return;
    setSelected(pin);
    if (api?.map) api.map.flyTo({ center: [pin.lng, pin.lat], zoom: 8, pitch: 58, bearing: -22 });
  };

  const handleBook = () => {
    if (!selected) return;
    const priceValue = parseInt(String(selected.price || '').replace(/[^0-9]/g, ''), 10) || 0;
    const isFlight = tripId === 'flight';
    sessionStorage.setItem(
      'pendingBooking',
      JSON.stringify({
        type: isFlight ? 'flight' : 'deal',
        details: {
          flight: {
            airline: isFlight ? 'Emirates (EK5)' : 'Trip Bundle',
            from: isFlight ? 'London (LHR)' : 'San Francisco (SFO)',
            to: isFlight ? 'Dubai (DXB)' : 'San Diego (SAN)',
            mode,
            gateway,
            method,
          },
        },
        totalPrice: priceValue,
        summary: trip.label,
        date: new Date().toISOString().split('T')[0],
      })
    );
    router.push('/payment');
  };

  return (
    <>
      <Head>
        <title>3D Maps — TravelHub</title>
        <meta name="description" content="Interactive 3D flight routes and live trip bundles with Mapbox GL." />
      </Head>

      <div className="min-h-screen bg-surface">
        <Navbar />

        <section className="bg-gradient-to-br from-primary-600 to-primary-800 text-white py-16 md:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h1 className="font-display text-3xl font-extrabold md:text-5xl">Interactive 3D Maps</h1>
            <p className="mt-3 max-w-2xl text-primary-50">
              Explore flight routes and live trip bundles in real 3D — buildings, water, roads and Royal Blue route arcs.
            </p>
          </div>
        </section>

        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          {/* Trip switcher */}
          <div className="mb-4 flex flex-wrap gap-2">
            {Object.values(TRIPS).map((t) => (
              <button
                key={t.id}
                onClick={() => { setTripId(t.id); setMode(Object.keys(t.modes)[0]); setSelected(t.modes[Object.keys(t.modes)[0]].pins()[0]); setApi(null); setShowLive(false); setLiveAircraft([]); setLiveError(''); }}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                  tripId === t.id ? 'bg-primary-600 text-white' : 'bg-white text-gray-600 ring-1 ring-gray-200 hover:text-primary-700'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
            {/* Map + controls */}
            <div className="relative">
              <Mapbox3D
                key={tripId}
                center={trip.center}
                zoom={5.5}
                pitch={58}
                bearing={-24}
                route={route}
                pins={visiblePins}
                water={water}
                roads={roads}
                buildings={buildings}
                height={560}
                onReady={(a) => setApi(a)}
                onPinClick={selectPin}
              />

              {/* Zoom / recenter controls */}
              <div className="absolute bottom-4 left-4 flex flex-col gap-2">
                <button
                  onClick={() => api?.map?.zoomIn()}
                  className="flex h-10 w-10 items-center justify-center rounded-lg bg-white text-lg font-bold text-primary-700 shadow-md ring-1 ring-gray-200 hover:bg-primary-50"
                >
                  +
                </button>
                <button
                  onClick={() => api?.map?.zoomOut()}
                  className="flex h-10 w-10 items-center justify-center rounded-lg bg-white text-lg font-bold text-primary-700 shadow-md ring-1 ring-gray-200 hover:bg-primary-50"
                >
                  −
                </button>
                <button
                  onClick={() => api?.map?.easeTo({ center: trip.center, zoom: 5.5, pitch: 58, bearing: -24 })}
                  className="flex h-10 w-10 items-center justify-center rounded-lg bg-white text-primary-700 shadow-md ring-1 ring-gray-200 hover:bg-primary-50"
                >
                  ⌖
                </button>
                <button
                  onClick={toggleLive}
                  disabled={loadingLive}
                  className={`flex h-10 items-center justify-center gap-1 rounded-lg px-3 text-xs font-bold shadow-md ring-1 transition ${
                    showLive ? 'bg-amber-500 text-white ring-amber-600' : 'bg-white text-amber-600 ring-gray-200 hover:bg-amber-50'
                  }`}
                >
                  {loadingLive ? '…' : showLive ? 'Live: ON' : 'Live traffic'}
                </button>
              </div>

              {liveError ? (
                <div className="absolute bottom-4 right-4 rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 ring-1 ring-red-200">
                  {liveError}
                </div>
              ) : null}

              {/* Transport mode tabs */}
              <div className="absolute top-4 left-4 flex flex-wrap gap-1 rounded-xl bg-white/90 p-1 shadow-md backdrop-blur">
                {Object.keys(trip.modes).map((m) => (
                  <button
                    key={m}
                    onClick={() => switchMode(m)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                      mode === m ? 'bg-primary-600 text-white' : 'text-gray-600 hover:bg-primary-50'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            {/* Booking sheet */}
            <aside className="space-y-4">
              <div className="surface-card p-5">
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Selected fare</p>
                <p className="mt-1 font-mono text-3xl font-extrabold tabular-nums text-ink">{selected?.price}</p>
                <p className="mt-1 text-sm text-gray-500">
                  {selected?.label} · {mode}
                </p>
                <p className="mt-3 text-xs text-gray-400">
                  Tap a price pin on the map to fly the camera and update this fare.
                </p>
              </div>

              <div className="surface-card p-5">
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Payment gateway</p>
                <div className="mt-3 space-y-3">
                  {PAYMENT_GATEWAYS.map((g) => (
                    <div key={g.id} className="rounded-xl border border-gray-200 p-3">
                      <button
                        onClick={() => { setGateway(g.id); setMethod(g.methods[0]); }}
                        className={`flex w-full items-center justify-between text-sm font-bold ${gateway === g.id ? 'text-primary-700' : 'text-gray-800'}`}
                      >
                        {g.label}
                        <span className={`h-4 w-4 rounded-full border-2 ${gateway === g.id ? 'border-primary-600 bg-primary-600' : 'border-gray-300'}`} />
                      </button>
                      {gateway === g.id ? (
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {g.methods.map((m) => (
                            <button
                              key={m}
                              onClick={() => setMethod(m)}
                              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                method === m ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                              }`}
                            >
                              {m}
                            </button>
                          ))}
                        </div>
                      ) : null}
                    </div>
                  ))}
                </div>
                <button
                  onClick={handleBook}
                  disabled={!selected}
                  className="mt-4 w-full rounded-xl bg-gradient-to-r from-primary-600 to-primary-700 py-3 text-sm font-bold text-white shadow-brand transition hover:from-primary-700 hover:to-primary-800 disabled:opacity-60"
                >
                  Book {selected?.price} · {gateway} {method}
                </button>
              </div>
            </aside>
          </div>
        </main>

        <Footer />
      </div>
    </>
  );
}
