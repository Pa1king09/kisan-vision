import React, { useState, useEffect, useMemo, useRef } from 'react';
import { MapContainer, TileLayer, Polygon, Marker, Circle, Tooltip, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import axios from 'axios';
import { Crosshair, Search, Layers, Trash2, Undo2, CheckCircle2, MapPin, Maximize2, Sprout, Navigation } from 'lucide-react';
import toast from 'react-hot-toast';
import T from './T';
import { getAccuratePosition } from '../utils/gpsService';
import { getActiveApiUrl } from '../utils/mobileInit';

const TILE_LAYERS = {
  google_hybrid: {
    id: 'google_hybrid',
    label: 'HD Hybrid (Roads + Fields)',
    url: 'https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}',
    maxZoom: 21,
    maxNativeZoom: 20,
    attribution: 'Google Satellite Hybrid'
  },
  google_sat: {
    id: 'google_sat',
    label: 'Pure Satellite (Clean)',
    url: 'https://mt1.google.com/vt/lyrs=s&x={x}&y={y}&z={z}',
    maxZoom: 21,
    maxNativeZoom: 20,
    attribution: 'Google Satellite'
  },
  esri: {
    id: 'esri',
    label: 'Esri HD Imagery',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    maxZoom: 19,
    maxNativeZoom: 18,
    attribution: 'Esri World Imagery'
  }
};

const createPinIcon = () =>
  L.divIcon({
    className: 'custom-farm-pin',
    html: `<div style="width:28px;height:28px;border-radius:9999px;background:#10b981;border:3px solid #ffffff;box-shadow:0 4px 14px rgba(16,185,129,0.75);display:flex;align-items:center;justify-content:center;color:#022c22;font-weight:900;font-size:13px;">🌱</div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14]
  });

const createVertexIcon = (index) =>
  L.divIcon({
    className: 'custom-vertex-pin',
    html: `<div style="width:22px;height:22px;border-radius:9999px;background:#0f172a;border:2.5px solid #34d399;box-shadow:0 2px 8px rgba(0,0,0,0.65);display:flex;align-items:center;justify-content:center;color:#ecfdf5;font-weight:800;font-size:10px;">${index + 1}</div>`,
    iconSize: [22, 22],
    iconAnchor: [11, 11]
  });

function haversineMeters(lat1, lon1, lat2, lon2) {
  const R = 6378137;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function computePolygonStats(points = []) {
  if (!points || points.length < 3) {
    return { areaSqMeters: 0, acres: 0, hectares: 0, guntas: 0, perimeterMeters: 0, centroid: points?.[0] || null };
  }
  const R = 6378137;
  const toRad = (deg) => (deg * Math.PI) / 180;
  let area = 0;
  let perimeter = 0;
  let sumLat = 0;
  let sumLon = 0;

  for (let i = 0; i < points.length; i++) {
    const [lat1, lon1] = points[i];
    const [lat2, lon2] = points[(i + 1) % points.length];
    sumLat += lat1;
    sumLon += lon1;
    area += toRad(lon2 - lon1) * (2 + Math.sin(toRad(lat1)) + Math.sin(toRad(lat2)));
    perimeter += haversineMeters(lat1, lon1, lat2, lon2);
  }

  const areaSqMeters = Math.abs((area * R * R) / 2);
  const acres = areaSqMeters * 0.00024710538;
  const hectares = areaSqMeters / 10000;
  const guntas = acres * 40;

  return {
    areaSqMeters: Math.round(areaSqMeters),
    acres: Number(acres.toFixed(2)),
    hectares: Number(hectares.toFixed(2)),
    guntas: Number(guntas.toFixed(1)),
    perimeterMeters: Math.round(perimeter),
    centroid: [sumLat / points.length, sumLon / points.length]
  };
}

const MapController = ({ flyTarget }) => {
  const map = useMap();
  useEffect(() => {
    if (flyTarget && Array.isArray(flyTarget.center) && flyTarget.center.length === 2) {
      map.flyTo(flyTarget.center, flyTarget.zoom || 18, { duration: 1.1 });
    }
  }, [flyTarget, map]);
  return null;
};

const MapClickHandler = ({ mode, onPinPoint, onAddVertex }) => {
  useMapEvents({
    click(e) {
      const coords = [e.latlng.lat, e.latlng.lng];
      if (mode === 'polygon') {
        onAddVertex(coords);
      } else {
        onPinPoint(coords);
      }
    }
  });
  return null;
};

const SatelliteFarmPicker = ({
  initialCenter = [17.9689, 79.5941],
  initialZoom = 16,
  height = '420px',
  onConfirmFarm,
  confirmLabel = 'Use This Farm for AI',
  compact = false
}) => {
  const [tileKey, setTileKey] = useState('google_hybrid');
  const [drawMode, setDrawMode] = useState('polygon'); // 'polygon' | 'pin'
  const [pinCoords, setPinCoords] = useState(initialCenter);
  const [boundaryPoints, setBoundaryPoints] = useState([]);
  const [manualAcres, setManualAcres] = useState(2);
  const [flyTarget, setFlyTarget] = useState({ center: initialCenter, zoom: initialZoom, ts: 0 });
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsAccuracy, setGpsAccuracy] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [resolvedPlace, setResolvedPlace] = useState({ city: '', district: '', state: '' });

  const pinIcon = useMemo(() => createPinIcon(), []);
  const stats = useMemo(() => computePolygonStats(boundaryPoints), [boundaryPoints]);

  const activeCoords = useMemo(() => {
    if (drawMode === 'polygon' && boundaryPoints.length >= 3 && stats.centroid) {
      return stats.centroid;
    }
    if (drawMode === 'polygon' && boundaryPoints.length > 0) {
      return boundaryPoints[0];
    }
    return pinCoords;
  }, [drawMode, boundaryPoints, stats, pinCoords]);

  const activeAcres = drawMode === 'polygon' && boundaryPoints.length >= 3
    ? Math.max(0.1, stats.acres)
    : Number(manualAcres) || 1;

  const reverseLookup = async (lat, lon) => {
    try {
      const apiBase = getActiveApiUrl();
      const res = await axios.get(`${apiBase}/mandi-resolve-location`, {
        params: { lat, lon },
        timeout: 6000
      });
      const d = res.data?.data || res.data || {};
      if (d.state || d.district || d.city) {
        setResolvedPlace({
          city: d.city || d.district || '',
          district: d.district || '',
          state: d.state || ''
        });
      }
    } catch {
      // ignore non-fatal reverse geocode timeout
    }
  };

  useEffect(() => {
    if (activeCoords?.[0] && activeCoords?.[1]) {
      const timer = setTimeout(() => {
        reverseLookup(activeCoords[0], activeCoords[1]);
      }, 350);
      return () => clearTimeout(timer);
    }
  }, [activeCoords?.[0], activeCoords?.[1]]);

  const handleLocateGPS = async () => {
    setGpsLoading(true);
    try {
      const pos = await getAccuratePosition();
      const coords = [pos.lat, pos.lon];
      setPinCoords(coords);
      setGpsAccuracy(pos.accuracy ? Math.round(pos.accuracy) : null);
      setFlyTarget({ center: coords, zoom: 18, ts: Date.now() });
      if (drawMode === 'polygon') {
        setBoundaryPoints([]);
      }
      toast.success(`GPS locked (±${pos.accuracy ? Math.round(pos.accuracy) : '~'}m) — Zoomed to farm view`);
    } catch (err) {
      toast.error(err.message || 'Unable to lock GPS location');
    } finally {
      setGpsLoading(false);
    }
  };

  const handleSearchPlace = async (e) => {
    if (e) e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    setSearching(true);
    try {
      const nomRes = await axios.get(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(q + ' India')}&limit=1`,
        { timeout: 7000 }
      );
      if (nomRes.data && nomRes.data[0]) {
        const hit = nomRes.data[0];
        const coords = [parseFloat(hit.lat), parseFloat(hit.lon)];
        setPinCoords(coords);
        setBoundaryPoints([]);
        setFlyTarget({ center: coords, zoom: 17, ts: Date.now() });
        toast.success(`Found ${hit.display_name.split(',').slice(0, 2).join(', ')} — tap your field boundary!`);
      } else {
        toast.error('Place not found. Try village + district name.');
      }
    } catch {
      toast.error('Location search timed out. Try tapping the map directly.');
    } finally {
      setSearching(false);
    }
  };

  const handleConfirm = () => {
    if (!activeCoords) return;
    const [lat, lon] = activeCoords;
    const placeLabel = [resolvedPlace.city, resolvedPlace.district, resolvedPlace.state]
      .filter((v, idx, arr) => v && arr.indexOf(v) === idx)
      .join(', ');

    if (onConfirmFarm) {
      onConfirmFarm({
        lat: Number(lat.toFixed(6)),
        lon: Number(lon.toFixed(6)),
        acres: Number(activeAcres.toFixed(2)),
        hectares: Number((activeAcres * 0.404686).toFixed(2)),
        guntas: Number((activeAcres * 40).toFixed(1)),
        areaSqMeters: drawMode === 'polygon' && boundaryPoints.length >= 3
          ? stats.areaSqMeters
          : Math.round(activeAcres * 4046.86),
        boundaryPoints: boundaryPoints.length >= 3 ? boundaryPoints : null,
        city: resolvedPlace.city,
        district: resolvedPlace.district,
        state: resolvedPlace.state,
        displayName: placeLabel || `${lat.toFixed(4)}°N, ${lon.toFixed(4)}°E`,
        gpsAccuracy
      });
    }
  };

  const activeLayer = TILE_LAYERS[tileKey] || TILE_LAYERS.google_hybrid;

  return (
    <div className="rounded-3xl border border-emerald-500/25 bg-slate-950/90 overflow-hidden shadow-2xl">
      {/* Top Toolbar: Search + GPS + Satellite Layer */}
      <div className="p-3 sm:p-4 bg-slate-900/90 border-b border-white/10 flex flex-col lg:flex-row gap-2.5 items-stretch lg:items-center justify-between">
        <form onSubmit={handleSearchPlace} className="flex-1 flex items-center gap-2">
          <div className="relative flex-1">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search village, mandal, taluk or district..."
              className="w-full bg-slate-950/90 border border-white/15 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-400"
            />
          </div>
          <button
            type="submit"
            disabled={searching}
            className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-emerald-300 border border-emerald-500/30 rounded-xl text-xs font-bold whitespace-nowrap transition-all"
          >
            {searching ? '...' : 'Go'}
          </button>
          <button
            type="button"
            onClick={handleLocateGPS}
            disabled={gpsLoading}
            className="px-3.5 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-xl text-xs font-black flex items-center gap-1.5 whitespace-nowrap shadow-lg shadow-emerald-500/20 transition-all"
          >
            <Crosshair size={14} className={gpsLoading ? 'animate-spin' : ''} />
            <span>{gpsLoading ? 'Locating...' : 'My GPS'}</span>
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-2">
          {/* Draw Mode Switch */}
          <div className="inline-flex bg-slate-950 p-1 rounded-xl border border-white/10">
            <button
              type="button"
              onClick={() => setDrawMode('polygon')}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all ${
                drawMode === 'polygon'
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              📐 Draw Field Border
            </button>
            <button
              type="button"
              onClick={() => setDrawMode('pin')}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all ${
                drawMode === 'pin'
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              📍 Quick Tap Pin
            </button>
          </div>

          {/* Satellite Layer Switch */}
          <select
            value={tileKey}
            onChange={(e) => setTileKey(e.target.value)}
            className="bg-slate-950 border border-white/15 rounded-xl px-2.5 py-1.5 text-[11px] font-bold text-slate-200 focus:outline-none focus:border-emerald-400"
            aria-label="Satellite layer"
          >
            {Object.values(TILE_LAYERS).map((layer) => (
              <option key={layer.id} value={layer.id}>{layer.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Helper Banner */}
      <div className="px-4 py-2 bg-emerald-950/60 border-b border-emerald-500/20 flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <div className="text-emerald-200 font-semibold flex items-center gap-2">
          <Navigation size={13} className="text-emerald-400 shrink-0" />
          {drawMode === 'polygon' ? (
            <span>
              {boundaryPoints.length === 0
                ? 'Tap at least 3 corners around your farm plot on the satellite photo to measure exact acreage.'
                : boundaryPoints.length < 3
                ? `Point ${boundaryPoints.length} placed — tap ${3 - boundaryPoints.length} more corner(s) to close farm border.`
                : `Farm border locked (${boundaryPoints.length} corners) — ${stats.acres} Acres (${stats.guntas} Guntas)`}
            </span>
          ) : (
            <span>Tap anywhere on your field in the satellite imagery to drop your exact GPS pin.</span>
          )}
        </div>

        {drawMode === 'polygon' && boundaryPoints.length > 0 && (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setBoundaryPoints((prev) => prev.slice(0, -1))}
              className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-[10px] font-bold flex items-center gap-1"
            >
              <Undo2 size={11} /> Undo
            </button>
            <button
              type="button"
              onClick={() => setBoundaryPoints([])}
              className="px-2 py-1 bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/30 rounded-lg text-[10px] font-bold flex items-center gap-1"
            >
              <Trash2 size={11} /> Clear
            </button>
          </div>
        )}
      </div>

      {/* HD Satellite Leaflet Canvas */}
      <div className="relative w-full" style={{ height }}>
        <MapContainer
          center={initialCenter}
          zoom={initialZoom}
          maxZoom={21}
          style={{ width: '100%', height: '100%', background: '#09111a' }}
          scrollWheelZoom={true}
        >
          <TileLayer
            key={activeLayer.id}
            url={activeLayer.url}
            maxZoom={activeLayer.maxZoom}
            maxNativeZoom={activeLayer.maxNativeZoom}
            attribution={activeLayer.attribution}
          />
          <MapController flyTarget={flyTarget} />
          <MapClickHandler
            mode={drawMode}
            onPinPoint={(coords) => {
              setPinCoords(coords);
              setFlyTarget({ center: coords, zoom: 18, ts: Date.now() });
            }}
            onAddVertex={(coords) => {
              setBoundaryPoints((prev) => [...prev, coords]);
            }}
          />

          {/* GPS Accuracy Halo */}
          {gpsAccuracy && pinCoords && (
            <Circle
              center={pinCoords}
              radius={Math.min(gpsAccuracy, 150)}
              pathOptions={{ color: '#38bdf8', fillColor: '#38bdf8', fillOpacity: 0.14, weight: 1.5 }}
            />
          )}

          {/* Pin marker in Quick Pin mode */}
          {drawMode === 'pin' && pinCoords && (
            <Marker position={pinCoords} icon={pinIcon}>
              <Tooltip direction="top" offset={[0, -14]} permanent>
                <span className="font-bold text-xs">
                  {resolvedPlace.district ? `${resolvedPlace.district}, ${resolvedPlace.state}` : 'Selected Farm Pin'}
                </span>
              </Tooltip>
            </Marker>
          )}

          {/* Polygon + Corner markers in Draw Field mode */}
          {drawMode === 'polygon' &&
            boundaryPoints.map((pt, idx) => (
              <Marker key={`${idx}-${pt[0]}-${pt[1]}`} position={pt} icon={createVertexIcon(idx)} />
            ))}

          {drawMode === 'polygon' && boundaryPoints.length >= 2 && (
            <Polygon
              positions={boundaryPoints}
              pathOptions={{
                color: '#10b981',
                weight: 3,
                fillColor: '#34d399',
                fillOpacity: boundaryPoints.length >= 3 ? 0.28 : 0.1
              }}
            >
              {boundaryPoints.length >= 3 && (
                <Tooltip sticky>
                  <div className="text-xs font-bold">
                    {stats.acres} Acres ({stats.hectares} Ha / {stats.guntas} Guntas)
                  </div>
                </Tooltip>
              )}
            </Polygon>
          )}
        </MapContainer>
      </div>

      {/* Live Farm Telemetry & Confirm Bar */}
      <div className="p-3 sm:p-4 bg-slate-900/95 border-t border-white/10 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 flex-1">
          <div className="bg-slate-950/90 border border-white/10 rounded-xl px-3 py-2">
            <p className="text-[9px] font-black uppercase tracking-wider text-slate-400">Location Detected</p>
            <p className="text-xs font-bold text-white truncate">
              {resolvedPlace.district
                ? `${resolvedPlace.district}${resolvedPlace.state ? ', ' + resolvedPlace.state : ''}`
                : `${activeCoords[0].toFixed(4)}, ${activeCoords[1].toFixed(4)}`}
            </p>
          </div>
          <div className="bg-slate-950/90 border border-white/10 rounded-xl px-3 py-2">
            <p className="text-[9px] font-black uppercase tracking-wider text-slate-400">GPS Coordinates</p>
            <p className="text-xs font-mono font-bold text-emerald-300">
              {activeCoords[0].toFixed(5)}°, {activeCoords[1].toFixed(5)}°
            </p>
          </div>
          <div className="bg-slate-950/90 border border-emerald-500/25 rounded-xl px-3 py-2">
            <p className="text-[9px] font-black uppercase tracking-wider text-emerald-400">Measured Area</p>
            {drawMode === 'polygon' && boundaryPoints.length >= 3 ? (
              <p className="text-xs font-black text-white">
                {stats.acres} Acres <span className="text-slate-400 font-semibold">({stats.hectares} Ha)</span>
              </p>
            ) : (
              <div className="flex items-center gap-1.5 mt-0.5">
                <input
                  type="number"
                  step="0.5"
                  min="0.25"
                  value={manualAcres}
                  onChange={(e) => setManualAcres(e.target.value)}
                  className="w-16 bg-slate-900 border border-white/15 rounded px-1.5 py-0.5 text-xs font-bold text-white"
                />
                <span className="text-[11px] font-bold text-slate-300">Acres</span>
              </div>
            )}
          </div>
          <div className="bg-slate-950/90 border border-white/10 rounded-xl px-3 py-2">
            <p className="text-[9px] font-black uppercase tracking-wider text-slate-400">Local Units</p>
            <p className="text-xs font-bold text-amber-300">
              {Number((activeAcres * 40).toFixed(1))} Guntas • {Math.round(activeAcres * 4046.86).toLocaleString()} m²
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleConfirm}
          className="px-5 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 rounded-2xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/25 transition-all shrink-0 cursor-pointer"
        >
          <CheckCircle2 size={16} />
          <span>{confirmLabel}</span>
        </button>
      </div>
    </div>
  );
};

export default SatelliteFarmPicker;
