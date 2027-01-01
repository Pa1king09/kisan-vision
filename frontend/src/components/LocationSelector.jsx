import React, { useState, useEffect } from 'react';
import T, { TD } from './T';
import useTranslate, { useTranslated } from '../hooks/useTranslate';
import { useLanguage } from '../context/LanguageContext';
import axios from 'axios';
import { MapPin, Navigation, Loader2, AlertCircle, Droplets, CloudRain, RefreshCw, Edit3, Satellite } from 'lucide-react';
import toast from 'react-hot-toast';
import { useSearchParams } from 'react-router-dom';
import LocationSearch from './LocationSearch';
import SatelliteFarmPicker from './SatelliteFarmPicker';

import { getActiveApiUrl } from '../utils/mobileInit';
import { getAccuratePosition } from '../utils/gpsService';

const LocationSelector = ({ onLocationSelect, loading }) => {
    const { t } = useLanguage();
    const { str } = useTranslated({
        detecting: "Detecting...",
        smartSearch: "Smart Search",
        orEditManually: "Or edit manually",
        district: "District",
        state: "State",
        getWeatherData: "Get Weather Data",
        change: "Change",
        liveWeather: "Live Weather",
        humidity: "Humidity",
        rain: "Rain",
        enterDistrict: "Enter district",
        enterState: "Enter state",
        searchPlaceholder: "Search for location (e.g. Hyderabad)",
        chooseNewLocation: "Enter new location or select GPS"
    });
    const { t: transProgrammatic } = useTranslate();
    const [locationMode, setLocationMode] = useState('current');
    const [manualLocation, setManualLocation] = useState({ state: '', district: '' });
    const [selectedCoords, setSelectedCoords] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [weatherData, setWeatherData] = useState(null);
    const [locationLabel, setLocationLabel] = useState('');
    const [gpsMeta, setGpsMeta] = useState(null); // { lat, lon, accuracyMeters, isApproximate }
    const [farmMeta, setFarmMeta] = useState(null); // { acres, hectares, guntas, district, state }

    const [searchParams] = useSearchParams();
    const hasAutoLoaded = React.useRef(false);

    useEffect(() => {
        const latParam = parseFloat(searchParams.get('lat'));
        const lonParam = parseFloat(searchParams.get('lon'));
        const acresParam = parseFloat(searchParams.get('acres'));
        const districtParam = searchParams.get('district');
        const stateParam = searchParams.get('state');

        if (Number.isFinite(latParam) && Number.isFinite(lonParam) && !hasAutoLoaded.current) {
            hasAutoLoaded.current = true;
            setLocationMode('satellite');
            setSelectedCoords({ lat: latParam, lon: lonParam });
            const extra = {
                acres: Number.isFinite(acresParam) && acresParam > 0 ? acresParam : 1,
                district: districtParam || '',
                state: stateParam || ''
            };
            setFarmMeta(extra);
            const label = [districtParam, stateParam].filter(Boolean).join(', ') || 'Satellite Farm Plot';
            fetchAndDisplayWeather(latParam, lonParam, label, extra);
            return;
        }

        if ((districtParam || stateParam) && !hasAutoLoaded.current) {
            hasAutoLoaded.current = true;
            setLocationMode('manual');
            const loc = { state: stateParam || '', district: districtParam || '' };
            setManualLocation(loc);

            if (districtParam || stateParam) {
                const autoFetch = async () => {
                    setIsLoading(true);
                    setError('');
                    try {
                        const currentApi = getActiveApiUrl();
                        const geoRes = await axios.get(`${currentApi}/geocode`, { params: loc, timeout: 7000 });
                        const lat = geoRes.data.latitude;
                        const lon = geoRes.data.longitude;
                        const label = `${loc.district || ''}${loc.district && loc.state ? ', ' : ''}${loc.state || ''}`;
                        setSelectedCoords({ lat, lon });
                        await fetchAndDisplayWeather(lat, lon, label, loc);
                    } catch (err) {
                        console.error('Auto location link failed:', err);
                    } finally {
                        setIsLoading(false);
                    }
                };
                autoFetch();
            }
        }
    }, [searchParams]);

    const fetchAndDisplayWeather = async (lat, lon, label = '', extraMeta = null) => {
        setIsLoading(true);
        setError('');
        try {
            const currentApi = getActiveApiUrl();
            const res = await axios.get(`${currentApi}/weather`, { params: { lat, lon }, timeout: 10000 });
            const data = res.data?.data || res.data;
            if (data && data.temperature !== undefined) {
                setWeatherData(data);
                const resolvedCity = extraMeta?.displayName || data.location?.city || label || 'Selected Location';
                setLocationLabel(resolvedCity);
                onLocationSelect({
                    lat,
                    lon,
                    weatherData: data,
                    mode: locationMode,
                    district: extraMeta?.district || manualLocation.district || undefined,
                    state: extraMeta?.state || manualLocation.state || undefined,
                    farmAreaAcres: extraMeta?.acres || farmMeta?.acres || 1,
                    boundaryPoints: extraMeta?.boundaryPoints || null
                });
                const successMsg = await transProgrammatic('✅ Weather & Farm Location locked!');
                toast.success(successMsg);
                setIsLoading(false);
                return;
            }
        } catch (err) {
            console.warn('[LocationSelector] Backend weather call failed, attempting direct Open-Meteo fallback:', err);
        }

        // Resilient Fallback 1: Direct Open-Meteo Satellite Weather API + BigDataCloud Reverse Geocode
        try {
            const [omRes, bdcRes] = await Promise.all([
                axios.get(
                    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
                    `&current=temperature_2m,apparent_temperature,relative_humidity_2m,precipitation,weather_code` +
                    `&daily=precipitation_sum&timezone=auto&forecast_days=7`,
                    { timeout: 8000 }
                ),
                axios.get(
                    `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`,
                    { timeout: 5000 }
                ).catch(() => null)
            ]);
            const d = omRes.data;
            const temp = Math.round(d.current?.temperature_2m ?? 27);
            const hum = Math.round(d.current?.relative_humidity_2m ?? 65);
            const rain = Math.round((d.daily?.precipitation_sum?.[0] ?? d.current?.precipitation ?? 0) * 10) / 10;
            const b = bdcRes?.data;
            const bPlace = [b?.locality || b?.city, b?.principalSubdivision].filter(Boolean).join(', ');
            const resolvedLabel = bPlace || label || `${Number(lat).toFixed(3)}, ${Number(lon).toFixed(3)}`;
            const fallbackData = {
                temperature: temp,
                humidity: hum,
                rainfall: rain,
                weather_description: 'Auto-detected Open-Meteo Telemetry',
                climate_zone: (temp < 20) ? 'temperate' : (temp >= 30 && hum < 45 && rain < 2.5) ? 'arid' : (hum >= 75 || rain >= 6) ? 'tropical' : 'semi_arid',
                location: { city: resolvedLabel, lat, lon }
            };
            setWeatherData(fallbackData);
            setLocationLabel(resolvedLabel);
            onLocationSelect({ lat, lon, weatherData: fallbackData, mode: locationMode });
            const successMsg = await transProgrammatic('✅ Weather locked (Live GPS)!');
            toast.success(successMsg);
            setIsLoading(false);
            return;
        } catch (omErr) {
            console.warn('[LocationSelector] Open-Meteo fallback failed, applying regional climate baseline:', omErr);
        }

        // Resilient Fallback 2: Agro-Climatic Baseline (never block farmer!)
        const defaultData = {
            temperature: 28,
            humidity: 62,
            rainfall: 105,
            weather_description: 'Regional Agro-Climatic Model',
            climate_zone: 'semi_arid',
            location: { city: label || 'Field Location', lat, lon }
        };
        setWeatherData(defaultData);
        setLocationLabel(label || 'Field Location');
        onLocationSelect({ lat, lon, weatherData: defaultData, mode: locationMode });
        const successMsg = await transProgrammatic('✅ Location locked (Climatic Baseline)!');
        toast.success(successMsg);
        setIsLoading(false);
    };

    const handleAutoGPS = async () => {
        setIsLoading(true);
        setError('');
        try {
            const pos = await getAccuratePosition();
            setGpsMeta(pos);
            setSelectedCoords({ lat: pos.lat, lon: pos.lon });
            await fetchAndDisplayWeather(pos.lat, pos.lon, 'GPS Location');
        } catch (err) {
            setGpsMeta(null);
            setError(err.message || 'Unable to detect GPS location.');
            setIsLoading(false);
        }
    };

    const handleManualSubmit = async () => {
        if (!manualLocation.state && !manualLocation.district) {
            const errMsg = await transProgrammatic('Please provide at least a district or use autocomplete.');
            setError(errMsg);
            return;
        }

        setIsLoading(true);
        setError('');
        try {
            let lat, lon;
            if (selectedCoords) {
                lat = selectedCoords.lat;
                lon = selectedCoords.lon;
            } else {
                const currentApi = getActiveApiUrl();
                try {
                    const geoRes = await axios.get(`${currentApi}/geocode`, { params: manualLocation, timeout: 7000 });
                    lat = geoRes.data.latitude;
                    lon = geoRes.data.longitude;
                } catch (geoErr) {
                    // Resilient Nominatim fallback without forbidden User-Agent header
                    const query = `${manualLocation.district || ''} ${manualLocation.state || ''} India`.trim();
                    const nomRes = await axios.get(
                        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=1`,
                        { timeout: 7000 }
                    );
                    if (nomRes.data && nomRes.data[0]) {
                        lat = parseFloat(nomRes.data[0].lat);
                        lon = parseFloat(nomRes.data[0].lon);
                    } else {
                        throw geoErr;
                    }
                }
            }

            const label = `${manualLocation.district || ''}${manualLocation.district && manualLocation.state ? ', ' : ''}${manualLocation.state || ''}`;
            await fetchAndDisplayWeather(lat, lon, label || 'Manual Location');
        } catch (err) {
            const errMsg = await transProgrammatic('Location not found. Please try smart search.');
            setError(errMsg);
        } finally {
            setIsLoading(false);
        }
    };

    const handleAutocompleteSelect = ({ district, state, lat, lon }) => {
        setGpsMeta(null);
        setManualLocation({ district, state });
        setSelectedCoords({ lat, lon });
        const label = `${district || ''}${district && state ? ', ' : ''}${state || ''}`;
        if (lat && lon) {
            fetchAndDisplayWeather(parseFloat(lat), parseFloat(lon), label || district || state || 'Selected Location');
        }
    };

    const handleChangeLocation = (e) => {
        if (e) {
            e.preventDefault();
            e.stopPropagation();
        }
        setWeatherData(null);
        setGpsMeta(null);
        setFarmMeta(null);
        setError('');
        setLocationMode('satellite');
        setSelectedCoords(null);
        if (onLocationSelect) {
            onLocationSelect(null);
        }
        toast(str.chooseNewLocation || 'Enter new location or select GPS', { icon: '📍' });
    };

    const handleSatelliteConfirm = async (farmInfo) => {
        setGpsMeta(farmInfo.gpsAccuracy ? {
            lat: farmInfo.lat,
            lon: farmInfo.lon,
            accuracyMeters: farmInfo.gpsAccuracy,
            isApproximate: farmInfo.gpsAccuracy > 1500
        } : null);
        setFarmMeta(farmInfo);
        setSelectedCoords({ lat: farmInfo.lat, lon: farmInfo.lon });
        await fetchAndDisplayWeather(farmInfo.lat, farmInfo.lon, farmInfo.displayName, farmInfo);
    };

    return (
        <div className="premium-card">
            <h3 className="text-sm font-black text-brand-text-primary uppercase tracking-widest mb-6 flex items-center gap-2">
                <MapPin size={18} className="text-brand-primary" />
                {t('location.stepTitle')}
            </h3>

            <div className="flex flex-wrap gap-2 mb-6 p-1 bg-brand-surface-inset border border-brand-border rounded-2xl">
                <button
                    type="button"
                    onClick={() => { setLocationMode('current'); setWeatherData(null); setError(''); }}
                    className={`flex-1 min-w-[110px] py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all duration-300 touch-manipulation cursor-pointer ${locationMode === 'current' ? 'bg-brand-surface-elevated text-brand-primary shadow-premium border border-brand-border' : 'text-brand-text-secondary hover:text-brand-primary'}`}
                >
                    {t('location.autoGps')}
                </button>
                <button
                    type="button"
                    onClick={() => { setLocationMode('satellite'); setWeatherData(null); setError(''); }}
                    className={`flex-1 min-w-[130px] py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all duration-300 touch-manipulation cursor-pointer flex items-center justify-center gap-1.5 ${locationMode === 'satellite' ? 'bg-brand-surface-elevated text-emerald-400 shadow-premium border border-emerald-500/40' : 'text-brand-text-secondary hover:text-emerald-400'}`}
                >
                    <Satellite size={13} />
                    <span>Satellite Farm Map</span>
                </button>
                <button
                    type="button"
                    onClick={() => { setLocationMode('manual'); setWeatherData(null); setError(''); }}
                    className={`flex-1 min-w-[110px] py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all duration-300 touch-manipulation cursor-pointer ${locationMode === 'manual' ? 'bg-brand-surface-elevated text-brand-primary shadow-premium border border-brand-border' : 'text-brand-text-secondary hover:text-brand-primary'}`}
                >
                    {t('location.manualEntry')}
                </button>
            </div>

            {!weatherData ? (
                <div className="space-y-5">
                    {locationMode === 'current' ? (
                        <button
                            type="button"
                            onClick={handleAutoGPS}
                            disabled={isLoading}
                            className="w-full py-4 bg-brand-primary text-slate-950 rounded-2xl font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-3 hover:opacity-90 transition-all active:scale-[0.98] disabled:opacity-70 shadow-premium touch-manipulation cursor-pointer"
                        >
                            {isLoading ? <Loader2 className="animate-spin" size={16} /> : <Navigation size={16} className="transition-transform group-hover:rotate-12" />}
                            {isLoading ? str.detecting : t('location.detectMyLocation')}
                        </button>
                    ) : locationMode === 'satellite' ? (
                        <SatelliteFarmPicker
                            initialCenter={selectedCoords ? [selectedCoords.lat, selectedCoords.lon] : [17.9689, 79.5941]}
                            initialZoom={selectedCoords ? 17 : 15}
                            height="380px"
                            confirmLabel="Lock Farm & Fetch Weather"
                            onConfirmFarm={handleSatelliteConfirm}
                        />
                    ) : (
                        <div className="space-y-5">
                            <div className="space-y-1.5">
                                <label className="text-[10px] font-black text-brand-text-secondary uppercase tracking-widest ml-1">{str.smartSearch}</label>
                                <LocationSearch onSelect={handleAutocompleteSelect} placeholder={str.searchPlaceholder} />
                            </div>

                            <div className="flex items-center gap-4 py-2">
                                <div className="h-px bg-brand-border flex-1"></div>
                                <span className="text-[10px] font-black text-brand-text-secondary uppercase tracking-widest">{str.orEditManually}</span>
                                <div className="h-px bg-brand-border flex-1"></div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-black text-brand-text-secondary uppercase tracking-widest ml-1">{str.district}</label>
                                    <input
                                        type="text"
                                        placeholder={str.enterDistrict}
                                        value={manualLocation.district}
                                        className="w-full px-4 py-3.5 rounded-xl border border-brand-border bg-brand-surface-inset outline-none focus:border-brand-primary focus:bg-brand-surface transition-all text-xs font-bold text-brand-text-primary placeholder:text-brand-text-secondary"
                                        onChange={(e) => {
                                            setManualLocation({ ...manualLocation, district: e.target.value });
                                            setSelectedCoords(null);
                                        }}
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-black text-brand-text-secondary uppercase tracking-widest ml-1">{str.state}</label>
                                    <input
                                        type="text"
                                        placeholder={str.enterState}
                                        value={manualLocation.state}
                                        className="w-full px-4 py-3.5 rounded-xl border border-brand-border bg-brand-surface-inset outline-none focus:border-brand-primary focus:bg-brand-surface transition-all text-xs font-bold text-brand-text-primary placeholder:text-brand-text-secondary"
                                        onChange={(e) => {
                                            setManualLocation({ ...manualLocation, state: e.target.value });
                                            setSelectedCoords(null);
                                        }}
                                    />
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={handleManualSubmit}
                                disabled={isLoading}
                                className="w-full py-4 bg-brand-primary text-slate-950 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:opacity-90 transition-all shadow-premium touch-manipulation cursor-pointer"
                            >
                                {isLoading ? <Loader2 className="animate-spin mx-auto" size={16} /> : str.getWeatherData}
                            </button>
                        </div>
                    )}
                </div>
            ) : (
                <div className="mt-4 bg-gradient-to-br from-emerald-600 via-emerald-700 to-cyan-700 dark:from-brand-surface dark:via-brand-surface-inset dark:to-brand-surface-elevated border border-brand-border rounded-[2rem] p-7 text-white dark:text-brand-text-primary relative overflow-hidden shadow-premium-hover hover:scale-[1.01] transition-transform duration-300">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 dark:bg-brand-primary/10 rounded-full blur-2xl -mr-6 -mt-6 pointer-events-none" />
                    
                    <div className="relative z-20">
                        {/* Header bar: Live Weather badge & Change button */}
                        <div className="flex items-center justify-between gap-3 mb-3">
                            <span className="text-[10px] font-black opacity-80 uppercase tracking-widest flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-emerald-300 dark:bg-brand-primary animate-pulse inline-block" />
                                {str.liveWeather}
                            </span>
                            <button
                                type="button"
                                onClick={handleChangeLocation}
                                className="relative z-30 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-[11px] font-black uppercase tracking-wider bg-white/20 hover:bg-white/30 active:bg-white/40 dark:bg-brand-surface-inset dark:hover:bg-brand-surface-hover border border-white/25 dark:border-brand-border text-white dark:text-brand-text-primary shadow-sm active:scale-95 transition-all cursor-pointer min-h-[38px] touch-manipulation"
                                aria-label="Change Location"
                            >
                                <RefreshCw size={13} className="text-white dark:text-brand-primary" />
                                <span>{str.change}</span>
                            </button>
                        </div>

                        <p className="text-2xl font-black mb-2 tracking-tight flex items-center gap-2">
                            <MapPin size={22} className="text-emerald-300 dark:text-brand-primary shrink-0" />
                            <TD value={locationLabel} />
                        </p>

                        {farmMeta?.acres && (
                            <div className="mb-3 inline-flex flex-wrap items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-400/20 border border-emerald-300/40 text-xs font-black text-emerald-100">
                                <span>🛰️ Satellite Farm Plot: {farmMeta.acres} Acres</span>
                                <span className="opacity-75">({Number((farmMeta.acres * 40).toFixed(1))} Guntas • {Number((farmMeta.acres * 0.4047).toFixed(2))} Ha)</span>
                            </div>
                        )}

                        {gpsMeta && (
                            <div className="mb-4 space-y-2">
                                <div className="flex flex-wrap items-center gap-2 text-[10px] font-mono">
                                    <span className="px-2.5 py-1 rounded-lg bg-black/25 border border-white/15">
                                        {gpsMeta.lat.toFixed(4)}°N, {gpsMeta.lon.toFixed(4)}°E
                                    </span>
                                    <span className={`px-2.5 py-1 rounded-lg border font-bold ${
                                        gpsMeta.isApproximate
                                            ? 'bg-amber-500/25 border-amber-300/50 text-amber-100'
                                            : 'bg-emerald-500/25 border-emerald-300/40 text-emerald-100'
                                    }`}>
                                        {gpsMeta.isApproximate
                                            ? `Approx Wi-Fi/IP (±${(gpsMeta.accuracyMeters / 1000).toFixed(1)} km)`
                                            : `Exact GPS (±${gpsMeta.accuracyMeters} m)`}
                                    </span>
                                </div>
                                {gpsMeta.isApproximate && (
                                    <p className="text-[11px] text-amber-100 bg-amber-950/50 border border-amber-400/30 rounded-xl px-3 py-2 leading-snug">
                                        Your browser/PC returned an approximate network location instead of hardware GPS. If the place name above is wrong, click <strong>Change</strong> to type your exact village/district.
                                    </p>
                                )}
                            </div>
                        )}
                        
                        <div className="flex items-end gap-6">
                            <span className="text-6xl font-black tracking-tighter">{Math.round(weatherData.temperature)}°<span className="text-2xl opacity-40 ml-1">C</span></span>
                            <div className="text-[10px] font-black uppercase tracking-widest opacity-80 mb-2 space-y-2">
                                <p className="flex items-center gap-2"><Droplets size={12} className="text-cyan-300 dark:text-brand-primary animate-pulse" /> {weatherData.humidity}% {str.humidity}</p>
                                <p className="flex items-center gap-2"><CloudRain size={12} className="text-cyan-300 dark:text-brand-primary animate-bounce" /> {weatherData.rainfall}mm {str.rain}</p>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {error && (
                <div className="mt-5 p-4 bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400 text-[10px] font-black uppercase tracking-widest rounded-xl flex items-center gap-3 border border-red-100 dark:border-red-900/40">
                    <AlertCircle size={14} /> <TD value={error} />
                </div>
            )}
        </div>
    );
};

export default LocationSelector;