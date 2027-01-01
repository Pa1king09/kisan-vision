import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';
import {
  TrendingUp, ChevronDown, Loader2, IndianRupee, BarChart2,
  ArrowUp, ArrowRight, ArrowDown, MapPin, Store, ShieldCheck, AlertTriangle,
  Clock, Scale, CheckCircle2, Building2, Navigation, Factory, Phone, Info
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import toast from 'react-hot-toast';
import { getActiveApiUrl } from '../utils/mobileInit';
import { getAccuratePosition } from '../utils/gpsService';

const API = getActiveApiUrl();

const CROPS = [
  'Cotton', 'Rice', 'Wheat', 'Maize', 'Soybean', 'Sugarcane',
  'Chilli', 'Turmeric', 'Groundnut', 'Mustard', 'Sunflower',
  'Tomato', 'Onion', 'Potato', 'Chickpea', 'Lentil', 'Bajra', 'Jowar', 'Ginger', 'Cucumber'
];
const SOIL_TYPES = ['Loamy', 'Black (Vertisol)', 'Clay', 'Sandy', 'Red', 'Alluvial', 'Laterite'];
const SEASONS = ['Kharif', 'Rabi', 'Zaid'];
const RAINFALL = ['Low', 'Medium', 'High'];
const STATES = [
  'Telangana', 'Punjab', 'Haryana', 'Andhra Pradesh', 'Maharashtra',
  'Gujarat', 'Rajasthan', 'Madhya Pradesh', 'Uttar Pradesh', 'Karnataka',
  'Tamil Nadu', 'Bihar', 'West Bengal', 'Odisha'
];

const TREND_CONFIG = {
  rising:   { icon: ArrowUp,   color: 'text-green-400',  bg: 'bg-green-500/10',  border: 'border-green-500/20',  label: '↑ Rising' },
  stable:   { icon: ArrowRight,color: 'text-yellow-400', bg: 'bg-yellow-500/10', border: 'border-yellow-500/20', label: '→ Stable' },
  falling:  { icon: ArrowDown, color: 'text-red-400',    bg: 'bg-red-500/10',    border: 'border-red-500/20',    label: '↓ Falling' },
  volatile: { icon: BarChart2, color: 'text-orange-400', bg: 'bg-orange-500/10', border: 'border-orange-500/20', label: '⚡ Volatile' },
};

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    return (
      <div className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm shadow-xl">
        <p className="text-gray-400">{label}</p>
        <p className="text-green-400 font-bold">₹{payload[0]?.value?.toLocaleString('en-IN')}/qtl</p>
      </div>
    );
  }
  return null;
};

export default function MarketForecast() {
  const [searchParams] = useSearchParams();
  const queryCrop = searchParams.get('crop');

  const savedLoc = (() => {
    try {
      return JSON.parse(localStorage.getItem('kisan_user_location') || 'null');
    } catch {
      return null;
    }
  })();

  const matchedSavedState = savedLoc?.state
    ? (STATES.find((s) => s.toLowerCase() === savedLoc.state.toLowerCase()) || 'Telangana')
    : 'Telangana';

  const [form, setForm] = useState({
    crop: queryCrop ? (CROPS.find(c => c.toLowerCase() === queryCrop.toLowerCase()) || 'Cotton') : 'Cotton',
    land_area_acres: 2,
    soil_type: 'Black (Vertisol)',
    rainfall_level: 'Medium',
    season: 'Kharif',
    fertilizer_used: true,
    state: matchedSavedState,
    district: savedLoc?.district || savedLoc?.city || 'Warangal'
  });

  const [loading, setLoading] = useState(false);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [data, setData] = useState(null);

  const setField = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const fetchForecast = async (formData) => {
    setLoading(true);
    try {
      const res = await axios.post(`${API}/yield-forecast`, formData);
      setData(res.data.data);
    } catch {
      toast.error('Failed to generate market forecast.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const updated = queryCrop
      ? { ...form, crop: CROPS.find(c => c.toLowerCase() === queryCrop.toLowerCase()) || form.crop }
      : form;
    if (queryCrop) setForm(updated);
    fetchForecast(updated);
  }, [queryCrop]);

  const handleDetectGps = async () => {
    setGpsLoading(true);
    try {
      const pos = await getAccuratePosition();
      const geoRes = await axios.get(`${API}/mandi-resolve-location`, {
        params: { lat: pos.lat, lon: pos.lon }
      });
      const geo = geoRes.data?.data;
      if (geo) {
        const matchedState = STATES.find((s) =>
          geo.state?.toLowerCase().includes(s.toLowerCase()) || s.toLowerCase().includes((geo.state || '').toLowerCase())
        ) || form.state;
        const resolvedDistrict = (geo.district || geo.city || form.district).replace(/\s+District$/i, '').trim();

        const updated = {
          ...form,
          state: matchedState,
          district: resolvedDistrict
        };
        setForm(updated);
        localStorage.setItem(
          'kisan_user_location',
          JSON.stringify({ lat: pos.lat, lon: pos.lon, state: matchedState, district: resolvedDistrict, city: geo.city })
        );
        toast.success(`Location set to ${resolvedDistrict}, ${matchedState}`);
        await fetchForecast(updated);
      }
    } catch (err) {
      toast.error(err?.message || 'Unable to detect GPS location. Enter district manually.');
    } finally {
      setGpsLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    fetchForecast(form);
  };

  const trend = data ? (TREND_CONFIG[data.price_trend] || TREND_CONFIG.stable) : null;
  const liveMandi = data?.live_mandi;
  const harvestHorizons = data?.harvest_horizons;
  const privateFacilities = liveMandi?.nearby_private_facilities || [];

  return (
    <div className="min-h-screen bg-[#040812] text-white pt-24 pb-16 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -15 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-8">
          <div className="inline-flex items-center gap-2 bg-green-500/10 border border-green-500/20 rounded-full px-4 py-1.5 text-green-400 text-sm mb-3">
            <TrendingUp size={14} /> Location-Live Govt APMC & Private Ginning / Mill Rates
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-white mb-2">
            Real-Time Market Forecast &amp; Nearby Ginnings / Factories
          </h1>
          <p className="text-gray-400 max-w-2xl mx-auto text-sm sm:text-base">
            Compare live Govt APMC &amp; MSP prices at your exact location alongside nearby Private Cotton Ginnings, Dal/Rice Mills, Sugar Factories &amp; Forecast Windows.
          </p>
        </motion.div>

        {/* Input Form + GPS Location Bar */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
          className="bg-gray-900/80 border border-gray-800 rounded-2xl p-6 mb-8 shadow-xl">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b border-gray-800">
            <div className="flex items-center gap-2 text-xs text-gray-300">
              <MapPin size={15} className="text-emerald-400" />
              <span>
                Active Market Location: <strong className="text-white">{form.district}, {form.state}</strong>
              </span>
            </div>
            <button
              type="button"
              disabled={gpsLoading}
              onClick={handleDetectGps}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/35 text-emerald-300 text-xs font-bold transition cursor-pointer disabled:opacity-60"
            >
              {gpsLoading ? <Loader2 size={14} className="animate-spin" /> : <Navigation size={14} />}
              <span>{gpsLoading ? 'Detecting GPS...' : 'Detect My Location (GPS)'}</span>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {[
              { label: '🌾 Crop', key: 'crop', options: CROPS },
              { label: '🪨 Soil Type', key: 'soil_type', options: SOIL_TYPES },
              { label: '🌦️ Season', key: 'season', options: SEASONS },
              { label: '🌧️ Rainfall Level', key: 'rainfall_level', options: RAINFALL },
              { label: '📍 State', key: 'state', options: STATES },
            ].map(({ label, key, options }) => (
              <div key={key}>
                <label className="block text-xs font-medium text-gray-400 mb-1.5">{label}</label>
                <div className="relative">
                  <select
                    value={form[key]}
                    onChange={e => {
                      const next = { ...form, [key]: e.target.value };
                      setForm(next);
                      if (key === 'crop' || key === 'state') {
                        fetchForecast(next);
                      }
                    }}
                    className="w-full bg-gray-950 border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-gray-200 appearance-none focus:outline-none focus:border-green-500 transition-colors"
                  >
                    {options.map(o => <option key={o}>{o}</option>)}
                  </select>
                  <ChevronDown className="absolute right-3 top-3 text-gray-500 pointer-events-none" size={13} />
                </div>
              </div>
            ))}

            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1.5">🏢 District / Market Hub</label>
              <input
                type="text"
                value={form.district}
                onChange={e => setField('district', e.target.value)}
                placeholder="e.g. Adilabad, Warangal, Nagpur"
                className="w-full bg-gray-950 border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-gray-200 focus:outline-none focus:border-green-500 transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1.5">📐 Land Area (Acres)</label>
              <input
                type="number"
                step="0.5"
                min="0.5"
                placeholder="e.g. 2"
                value={form.land_area_acres === '' ? '' : form.land_area_acres}
                onFocus={(e) => e.target.select()}
                onChange={e => setField('land_area_acres', e.target.value === '' ? '' : e.target.value)}
                onBlur={e => {
                  const num = parseFloat(e.target.value);
                  setField('land_area_acres', isNaN(num) || num <= 0 ? 1 : num);
                }}
                className="w-full bg-gray-950 border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-gray-200 focus:outline-none focus:border-green-500 transition-colors"
              />
            </div>

            <div className="flex items-end">
              <label className="flex items-center gap-3 cursor-pointer w-full pb-2">
                <div
                  onClick={() => setField('fertilizer_used', !form.fertilizer_used)}
                  className={`relative w-11 h-6 rounded-full transition-all flex-shrink-0 ${form.fertilizer_used ? 'bg-green-500' : 'bg-gray-600'}`}
                >
                  <div className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-all ${form.fertilizer_used ? 'translate-x-5' : ''}`} />
                </div>
                <span className="text-xs text-gray-300">Using Fertilizer?</span>
              </label>
            </div>

            <div className="col-span-2 sm:col-span-3 lg:col-span-4">
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-bold py-3.5 rounded-xl flex items-center justify-center gap-2 disabled:opacity-50 transition-all shadow-lg cursor-pointer"
              >
                {loading
                  ? <><Loader2 size={18} className="animate-spin" /> Fetching Location Prices &amp; Private Ginnings...</>
                  : <><TrendingUp size={18} /> Update Live Location Prices &amp; Forecast</>}
              </button>
            </div>
          </form>
        </motion.div>

        {/* Results */}
        {data && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">

            {/* 1. Live Govt APMC Mandi & MSP Section */}
            {liveMandi && (
              <div className="bg-gray-900/80 border border-gray-800 rounded-2xl p-6 relative overflow-hidden shadow-xl">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-gray-800">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-green-500/10 text-green-400 flex items-center justify-center border border-green-500/20">
                      <Building2 size={24} />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-lg font-bold text-white flex items-center gap-2">
                          <Store size={18} className="text-green-400" /> {liveMandi.primary_mandi}
                        </h2>
                        <span
                          className={`inline-flex items-center gap-1 text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full border ${
                            liveMandi.is_live_govt
                              ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                              : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                          }`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full animate-pulse ${liveMandi.is_live_govt ? 'bg-emerald-400' : 'bg-amber-400'}`} />
                          {liveMandi.is_live_govt ? 'Live Govt Agmarknet API' : 'Regional APMC Benchmark'}
                        </span>
                      </div>
                      <p className="text-xs text-gray-400 mt-0.5">
                        {liveMandi.commodity} · {liveMandi.district}, {liveMandi.state} • Updated {liveMandi.last_updated}
                      </p>
                    </div>
                  </div>

                  {/* MSP Status Pill */}
                  <div className="flex items-center gap-2">
                    {liveMandi.msp_status === 'above_msp' && (
                      <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-bold">
                        <ShieldCheck size={14} /> +₹{liveMandi.msp_diff}/qtl Above Govt MSP (+{liveMandi.msp_percentage}%)
                      </span>
                    )}
                    {liveMandi.msp_status === 'below_msp' && (
                      <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20 text-xs font-bold">
                        <AlertTriangle size={14} /> ₹{Math.abs(liveMandi.msp_diff)}/qtl Below Govt MSP (-{liveMandi.msp_percentage}%)
                      </span>
                    )}
                    {liveMandi.msp_status === 'no_msp' && (
                      <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gray-800 text-gray-300 border border-gray-700 text-xs font-medium">
                        Market-Driven Crop (No Govt MSP)
                      </span>
                    )}
                  </div>
                </div>

                {/* Honest Source Note if not Live API Key */}
                {!liveMandi.is_live_govt && (
                  <div className="mt-4 flex items-start gap-2 text-xs text-amber-200/90 bg-amber-500/10 border border-amber-500/20 rounded-xl px-3.5 py-2.5">
                    <Info size={15} className="text-amber-400 shrink-0 mt-0.5" />
                    <span>{liveMandi.source}</span>
                  </div>
                )}

                {/* Mandi Price Strip */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 my-5">
                  <div className="bg-gray-950/80 border border-gray-800 rounded-xl p-4 text-center">
                    <span className="text-[11px] font-medium text-gray-400 uppercase tracking-wider">Modal Govt Mandi</span>
                    <p className="text-2xl font-black text-green-400 mt-1">₹{liveMandi.modal_price?.toLocaleString('en-IN')}</p>
                    <span className="text-[11px] text-emerald-300 font-semibold block">₹{liveMandi.modal_price_kg}/kg • per quintal</span>
                  </div>
                  <div className="bg-gray-950/80 border border-gray-800 rounded-xl p-4 text-center">
                    <span className="text-[11px] font-medium text-gray-400 uppercase tracking-wider">Mandi Price Range</span>
                    <p className="text-lg font-bold text-gray-200 mt-1">₹{liveMandi.min_price?.toLocaleString('en-IN')} – ₹{liveMandi.max_price?.toLocaleString('en-IN')}</p>
                    <span className="text-[10px] text-gray-400">Daily Min – Max (₹/qtl)</span>
                  </div>
                  <div className="bg-gray-950/80 border border-gray-800 rounded-xl p-4 text-center">
                    <span className="text-[11px] font-medium text-gray-400 uppercase tracking-wider">Govt Notified MSP</span>
                    <p className="text-xl font-bold text-blue-400 mt-1">
                      {liveMandi.msp ? `₹${liveMandi.msp?.toLocaleString('en-IN')}` : 'Market Driven'}
                    </p>
                    <span className="text-[10px] text-gray-400">Official Govt MSP Benchmark</span>
                  </div>
                  <div className="bg-gray-950/80 border border-gray-800 rounded-xl p-4 text-center">
                    <span className="text-[11px] font-medium text-gray-400 uppercase tracking-wider">Nearby Buying Points</span>
                    <p className="text-lg font-bold text-amber-300 mt-1">
                      {(liveMandi.nearby_mandis?.length || 0) + privateFacilities.length} Active Yards
                    </p>
                    <span className="text-[10px] text-gray-400">APMC + Private Ginnings/Mills</span>
                  </div>
                </div>

                {/* Mandi Advice */}
                <div className="p-3.5 bg-gray-950/70 rounded-xl border border-gray-800 mb-5 text-xs text-gray-300 flex items-start gap-2.5">
                  <CheckCircle2 size={16} className="text-green-400 mt-0.5 shrink-0" />
                  <p>{liveMandi.msp_advice}</p>
                </div>

                {/* Nearby APMC Mandis */}
                {liveMandi.nearby_mandis && liveMandi.nearby_mandis.length > 0 && (
                  <div>
                    <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2.5">
                      Nearby Govt APMC Mandis ({liveMandi.state})
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {liveMandi.nearby_mandis.map((nm, idx) => (
                        <div key={idx} className="p-3.5 bg-gray-950/60 rounded-xl border border-gray-800 flex items-center justify-between text-xs">
                          <div>
                            <p className="font-semibold text-gray-200">{nm.mandi}</p>
                            <span className="text-[10px] text-gray-400">~{nm.distance_km} km away</span>
                          </div>
                          <div className="text-right">
                            <span className="font-bold text-green-400">₹{nm.modal_price?.toLocaleString('en-IN')}/qtl</span>
                            <span className="block text-[10px] text-gray-400">₹{(nm.modal_price / 100).toFixed(1)}/kg</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 2. NEW: Nearby Private Ginnings, Dal/Rice Mills & Factories (Private Selling Points) */}
            {privateFacilities.length > 0 && (
              <div className="bg-gray-900/80 border border-amber-500/25 rounded-2xl p-6 shadow-xl space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-gray-800">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-amber-500/15 text-amber-300 border border-amber-500/30 flex items-center justify-center">
                      <Factory size={22} />
                    </div>
                    <div>
                      <h2 className="text-lg font-bold text-white">
                        Nearby Private Ginnings, Mills &amp; Factories ({liveMandi.commodity})
                      </h2>
                      <p className="text-xs text-gray-400">
                        Compare private factory gate prices near {liveMandi.district}, {liveMandi.state} vs Today's Govt APMC rate (₹{liveMandi.modal_price?.toLocaleString('en-IN')}/qtl)
                      </p>
                    </div>
                  </div>
                  <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/25 self-start sm:self-auto">
                    Zero Mandi Commission Comparison
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {privateFacilities.map((fac, idx) => (
                    <div key={idx} className="rounded-2xl bg-gray-950/80 border border-gray-800 hover:border-amber-500/40 p-4 flex flex-col justify-between gap-3 transition">
                      <div className="space-y-2.5">
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/25">
                            {fac.facility_type}
                          </span>
                          <span className="text-[11px] text-gray-400 font-medium">~{fac.distance_km} km</span>
                        </div>

                        <div>
                          <h3 className="font-bold text-white text-sm leading-snug">{fac.name}</h3>
                          <p className="text-[11px] text-gray-400 mt-0.5">{fac.district}, {fac.state}</p>
                        </div>

                        <div className="rounded-xl bg-gray-900 border border-gray-800 p-3 flex items-baseline justify-between">
                          <div>
                            <div className="text-[10px] text-gray-400 uppercase font-semibold">Factory Gate Rate</div>
                            <div className="text-xl font-black text-amber-300">
                              ₹{fac.buying_price_qtl?.toLocaleString('en-IN')}<span className="text-xs font-normal text-gray-400">/qtl</span>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-xs font-bold text-gray-200">₹{fac.buying_price_kg}/kg</div>
                            <div className={`text-[10px] font-bold ${fac.diff_vs_apmc_qtl >= 0 ? 'text-emerald-400' : 'text-rose-300'}`}>
                              {fac.diff_vs_apmc_qtl >= 0 ? `+₹${fac.diff_vs_apmc_qtl}/qtl vs APMC` : `${fac.diff_vs_apmc_qtl}/qtl vs APMC`}
                            </div>
                          </div>
                        </div>

                        <div className="space-y-1 text-[11px] text-gray-300">
                          <p><span className="text-gray-500">Quality Rule:</span> {fac.quality_norm}</p>
                          <p><span className="text-gray-500">Payment:</span> <strong className="text-emerald-300">{fac.payment_terms}</strong></p>
                          <p className="text-[10px] text-gray-400">{fac.msp_status_note}</p>
                        </div>
                      </div>

                      <a
                        href={`tel:${(fac.contact_phone || '').replace(/[^\d+]/g, '')}`}
                        className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500 text-amber-300 hover:text-slate-950 border border-amber-500/30 text-xs font-bold transition"
                      >
                        <Phone size={13} /> Call Yard ({fac.contact_phone})
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 3. Short-Term Price Forecasting (60 vs 90 vs 120 Days Harvest Windows) */}
            {harvestHorizons && (
              <div className="bg-gray-900/80 border border-gray-800 rounded-2xl p-6 shadow-xl">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center">
                      <Clock size={20} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-lg font-bold text-white">Short-Term Harvest Horizon Forecast</h2>
                        <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-400 border border-purple-500/20">
                          Synced to Local Rate
                        </span>
                      </div>
                      <p className="text-xs text-gray-400">
                        Projected off your real-time ₹{liveMandi?.modal_price?.toLocaleString('en-IN')}/qtl local market rate
                      </p>
                    </div>
                  </div>

                  <div className="px-3.5 py-1.5 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-300 text-xs font-bold self-start sm:self-auto">
                    Timing Advantage: Up to {harvestHorizons.potential_timing_gain} Gain
                  </div>
                </div>

                {/* 3 Harvest Horizon Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-5">
                  {harvestHorizons.horizons.map((h, idx) => {
                    const isGlut = idx === 1;
                    return (
                      <div key={idx} className={`p-5 rounded-2xl border transition-all ${
                        isGlut ? 'bg-red-500/5 border-red-500/20' : 'bg-green-500/5 border-green-500/20'
                      }`}>
                        <div className="flex justify-between items-start mb-3">
                          <span className="text-xs font-black uppercase tracking-wider text-gray-300">{h.label}</span>
                          {isGlut ? (
                            <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-md bg-red-500/10 text-red-400 border border-red-500/20">Glut Risk</span>
                          ) : (
                            <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-md bg-green-500/10 text-green-400 border border-green-500/20">Recommended</span>
                          )}
                        </div>

                        <div className="mb-3">
                          <span className="text-2xl font-black text-white">₹{h.projected_price?.toLocaleString('en-IN')}</span>
                          <span className="text-xs text-gray-400"> / quintal (₹{(h.projected_price / 100).toFixed(1)}/kg)</span>
                        </div>

                        <div className="space-y-1.5 text-xs text-gray-300 mb-4 pb-4 border-b border-gray-800">
                          <div className="flex justify-between">
                            <span className="text-gray-400">Demand Regime:</span>
                            <span className="font-semibold text-gray-200">{h.demand_status}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-400">Mandi Arrivals:</span>
                            <span className="font-semibold text-gray-200">{h.arrival_pressure}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-400">Projected Revenue:</span>
                            <span className="font-bold text-green-400">₹{h.est_total_revenue?.toLocaleString('en-IN')}</span>
                          </div>
                        </div>

                        <p className="text-[11px] text-gray-400 leading-snug">{h.strategy}</p>
                      </div>
                    );
                  })}
                </div>

                <div className="p-4 rounded-xl bg-gray-950/70 border border-gray-800 text-xs text-gray-300 flex items-start gap-3">
                  <Scale size={18} className="text-purple-400 mt-0.5 shrink-0" />
                  <div>
                    <span className="font-bold text-white block mb-0.5">Strategic Harvest Timing Recommendation:</span>
                    <p>{harvestHorizons.decision_summary}</p>
                  </div>
                </div>
              </div>
            )}

            {/* 4. Key Yield & Profit Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-gray-900/80 border border-gray-800 rounded-xl p-4 text-center">
                <div className="text-2xl font-bold text-green-400">{data.expected_yield_per_acre}</div>
                <div className="text-xs text-gray-400 mt-1">{data.yield_unit?.split('/')[0]} per Acre</div>
              </div>
              <div className="bg-gray-900/80 border border-gray-800 rounded-xl p-4 text-center">
                <div className="text-2xl font-bold text-blue-400">{data.total_yield}</div>
                <div className="text-xs text-gray-400 mt-1">Total Quintals</div>
              </div>
              <div className="bg-gray-900/80 border border-gray-800 rounded-xl p-4 text-center">
                <div className="text-xl font-bold text-yellow-400">{data.estimated_revenue}</div>
                <div className="text-xs text-gray-400 mt-1">Est. Gross Revenue</div>
              </div>
              <div className={`border rounded-xl p-4 text-center ${data.profit_value >= 0 ? 'bg-green-500/10 border-green-500/20' : 'bg-red-500/10 border-red-500/20'}`}>
                <div className={`text-xl font-bold ${data.profit_value >= 0 ? 'text-green-400' : 'text-red-400'}`}>{data.net_profit}</div>
                <div className="text-xs text-gray-400 mt-1">Net Farm Profit</div>
              </div>
            </div>

            {/* 5. Monthly Price Trend Chart */}
            {data.price_trend_chart && (
              <div className="bg-gray-900/80 border border-gray-800 rounded-xl p-5 shadow-xl">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                    <BarChart2 size={16} className="text-green-400" /> 12-Month Regional Price Trend (₹/quintal)
                  </h3>
                  {trend && (
                    <span className={`text-xs px-2.5 py-1 rounded-full border ${trend.bg} ${trend.border} ${trend.color}`}>
                      {trend.label}
                    </span>
                  )}
                </div>
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={data.price_trend_chart}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                    <XAxis dataKey="month" tick={{ fill: '#9CA3AF', fontSize: 11 }} />
                    <YAxis tick={{ fill: '#9CA3AF', fontSize: 11 }} />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="price" fill="#10B981" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
}
