import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import {
  Wrench,
  Search,
  Award,
  AlertTriangle,
  ShieldCheck,
  MapPin,
  Phone,
  MessageCircle,
  Navigation,
  Calculator,
  Store,
  Plus,
  X,
  CheckCircle2,
  ExternalLink,
  Loader2,
  Sparkles,
  FileCheck2
} from 'lucide-react';
import { getActiveApiUrl } from '../utils/mobileInit';
import { getAccuratePosition } from '../utils/gpsService';
import { useAuth } from '../context/AuthContext';
import { playSuccessChime } from '../utils/soundFx';
import T from '../components/T';

const STATES = [
  'All States',
  'Telangana',
  'Andhra Pradesh',
  'Maharashtra',
  'Gujarat',
  'Punjab',
  'Madhya Pradesh',
  'Karnataka',
  'Uttar Pradesh',
  'Rajasthan',
  'Tamil Nadu'
];

export default function HardwareHub() {
  const { user } = useAuth();
  const API = getActiveApiUrl();

  const [activeTab, setActiveTab] = useState('guide'); // 'guide' | 'shops' | 'calculator'
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All Categories');
  const [searchQuery, setSearchQuery] = useState('');
  const [loadingCatalog, setLoadingCatalog] = useState(true);

  // Nearby Shops & Quotes
  const [selectedState, setSelectedState] = useState('All States');
  const [districtInput, setDistrictInput] = useState('');
  const [filterItemId, setFilterItemId] = useState('all');
  const [verifiedQuotes, setVerifiedQuotes] = useState([]);
  const [osmStores, setOsmStores] = useState([]);
  const [shopsLoading, setShopsLoading] = useState(false);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [coordsUsed, setCoordsUsed] = useState(null);

  // Shopkeeper Quote Modal
  const [showQuoteModal, setShowQuoteModal] = useState(false);
  const [submittingQuote, setSubmittingQuote] = useState(false);
  const [quoteForm, setQuoteForm] = useState({
    shopName: '',
    ownerName: user?.name || '',
    shopPhone: '',
    itemId: 'submersible_5hp',
    brand: '',
    specNote: '',
    sellingPrice: '',
    gstBillAvailable: true,
    homeDelivery: true,
    town: '',
    district: '',
    state: 'Telangana'
  });

  // Kit Budget Calculator
  const [calcForm, setCalcForm] = useState({
    kitType: 'borewell',
    boreDepthFt: 320,
    acres: 2,
    farmerCategory: 'small_marginal'
  });
  const [calcResult, setCalcResult] = useState(null);
  const [calcLoading, setCalcLoading] = useState(false);

  useEffect(() => {
    fetchCatalog();
    fetchNearbyShops({});
    runKitEstimate(calcForm);
  }, []);

  const fetchCatalog = async () => {
    setLoadingCatalog(true);
    try {
      const res = await axios.get(`${API}/hardware/catalog`);
      if (res.data?.success) {
        setItems(res.data.data || []);
        setCategories(res.data.categories || []);
      }
    } catch {
      toast.error('Failed to load hardware price catalog');
    } finally {
      setLoadingCatalog(false);
    }
  };

  const fetchNearbyShops = async (overrideParams = {}) => {
    setShopsLoading(true);
    try {
      const savedLoc = (() => {
        try {
          return JSON.parse(localStorage.getItem('kisan_user_location') || 'null');
        } catch {
          return null;
        }
      })();

      const params = {
        state: overrideParams.state ?? (selectedState === 'All States' ? 'all' : selectedState),
        district: overrideParams.district ?? districtInput,
        itemId: overrideParams.itemId ?? filterItemId,
        lat: overrideParams.lat ?? coordsUsed?.lat ?? savedLoc?.lat,
        lon: overrideParams.lon ?? coordsUsed?.lon ?? savedLoc?.lon
      };
      const res = await axios.get(`${API}/hardware/nearby-shops`, { params });
      if (res.data?.success) {
        setVerifiedQuotes(res.data.verifiedQuotes || []);
        setOsmStores(res.data.osmNearbyStores || []);
        if (res.data.coordinatesUsed) setCoordsUsed(res.data.coordinatesUsed);
      }
    } catch {
      toast.error('Failed to load nearby hardware stores');
    } finally {
      setShopsLoading(false);
    }
  };

  const handleDetectGpsShops = async () => {
    setGpsLoading(true);
    try {
      const pos = await getAccuratePosition();
      const geoRes = await axios.get(`${API}/mandi-resolve-location`, {
        params: { lat: pos.lat, lon: pos.lon }
      });
      const geo = geoRes.data?.data;
      const dist = (geo?.district || geo?.city || '').replace(/\s+(District|Mandal)$/i, '').trim();
      const matchedState = STATES.find((s) =>
        geo?.state?.toLowerCase().includes(s.toLowerCase())
      ) || 'All States';

      setSelectedState(matchedState);
      if (dist) setDistrictInput(dist);
      setCoordsUsed({ lat: pos.lat, lon: pos.lon });
      await fetchNearbyShops({
        lat: pos.lat,
        lon: pos.lon,
        state: matchedState === 'All States' ? 'all' : matchedState,
        district: dist
      });
      toast.success(`Showing hardware stores near ${dist || 'your GPS location'}`);
    } catch (err) {
      toast.error(err?.message || 'Unable to read GPS. Enter your district manually.');
    } finally {
      setGpsLoading(false);
    }
  };

  const handlePostQuote = async (e) => {
    e.preventDefault();
    setSubmittingQuote(true);
    try {
      const res = await axios.post(`${API}/hardware/quotes`, quoteForm);
      if (res.data?.success) {
        playSuccessChime?.();
        toast.success('Store price quote published for farmers!');
        setShowQuoteModal(false);
        fetchNearbyShops();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not post quote');
    } finally {
      setSubmittingQuote(false);
    }
  };

  const runKitEstimate = async (payload = calcForm) => {
    setCalcLoading(true);
    try {
      const res = await axios.post(`${API}/hardware/estimate-kit`, payload);
      if (res.data?.success) {
        setCalcResult(res.data.data);
      }
    } catch {
      toast.error('Failed to calculate estimate');
    } finally {
      setCalcLoading(false);
    }
  };

  const openShopsForItem = (item) => {
    setFilterItemId(item.id);
    setActiveTab('shops');
    fetchNearbyShops({ itemId: item.id });
  };

  const filteredItems = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return items.filter((item) => {
      if (selectedCategory !== 'All Categories' && item.category !== selectedCategory) return false;
      if (!q) return true;
      const brands = (item.recommendedCompanies || []).map((c) => c.brand).join(' ');
      return `${item.name} ${item.category} ${item.exactSpec} ${brands} ${item.bestTypeToBuy}`
        .toLowerCase()
        .includes(q);
    });
  }, [items, selectedCategory, searchQuery]);

  const cleanPhone = (p) => (p || '').replace(/[^\d+]/g, '');
  const buildWaUrl = (quote) => {
    const digits = (quote.shopPhone || '').replace(/\D/g, '');
    const num = digits.length === 10 ? `91${digits}` : digits;
    const msg = encodeURIComponent(
      `Namaste ${quote.shopName}, I saw your price ₹${quote.sellingPrice} for ${quote.itemName} (${quote.brand}) on KisanVision Hardware Hub. Is stock available today?`
    );
    return `https://wa.me/${num}?text=${msg}`;
  };

  return (
    <div className="min-h-screen bg-[#040812] text-slate-100 pt-24 pb-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Hero Banner */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl bg-gradient-to-br from-slate-900 via-emerald-950/50 to-amber-950/35 border border-emerald-500/25 p-6 sm:p-8 shadow-2xl"
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2.5 max-w-3xl">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-400/30">
                <Wrench className="w-3.5 h-3.5" /> Kisan Hardware &amp; Borewell Guide
              </span>
              <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
                <T>Borewell Motors, Pipes, Sprinklers &amp; Real Nearby Shop Prices</T>
              </h1>
              <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
                <T>
                  Check standard ISI hardware rates, see which company and material type is best to buy vs avoid, compare real nearby hardware store quotes, and calculate PMKSY subsidy budgets.
                </T>
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                onClick={() => setShowQuoteModal(true)}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-sm cursor-pointer transition shadow-lg shadow-amber-500/20"
              >
                <Plus className="w-4 h-4" />
                <span><T>Shopkeeper: Post Store Price</T></span>
              </button>
            </div>
          </div>
        </motion.div>

        {/* Tabs */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-slate-900/80 border border-slate-800 rounded-2xl p-3">
          <div className="flex flex-wrap bg-slate-950 p-1 rounded-xl border border-slate-800 gap-1">
            <button
              onClick={() => setActiveTab('guide')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-bold cursor-pointer transition ${
                activeTab === 'guide' ? 'bg-emerald-500 text-slate-950' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Award className="w-4 h-4" /> Prices, Best Brands &amp; Types
            </button>
            <button
              onClick={() => setActiveTab('shops')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-bold cursor-pointer transition ${
                activeTab === 'shops' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Store className="w-4 h-4" /> Nearby Shops &amp; Live Rates ({verifiedQuotes.length + osmStores.length})
            </button>
            <button
              onClick={() => setActiveTab('calculator')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-bold cursor-pointer transition ${
                activeTab === 'calculator' ? 'bg-cyan-500 text-slate-950' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Calculator className="w-4 h-4" /> Borewell &amp; Drip Cost Calculator
            </button>
          </div>

          {activeTab === 'guide' && (
            <div className="relative min-w-[230px]">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search pump, Finolex, sprinkler, wire..."
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
              />
            </div>
          )}
        </div>

        {/* TAB 1: PRICES, BEST COMPANIES & BEST TYPE GUIDE */}
        {activeTab === 'guide' && (
          <div className="space-y-5">
            {/* Category Filter Pills */}
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                      : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {loadingCatalog ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="h-72 rounded-3xl bg-slate-900/60 border border-slate-800 animate-pulse" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {filteredItems.map((item) => (
                  <motion.div
                    key={item.id}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="rounded-3xl bg-slate-900/90 border border-slate-800 hover:border-emerald-500/35 overflow-hidden flex flex-col justify-between shadow-xl"
                  >
                    <div>
                      {/* Product Image Header + Category / ISI Badges */}
                      <div className="relative w-full h-44 bg-[#07111e] border-b border-slate-800 overflow-hidden">
                        <img
                          src={item.image || `/hardware/${item.id}.svg`}
                          alt={item.name}
                          loading="lazy"
                          className="w-full h-full object-cover object-center"
                        />
                        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                          <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/35 backdrop-blur-md">
                            {item.category}
                          </span>
                          <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-slate-950/80 text-cyan-300 border border-slate-700 backdrop-blur-md">
                            {item.isiStandard}
                          </span>
                        </div>
                      </div>

                      <div className="p-6 space-y-4">
                        {/* Title & Top Company Pills */}
                        <div>
                          <h2 className="text-lg font-extrabold text-white leading-snug">{item.name}</h2>
                          <p className="text-xs text-slate-400 mt-0.5">{item.exactSpec}</p>
                          <div className="flex flex-wrap items-center gap-1.5 mt-2.5">
                            <span className="text-[11px] font-bold text-amber-300">Top Companies:</span>
                            {(item.recommendedCompanies || []).map((c, idx) => (
                              <span
                                key={idx}
                                className="text-[11px] font-bold px-2.5 py-0.5 rounded-lg bg-amber-500/15 text-amber-200 border border-amber-500/30"
                              >
                                {c.brand}
                              </span>
                            ))}
                          </div>
                        </div>

                      {/* Real-World Street Price Box */}
                      <div className="grid grid-cols-2 gap-3">
                        <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/25 p-3.5">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                            Real-World Street Price
                          </p>
                          <p className="text-xl font-extrabold text-white mt-1">
                            ₹{item.marketPrice.min.toLocaleString('en-IN')} – ₹{item.marketPrice.max.toLocaleString('en-IN')}
                          </p>
                          <p className="text-[11px] text-slate-400 mt-0.5">{item.unit}</p>
                        </div>
                        <div className="rounded-2xl bg-slate-950/80 border border-slate-800 p-3.5">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            Official Brand MRP Range
                          </p>
                          <p className="text-lg font-bold text-slate-200 mt-1">
                            ₹{item.mrpRange.min.toLocaleString('en-IN')} – ₹{item.mrpRange.max.toLocaleString('en-IN')}
                          </p>
                          <p className="text-[11px] text-amber-300 mt-0.5">Compare dealer discount vs MRP</p>
                        </div>
                      </div>

                      {/* Best Type vs What to Avoid */}
                      <div className="space-y-2.5">
                        <div className="rounded-2xl bg-emerald-950/40 border border-emerald-500/25 p-3.5">
                          <div className="flex items-center gap-1.5 text-xs font-extrabold text-emerald-300 mb-1">
                            <CheckCircle2 className="w-4 h-4 shrink-0" />
                            <span>Which Type Is Best to Buy</span>
                          </div>
                          <p className="text-xs text-slate-200 leading-relaxed">{item.bestTypeToBuy}</p>
                        </div>

                        <div className="rounded-2xl bg-rose-950/30 border border-rose-500/25 p-3.5">
                          <div className="flex items-center gap-1.5 text-xs font-extrabold text-rose-300 mb-1">
                            <AlertTriangle className="w-4 h-4 shrink-0" />
                            <span>Type to Avoid (Saves Repair Money)</span>
                          </div>
                          <p className="text-xs text-rose-200/90 leading-relaxed">{item.avoidTypeWarning}</p>
                        </div>
                      </div>

                      {/* Top Recommended Companies */}
                      <div className="rounded-2xl bg-slate-950/80 border border-slate-800 p-4 space-y-2">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                          <Award className="w-3.5 h-3.5" /> Best Companies &amp; Why Farmers Trust Them
                        </h3>
                        <ul className="space-y-1.5">
                          {item.recommendedCompanies.map((c, idx) => (
                            <li key={idx} className="text-xs text-slate-300 flex items-start gap-2">
                              <span className="font-bold text-white shrink-0">• {c.brand}:</span>
                              <span className="text-slate-400">{c.why}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Quality Check & Subsidy */}
                      <div className="text-xs text-slate-300 space-y-1 bg-slate-950/50 rounded-xl p-3 border border-slate-800/80">
                        <p>
                          <strong className="text-cyan-300">Shop Check:</strong> {item.fraudCheckTip}
                        </p>
                        <p className="text-emerald-300/90">
                          <strong>Govt Subsidy:</strong> {item.subsidyNote}
                        </p>
                      </div>
                      </div>
                    </div>

                    <div className="px-6 pb-6 pt-1">
                      <button
                        onClick={() => openShopsForItem(item)}
                        className="w-full py-2.5 rounded-xl bg-amber-500/15 hover:bg-amber-500 text-amber-300 hover:text-slate-950 border border-amber-500/30 font-bold text-xs transition cursor-pointer flex items-center justify-center gap-2"
                      >
                        <Store className="w-4 h-4" /> See Nearby Hardware Shops &amp; Quotes for This
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: NEARBY HARDWARE SHOPS + VERIFIED DEALER PRICES */}
        {activeTab === 'shops' && (
          <div className="space-y-6">
            {/* Location & Item Filter Toolbar */}
            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={gpsLoading}
                onClick={handleDetectGpsShops}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs cursor-pointer disabled:opacity-60 transition"
              >
                {gpsLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Navigation className="w-4 h-4" />}
                <span>{gpsLoading ? 'Locating...' : 'Detect My GPS Shops'}</span>
              </button>

              <select
                value={selectedState}
                onChange={(e) => setSelectedState(e.target.value)}
                className="px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
              >
                {STATES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>

              <input
                type="text"
                value={districtInput}
                onChange={(e) => setDistrictInput(e.target.value)}
                placeholder="Enter district / town..."
                className="px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white min-w-[170px]"
              />

              <select
                value={filterItemId}
                onChange={(e) => setFilterItemId(e.target.value)}
                className="px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white max-w-xs"
              >
                <option value="all">All Hardware Items</option>
                {items.map((it) => (
                  <option key={it.id} value={it.id}>{it.name}</option>
                ))}
              </select>

              <button
                onClick={() => fetchNearbyShops()}
                className="px-4 py-2.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/35 text-xs font-bold cursor-pointer"
              >
                Search Shops
              </button>
            </div>

            {shopsLoading ? (
              <div className="py-16 text-center text-slate-400 flex items-center justify-center gap-2">
                <Loader2 className="w-5 h-5 animate-spin text-emerald-400" /> Loading dealer quotes &amp; OpenStreetMap stores...
              </div>
            ) : (
              <div className="space-y-8">
                {/* Section A: Verified Local Dealer Price Quotes */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <h2 className="text-lg font-extrabold text-white flex items-center gap-2">
                      <ShieldCheck className="w-5 h-5 text-amber-400" />
                      Local Hardware Dealer Price Quotes ({verifiedQuotes.length})
                    </h2>
                    <span className="text-xs text-slate-400">
                      Compare shop rates directly against standard market benchmarks
                    </span>
                  </div>

                  {verifiedQuotes.length === 0 ? (
                    <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 text-sm text-slate-400">
                      No partner quotes matched this exact filter yet — check live OpenStreetMap stores below or broaden the state/item filter.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {verifiedQuotes.map((q) => (
                        <div
                          key={q.quoteCode}
                          className="rounded-3xl bg-slate-900/90 border border-slate-800 hover:border-amber-500/40 p-5 flex flex-col justify-between gap-4 shadow-xl"
                        >
                          <div className="space-y-3">
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                                    {q.quoteCode}
                                  </span>
                                  {q.priceTag && (
                                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/25">
                                      {q.priceTag}
                                    </span>
                                  )}
                                  {q.gstBillAvailable && (
                                    <span className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-500/25">
                                      <FileCheck2 className="w-3 h-3" /> GST Bill (Subsidy OK)
                                    </span>
                                  )}
                                </div>
                                <h3 className="text-base font-extrabold text-white mt-2">{q.shopName}</h3>
                                <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                                  <MapPin className="w-3.5 h-3.5 text-amber-400" />
                                  {[q.town, q.district, q.state].filter(Boolean).join(', ')}
                                </p>
                              </div>

                              <div className="text-right shrink-0">
                                <div className="text-2xl font-black text-amber-300">
                                  ₹{q.sellingPrice?.toLocaleString('en-IN')}
                                </div>
                                <div className="text-[11px] text-slate-400">{q.priceUnit}</div>
                              </div>
                            </div>

                            <div className="rounded-xl bg-slate-950/80 border border-slate-800 p-3 text-xs flex items-center gap-3">
                              <img
                                src={q.itemImage || `/hardware/${q.itemId}.svg`}
                                alt={q.itemName}
                                className="w-24 h-14 object-cover rounded-lg border border-slate-700 shrink-0"
                              />
                              <div className="space-y-1 min-w-0">
                                <p className="text-white font-bold leading-snug">{q.itemName}</p>
                                <span className="inline-block px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-300 border border-amber-500/30 font-bold text-[11px]">
                                  Company: {q.brand}
                                </span>
                                {q.specNote && <p className="text-slate-400">{q.specNote}</p>}
                              </div>
                            </div>
                          </div>

                          <div className="flex flex-wrap gap-2 pt-1 border-t border-slate-800">
                            <a
                              href={`tel:${cleanPhone(q.shopPhone)}`}
                              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition"
                            >
                              <Phone className="w-3.5 h-3.5" /> Call Shop ({q.shopPhone})
                            </a>
                            <a
                              href={buildWaUrl(q)}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-green-600/20 hover:bg-green-600/30 text-green-300 border border-green-500/30 font-bold text-xs transition"
                            >
                              <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                            </a>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Section B: Live OpenStreetMap Hardware & Electrical Stores near GPS/District */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <h2 className="text-lg font-extrabold text-white flex items-center gap-2">
                      <MapPin className="w-5 h-5 text-cyan-400" />
                      Real Hardware &amp; Electrical Stores Near You ({osmStores.length})
                    </h2>
                    <span className="text-xs text-cyan-300 font-semibold">
                      Live OpenStreetMap Directory (18 km radius) — Call or visit for today's shelf stock
                    </span>
                  </div>

                  {osmStores.length === 0 ? (
                    <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 text-sm text-slate-400">
                      Click <strong>Detect My GPS Shops</strong> or enter your town/district above to scan real nearby hardware &amp; electrical stores via OpenStreetMap.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {osmStores.map((st) => (
                        <div
                          key={st.osmId}
                          className="rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-cyan-500/40 p-4 flex flex-col justify-between gap-3"
                        >
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-500/25">
                                {st.shopType}
                              </span>
                              <span className="text-xs font-bold text-emerald-300">{st.distanceKm} km away</span>
                            </div>
                            <h3 className="font-bold text-white text-sm">{st.name}</h3>
                            <p className="text-xs text-slate-400 leading-snug">{st.address}</p>
                          </div>

                          <div className="flex items-center gap-2 pt-2 border-t border-slate-800">
                            {st.phone && (
                              <a
                                href={`tel:${cleanPhone(st.phone)}`}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-500 text-slate-950 font-bold text-xs"
                              >
                                <Phone className="w-3 h-3" /> Call
                              </a>
                            )}
                            <a
                              href={st.mapsUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/30 font-bold text-xs"
                            >
                              <ExternalLink className="w-3.5 h-3.5" /> Open Directions Map
                            </a>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: BOREWELL & DRIP BUDGET + PMKSY SUBSIDY CALCULATOR */}
        {activeTab === 'calculator' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 rounded-3xl bg-slate-900/90 border border-slate-800 p-6 space-y-4 h-fit">
              <h2 className="text-lg font-extrabold text-white flex items-center gap-2">
                <Calculator className="w-5 h-5 text-cyan-400" /> Field Hardware &amp; Subsidy Calculator
              </h2>

              <div className="space-y-3">
                <div>
                  <label className="text-xs text-slate-400 font-semibold">Select Hardware Package</label>
                  <select
                    value={calcForm.kitType}
                    onChange={(e) => {
                      const next = { ...calcForm, kitType: e.target.value };
                      setCalcForm(next);
                      runKitEstimate(next);
                    }}
                    className="w-full mt-1 px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                  >
                    <option value="borewell">Borewell Submersible + Pipe + Cable Setup</option>
                    <option value="drip">16mm Inline Drip Irrigation + Filter Kit</option>
                    <option value="sprinkler">75mm HDPE Portable Sprinkler Set</option>
                  </select>
                </div>

                {calcForm.kitType === 'borewell' ? (
                  <div>
                    <label className="text-xs text-slate-400 font-semibold">Borewell Depth (Feet): {calcForm.boreDepthFt} ft</label>
                    <input
                      type="range"
                      min="120"
                      max="700"
                      step="20"
                      value={calcForm.boreDepthFt}
                      onChange={(e) => {
                        const next = { ...calcForm, boreDepthFt: Number(e.target.value) };
                        setCalcForm(next);
                      }}
                      onMouseUp={() => runKitEstimate(calcForm)}
                      onTouchEnd={() => runKitEstimate(calcForm)}
                      className="w-full mt-2 accent-cyan-400"
                    />
                    <div className="flex justify-between text-[11px] text-slate-500">
                      <span>120 ft (3 HP)</span>
                      <span>350 ft (5 HP)</span>
                      <span>600+ ft (7.5 HP)</span>
                    </div>
                  </div>
                ) : (
                  <>
                    <div>
                      <label className="text-xs text-slate-400 font-semibold">Farm Area (Acres)</label>
                      <input
                        type="number"
                        min="0.5"
                        step="0.5"
                        value={calcForm.acres}
                        onChange={(e) => setCalcForm({ ...calcForm, acres: e.target.value })}
                        className="w-full mt-1 px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-slate-400 font-semibold">Farmer Category (PMKSY Subsidy Tier)</label>
                      <select
                        value={calcForm.farmerCategory}
                        onChange={(e) => setCalcForm({ ...calcForm, farmerCategory: e.target.value })}
                        className="w-full mt-1 px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                      >
                        <option value="small_marginal">Small / Marginal Farmer (~55%+ Govt Subsidy)</option>
                        <option value="general">Other / Medium Farmer (~45% Govt Subsidy)</option>
                      </select>
                    </div>
                  </>
                )}

                <button
                  type="button"
                  disabled={calcLoading}
                  onClick={() => runKitEstimate(calcForm)}
                  className="w-full py-3 rounded-2xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-extrabold text-sm cursor-pointer transition"
                >
                  {calcLoading ? 'Calculating...' : 'Calculate Exact Material & Budget'}
                </button>
              </div>
            </div>

            <div className="lg:col-span-7">
              {calcResult && (
                <div className="rounded-3xl bg-slate-900/90 border border-slate-800 p-6 space-y-5 shadow-xl">
                  <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-800">
                    <div>
                      <span className="text-xs font-bold text-cyan-300 uppercase tracking-wider">{calcResult.kitType}</span>
                      <h3 className="text-xl font-extrabold text-white mt-0.5">{calcResult.summary}</h3>
                      <p className="text-xs text-amber-300 mt-1">{calcResult.recommendedBrands}</p>
                    </div>
                    <div className="text-right">
                      <span className="text-[11px] text-slate-400 uppercase block">
                        {calcResult.subsidyPct > 0 ? 'Net Farmer Payable (After Subsidy)' : 'Est. Total Hardware Cost'}
                      </span>
                      <span className="text-3xl font-black text-emerald-400">
                        ₹{calcResult.netPayable?.toLocaleString('en-IN')}
                      </span>
                      {calcResult.subsidyPct > 0 && (
                        <span className="block text-xs text-slate-400 line-through">
                          Gross: ₹{calcResult.grossTotal?.toLocaleString('en-IN')}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Material Breakdown Table */}
                  <div className="space-y-2">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Exact Material Checklist</p>
                    <div className="space-y-2">
                      {calcResult.breakdown.map((row, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between gap-3 rounded-xl bg-slate-950/80 border border-slate-800 px-4 py-3 text-xs"
                        >
                          <div>
                            <p className="font-bold text-white">{row.item}</p>
                            <span className="text-slate-400">Qty Needed: {row.qty}</span>
                          </div>
                          <span className="font-extrabold text-amber-300 shrink-0">
                            ₹{row.cost?.toLocaleString('en-IN')}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/25 p-4 space-y-1.5 text-xs">
                    <p className="font-bold text-emerald-300 flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4" /> Recommended Quality &amp; Type:
                    </p>
                    <p className="text-slate-200">{calcResult.bestTypeAdvice}</p>
                    <p className="text-cyan-300 pt-1">{calcResult.subsidyNote}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* MODAL: SHOPKEEPER POST STORE PRICE */}
      <AnimatePresence>
        {showQuoteModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-slate-900 border border-amber-500/30 p-6 space-y-4 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-extrabold text-white">Hardware Dealer: Post Today's Store Rate</h2>
                  <p className="text-xs text-slate-400">Farmers nearby can call or message you directly for borewell, pipe &amp; drip purchases.</p>
                </div>
                <button onClick={() => setShowQuoteModal(false)} className="p-2 rounded-xl bg-slate-800 text-slate-400 cursor-pointer">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handlePostQuote} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-slate-400">Hardware Shop Name *</label>
                  <input
                    required
                    value={quoteForm.shopName}
                    onChange={(e) => setQuoteForm({ ...quoteForm, shopName: e.target.value })}
                    placeholder="e.g. Sri Sai Borewell & Pipes"
                    className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400">Shop Phone / WhatsApp *</label>
                  <input
                    required
                    value={quoteForm.shopPhone}
                    onChange={(e) => setQuoteForm({ ...quoteForm, shopPhone: e.target.value })}
                    placeholder="+91 98480 12345"
                    className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs text-slate-400">Hardware Item *</label>
                  <select
                    value={quoteForm.itemId}
                    onChange={(e) => setQuoteForm({ ...quoteForm, itemId: e.target.value })}
                    className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                  >
                    {items.map((it) => (
                      <option key={it.id} value={it.id}>{it.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-slate-400">Brand / Company Stocked *</label>
                  <input
                    required
                    value={quoteForm.brand}
                    onChange={(e) => setQuoteForm({ ...quoteForm, brand: e.target.value })}
                    placeholder="e.g. Finolex, CRI, Jain Irrigation"
                    className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400">Your Selling Price (₹) *</label>
                  <input
                    required
                    min="1"
                    type="number"
                    value={quoteForm.sellingPrice}
                    onChange={(e) => setQuoteForm({ ...quoteForm, sellingPrice: e.target.value })}
                    placeholder="e.g. 24500"
                    className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400">State *</label>
                  <select
                    value={quoteForm.state}
                    onChange={(e) => setQuoteForm({ ...quoteForm, state: e.target.value })}
                    className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                  >
                    {STATES.filter((s) => s !== 'All States').map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-slate-400">District *</label>
                  <input
                    required
                    value={quoteForm.district}
                    onChange={(e) => setQuoteForm({ ...quoteForm, district: e.target.value })}
                    placeholder="e.g. Warangal"
                    className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs text-slate-400">Market / Town Area &amp; Spec Note</label>
                  <input
                    value={quoteForm.specNote}
                    onChange={(e) => setQuoteForm({ ...quoteForm, specNote: e.target.value })}
                    placeholder="e.g. Station Road • Pure Copper + GST Subsidy Bill included"
                    className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                  />
                </div>
                <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
                  <button type="button" onClick={() => setShowQuoteModal(false)} className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-sm cursor-pointer">
                    Cancel
                  </button>
                  <button disabled={submittingQuote} type="submit" className="px-5 py-2 rounded-xl bg-amber-500 text-slate-950 font-bold text-sm cursor-pointer">
                    {submittingQuote ? 'Publishing...' : 'Publish Store Rate'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
