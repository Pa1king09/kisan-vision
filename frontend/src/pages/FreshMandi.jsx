import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import {
  Store,
  Phone,
  MessageCircle,
  Search,
  TrendingUp,
  TrendingDown,
  Minus,
  Plus,
  MapPin,
  CheckCircle2,
  Clock,
  Truck,
  ShieldCheck,
  RefreshCw,
  Sparkles,
  X,
  PackageCheck,
  ArrowRight,
  IndianRupee,
  Send,
  Tag,
  ShoppingBag,
  AlertCircle,
  ClipboardList
} from 'lucide-react';
import { getActiveApiUrl } from '../utils/mobileInit';
import T from '../components/T';
import { useAuth } from '../context/AuthContext';
import { playSuccessChime } from '../utils/soundFx';

const CATEGORIES = ['all', 'Vegetable', 'Fruit', 'Leafy Greens', 'Spices'];
const STATES = [
  'Telangana',
  'Andhra Pradesh',
  'Maharashtra',
  'Karnataka',
  'Punjab',
  'Uttar Pradesh',
  'Gujarat',
  'Tamil Nadu',
  'Madhya Pradesh',
  'Rajasthan',
  'West Bengal',
  'Bihar'
];

const FreshMandi = () => {
  const { user } = useAuth();
  const API = getActiveApiUrl();

  const [activeTab, setActiveTab] = useState('prices'); // 'prices' | 'market'
  const [prices, setPrices] = useState([]);
  const [commoditiesMeta, setCommoditiesMeta] = useState([]);
  const [isLiveGovt, setIsLiveGovt] = useState(false);
  const [pricesLoading, setPricesLoading] = useState(true);

  const [listings, setListings] = useState([]);
  const [listingsLoading, setListingsLoading] = useState(true);
  const [enquiries, setEnquiries] = useState([]);

  // Shared / Tab Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedState, setSelectedState] = useState('Telangana');
  const [marketStateFilter, setMarketStateFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('Available');

  // Modals
  const [showPostModal, setShowPostModal] = useState(false);
  const [showEnquiryModal, setShowEnquiryModal] = useState(null); // listing object
  const [showEnquiriesDrawer, setShowEnquiriesDrawer] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Farmer Post Harvest Form
  const [postForm, setPostForm] = useState({
    farmerName: user?.name || '',
    farmerPhone: '',
    category: 'Vegetable',
    commodity: 'Tomato',
    variety: 'Desi Hybrid',
    grade: 'Grade A - Fresh Sorted',
    quantityKg: '300',
    minOrderKg: '25',
    askingPricePerKg: '20',
    harvestStatus: 'Ready Now',
    deliveryOption: 'Can Deliver Locally',
    deliveryRadiusKm: '25',
    village: '',
    district: '',
    state: 'Telangana',
    description: ''
  });

  // Buyer Deal Enquiry Form
  const [enquiryForm, setEnquiryForm] = useState({
    buyerName: user?.name || '',
    buyerPhone: '',
    shopName: '',
    buyerType: 'Retail Shop / Vendor',
    requestedKg: '',
    offeredPricePerKg: '',
    pickupDate: 'Today / Tomorrow',
    notes: ''
  });

  useEffect(() => {
    fetchCommodities();
    fetchEnquiries();
  }, []);

  useEffect(() => {
    fetchPrices();
  }, [selectedCategory, selectedState]);

  useEffect(() => {
    fetchListings();
  }, [selectedCategory, marketStateFilter, statusFilter]);

  const fetchCommodities = async () => {
    try {
      const res = await axios.get(`${API}/fresh-mandi/commodities`);
      if (res.data?.success) {
        setCommoditiesMeta(res.data.commodities || []);
      }
    } catch (err) {
      console.error('Commodities meta error:', err);
    }
  };

  const fetchPrices = async () => {
    setPricesLoading(true);
    try {
      const res = await axios.get(`${API}/fresh-mandi/prices`, {
        params: {
          category: selectedCategory,
          state: selectedState,
          search: searchQuery
        }
      });
      if (res.data?.success) {
        setPrices(res.data.data || []);
        setIsLiveGovt(Boolean(res.data.is_live_govt_enabled));
      }
    } catch (err) {
      console.error('Fetch prices error:', err);
      toast.error('Unable to load APMC market prices');
    } finally {
      setPricesLoading(false);
    }
  };

  const fetchListings = async () => {
    setListingsLoading(true);
    try {
      const res = await axios.get(`${API}/fresh-mandi/listings`, {
        params: {
          category: selectedCategory,
          state: marketStateFilter,
          status: statusFilter,
          search: searchQuery
        }
      });
      if (res.data?.success) {
        setListings(res.data.data || []);
      }
    } catch (err) {
      console.error('Fetch listings error:', err);
      toast.error('Unable to load harvest listings');
    } finally {
      setListingsLoading(false);
    }
  };

  const fetchEnquiries = async () => {
    try {
      const res = await axios.get(`${API}/fresh-mandi/enquiries`);
      if (res.data?.success) {
        setEnquiries(res.data.data || []);
      }
    } catch (err) {
      console.error('Fetch enquiries error:', err);
    }
  };

  // Filtered client-side instantaneously on search typing
  const filteredPrices = useMemo(() => {
    if (!searchQuery.trim()) return prices;
    const q = searchQuery.toLowerCase();
    return prices.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        (p.mandi_name || '').toLowerCase().includes(q)
    );
  }, [prices, searchQuery]);

  const filteredListings = useMemo(() => {
    if (!searchQuery.trim()) return listings;
    const q = searchQuery.toLowerCase();
    return listings.filter((l) =>
      `${l.commodity} ${l.variety} ${l.farmerName} ${l.district} ${l.village} ${l.state}`
        .toLowerCase()
        .includes(q)
    );
  }, [listings, searchQuery]);

  // Helper: current Govt modal rate for postForm commodity
  const selectedPostCommodityRate = useMemo(() => {
    const match = prices.find(
      (p) => p.name.toLowerCase() === (postForm.commodity || '').toLowerCase()
    );
    if (match) return match.modal_kg;
    const meta = commoditiesMeta.find(
      (c) => c.name.toLowerCase() === (postForm.commodity || '').toLowerCase()
    );
    return meta ? +(meta.modalQtl / 100).toFixed(1) : 25;
  }, [postForm.commodity, prices, commoditiesMeta]);

  const openSellForCommodity = (priceItem) => {
    setPostForm((prev) => ({
      ...prev,
      category: priceItem.category,
      commodity: priceItem.name,
      state: selectedState,
      askingPricePerKg: String(Math.max(1, Math.round(priceItem.fair_farm_gate_kg || priceItem.modal_kg)))
    }));
    setShowPostModal(true);
  };

  const openMarketForCommodity = (commodityName) => {
    setSearchQuery(commodityName.split('(')[0].trim());
    setActiveTab('market');
  };

  const openEnquiryForListing = (listing) => {
    setEnquiryForm({
      buyerName: user?.name || '',
      buyerPhone: '',
      shopName: '',
      buyerType: 'Retail Shop / Vendor',
      requestedKg: String(listing.minOrderKg || 25),
      offeredPricePerKg: String(listing.askingPricePerKg),
      pickupDate: listing.harvestStatus === 'Ready Now' ? 'Today Evening' : 'Within 2 Days',
      notes: ''
    });
    setShowEnquiryModal(listing);
  };

  const handlePostListing = async (e) => {
    e.preventDefault();
    if (!postForm.farmerName || !postForm.farmerPhone || !postForm.district) {
      toast.error('Please enter farmer name, phone number, and district.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await axios.post(`${API}/fresh-mandi/listings`, postForm);
      if (res.data?.success) {
        playSuccessChime?.();
        toast.success('Harvest lot listed on FreshMandi Direct!');
        setShowPostModal(false);
        setActiveTab('market');
        fetchListings();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to publish harvest listing');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleListingStatus = async (listing) => {
    const nextStatus = listing.status === 'Available' ? 'Sold Out' : 'Available';
    try {
      const res = await axios.patch(`${API}/fresh-mandi/listings/${listing.listingCode}/status`, {
        status: nextStatus
      });
      if (res.data?.success) {
        toast.success(`Marked as ${nextStatus}`);
        fetchListings();
      }
    } catch (err) {
      toast.error('Could not update listing status');
    }
  };

  const handleSendEnquiry = async (e) => {
    e.preventDefault();
    if (!showEnquiryModal) return;
    if (!enquiryForm.buyerName || !enquiryForm.buyerPhone || !enquiryForm.requestedKg) {
      toast.error('Please fill buyer name, phone number, and quantity (kg).');
      return;
    }
    setSubmitting(true);
    try {
      const res = await axios.post(`${API}/fresh-mandi/enquiries`, {
        listingCode: showEnquiryModal.listingCode,
        ...enquiryForm
      });
      if (res.data?.success) {
        playSuccessChime?.();
        toast.success(res.data.message || 'Deal enquiry sent to farmer!');
        setShowEnquiryModal(null);
        fetchListings();
        fetchEnquiries();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send deal enquiry');
    } finally {
      setSubmitting(false);
    }
  };

  const cleanPhoneForHref = (phone) => (phone || '').replace(/[^\d+]/g, '');
  const buildWhatsAppLink = (listing) => {
    const digits = (listing.farmerPhone || '').replace(/\D/g, '');
    const waNum = digits.length === 10 ? `91${digits}` : digits;
    const msg = encodeURIComponent(
      `Namaste ${listing.farmerName}, I saw your ${listing.commodity} (${listing.quantityKg} kg @ ₹${listing.askingPricePerKg}/kg) on KisanVision FreshMandi (${listing.listingCode}). I want to buy for my shop. Is it available?`
    );
    return `https://wa.me/${waNum}?text=${msg}`;
  };

  const TrendBadge = ({ trend }) => {
    if (trend === 'rising') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/25">
          <TrendingUp className="w-3 h-3" /> Rising
        </span>
      );
    }
    if (trend === 'falling') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-rose-500/15 text-rose-300 border border-rose-500/25">
          <TrendingDown className="w-3 h-3" /> Softening
        </span>
      );
    }
    if (trend === 'volatile') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/25">
          <Sparkles className="w-3 h-3" /> Active Demand
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-700/60 text-slate-300 border border-slate-600/40">
        <Minus className="w-3 h-3" /> Stable
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-[#040812] text-slate-100 pt-24 pb-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Hero Header */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-950/70 via-slate-900/90 to-amber-950/40 border border-emerald-500/25 p-6 sm:p-8 shadow-2xl"
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-3 max-w-3xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                  <Store className="w-3.5 h-3.5" /> KisanVision FreshMandi
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${
                    isLiveGovt
                      ? 'bg-cyan-500/15 text-cyan-300 border-cyan-400/30'
                      : 'bg-amber-500/15 text-amber-300 border-amber-400/30'
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  {isLiveGovt
                    ? 'Live Govt Agmarknet API (data.gov.in)'
                    : 'Agmarknet APMC Reference Benchmark'}
                </span>
              </div>

              <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
                <T>Live Vegetable & Fruit Mandi Rates + Direct Farm-to-Shop Deals</T>
              </h1>
              <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
                <T>
                  Farmers check transparent Govt APMC rates in ₹/kg before harvesting, and shopkeepers or vendors call farmers directly to buy fresh produce at 0% commission.
                </T>
              </p>
            </div>

            <div className="flex flex-wrap sm:flex-nowrap gap-3">
              <button
                onClick={() => setShowPostModal(true)}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold shadow-lg shadow-emerald-500/25 transition cursor-pointer"
              >
                <Plus className="w-5 h-5" />
                <span><T>Farmer: Post Harvest</T></span>
              </button>
              <button
                onClick={() => setShowEnquiriesDrawer(true)}
                className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-slate-800/80 hover:bg-slate-700/80 text-slate-200 border border-slate-700 font-semibold transition cursor-pointer"
              >
                <ClipboardList className="w-4 h-4 text-amber-400" />
                <span>Deals ({enquiries.length})</span>
              </button>
            </div>
          </div>

          {/* Honest Data Source Note when API Key is not configured */}
          {!isLiveGovt && (
            <div className="mt-5 flex items-start gap-2.5 text-xs text-amber-200/90 bg-amber-500/10 border border-amber-500/20 rounded-xl px-3.5 py-2.5">
              <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>
                Showing calibrated <strong>Agmarknet APMC Reference Benchmarks</strong> (₹/kg & ₹/quintal). Add a free <code>DATA_GOV_API_KEY</code> in <code>backend/.env</code> to automatically stream official daily <strong>data.gov.in</strong> Agmarknet mandi arrivals.
              </span>
            </div>
          )}
        </motion.div>

        {/* Primary Mode Switcher Tabs + Filter Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/80 border border-slate-800 rounded-2xl p-3">
          <div className="flex bg-slate-950/90 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => setActiveTab('prices')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-bold transition cursor-pointer ${
                activeTab === 'prices'
                  ? 'bg-emerald-500 text-slate-950 shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <IndianRupee className="w-4 h-4" />
              <span><T>Govt Mandi Rates (₹/kg)</T></span>
            </button>
            <button
              onClick={() => setActiveTab('market')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-bold transition cursor-pointer ${
                activeTab === 'market'
                  ? 'bg-amber-500 text-slate-950 shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <ShoppingBag className="w-4 h-4" />
              <span><T>Direct Farm-to-Shop</T></span>
              <span className="px-1.5 py-0.5 text-[11px] rounded-full bg-black/20 font-extrabold">
                {listings.filter((l) => l.status === 'Available').length}
              </span>
            </button>
          </div>

          {/* Search & Filters */}
          <div className="flex flex-wrap items-center gap-2.5 flex-1 md:justify-end">
            <div className="relative flex-1 min-w-[200px] max-w-xs">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  activeTab === 'prices'
                    ? 'Search Tomato, Mango, Onion...'
                    : 'Search crop, village, farmer...'
                }
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-950 border border-slate-700/80 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700/80 text-sm text-slate-200 focus:outline-none focus:border-emerald-500"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c === 'all' ? 'All Categories' : c}
                </option>
              ))}
            </select>

            {activeTab === 'prices' ? (
              <select
                value={selectedState}
                onChange={(e) => setSelectedState(e.target.value)}
                className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700/80 text-sm text-slate-200 focus:outline-none focus:border-emerald-500"
              >
                {STATES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            ) : (
              <>
                <select
                  value={marketStateFilter}
                  onChange={(e) => setMarketStateFilter(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700/80 text-sm text-slate-200 focus:outline-none focus:border-amber-500"
                >
                  <option value="all">All States</option>
                  {STATES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700/80 text-sm text-slate-200 focus:outline-none focus:border-amber-500"
                >
                  <option value="Available">Available Only</option>
                  <option value="all">All Lots (Incl. Sold Out)</option>
                </select>
              </>
            )}

            <button
              onClick={activeTab === 'prices' ? fetchPrices : fetchListings}
              title="Refresh data"
              className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* TAB 1: GOVT APMC PRICES */}
        {activeTab === 'prices' && (
          <div className="space-y-4">
            {pricesLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[...Array(6)].map((_, i) => (
                  <div
                    key={i}
                    className="h-52 rounded-2xl bg-slate-900/60 border border-slate-800 animate-pulse"
                  />
                ))}
              </div>
            ) : filteredPrices.length === 0 ? (
              <div className="text-center py-16 bg-slate-900/50 rounded-3xl border border-slate-800">
                <p className="text-slate-400">No vegetables or fruits matched your filter.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredPrices.map((item) => (
                  <motion.div
                    key={item.id}
                    layout
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="rounded-2xl bg-slate-900/85 hover:bg-slate-900 border border-slate-800 hover:border-emerald-500/40 p-5 flex flex-col justify-between gap-4 transition shadow-lg"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-3">
                          <div className="w-11 h-11 rounded-2xl bg-slate-800/90 border border-slate-700 flex items-center justify-center text-2xl">
                            {item.emoji}
                          </div>
                          <div>
                            <h3 className="font-bold text-white text-base leading-tight">
                              {item.name}
                            </h3>
                            <p className="text-xs text-slate-400 mt-0.5">{item.category}</p>
                          </div>
                        </div>
                        <TrendBadge trend={item.trend} />
                      </div>

                      {/* Price Display */}
                      <div className="mt-4 grid grid-cols-2 gap-2.5">
                        <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/25 p-3">
                          <p className="text-[11px] font-semibold text-emerald-300 uppercase tracking-wider">
                            Govt APMC Modal
                          </p>
                          <p className="text-2xl font-extrabold text-white mt-0.5">
                            ₹{item.modal_kg}
                            <span className="text-xs font-medium text-slate-400">/kg</span>
                          </p>
                          <p className="text-[11px] text-slate-400 mt-0.5">
                            ₹{item.modal_qtl.toLocaleString('en-IN')}/qtl
                          </p>
                        </div>

                        <div className="rounded-xl bg-slate-950/80 border border-slate-800 p-3">
                          <p className="text-[11px] font-semibold text-amber-300 uppercase tracking-wider">
                            Fair Farm-Gate
                          </p>
                          <p className="text-xl font-extrabold text-amber-200 mt-0.5">
                            ₹{item.fair_farm_gate_kg}
                            <span className="text-xs font-medium text-slate-400">/kg</span>
                          </p>
                          <p className="text-[11px] text-slate-400 mt-0.5">
                            Range: ₹{item.min_kg}–₹{item.max_kg}
                          </p>
                        </div>
                      </div>

                      <div className="mt-3 flex items-center justify-between text-xs text-slate-400">
                        <span className="flex items-center gap-1 truncate max-w-[70%]">
                          <MapPin className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          <span className="truncate">{item.mandi_name}</span>
                        </span>
                        <span className="shrink-0 text-slate-500">{item.arrival_date}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-2 border-t border-slate-800/80">
                      <button
                        onClick={() => openSellForCommodity(item)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 text-xs font-bold transition cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" /> Sell My Harvest
                      </button>
                      <button
                        onClick={() => openMarketForCommodity(item.name)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30 text-xs font-bold transition cursor-pointer"
                      >
                        Buy from Farmers <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: DIRECT FARM-TO-SHOP MARKET */}
        {activeTab === 'market' && (
          <div className="space-y-4">
            {listingsLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {[...Array(4)].map((_, i) => (
                  <div
                    key={i}
                    className="h-64 rounded-2xl bg-slate-900/60 border border-slate-800 animate-pulse"
                  />
                ))}
              </div>
            ) : filteredListings.length === 0 ? (
              <div className="text-center py-16 bg-slate-900/50 rounded-3xl border border-slate-800 space-y-3">
                <p className="text-slate-300 font-semibold">No harvest listings match this filter yet.</p>
                <button
                  onClick={() => setShowPostModal(true)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500 text-slate-950 font-bold text-sm cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Be the first farmer to list {searchQuery || 'produce'}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {filteredListings.map((listing) => {
                  const isSoldOut = listing.status === 'Sold Out';
                  return (
                    <motion.div
                      key={listing.listingCode}
                      layout
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`rounded-3xl border p-5 sm:p-6 flex flex-col justify-between gap-4 transition ${
                        isSoldOut
                          ? 'bg-slate-900/40 border-slate-800/70 opacity-75'
                          : 'bg-slate-900/90 border-slate-800 hover:border-amber-500/40 shadow-xl'
                      }`}
                    >
                      <div className="space-y-4">
                        {/* Top row */}
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-xs font-mono px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 border border-slate-700">
                                {listing.listingCode}
                              </span>
                              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/25">
                                {listing.grade}
                              </span>
                              {isSoldOut ? (
                                <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30">
                                  Sold Out
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-500/25">
                                  <Clock className="w-3 h-3" /> {listing.harvestStatus}
                                </span>
                              )}
                            </div>

                            <h3 className="text-xl font-extrabold text-white mt-2">
                              {listing.commodity}{' '}
                              <span className="text-sm font-medium text-slate-400">
                                · {listing.variety}
                              </span>
                            </h3>
                          </div>

                          <div className="text-right">
                            <div className="text-2xl font-extrabold text-amber-300">
                              ₹{listing.askingPricePerKg}
                              <span className="text-xs font-medium text-slate-400">/kg</span>
                            </div>
                            <div className="text-[11px] text-slate-400">
                              Govt APMC: <strong>₹{listing.govtModalPricePerKg}/kg</strong>
                            </div>
                          </div>
                        </div>

                        {/* Comparison & Stock Info */}
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-bold border ${
                              listing.priceVsGovtPct <= 0
                                ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                                : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                            }`}
                          >
                            <Tag className="w-3.5 h-3.5" /> {listing.priceTag}
                          </span>
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 text-slate-200 border border-slate-700 font-semibold">
                            <PackageCheck className="w-3.5 h-3.5 text-emerald-400" />
                            Stock: {listing.quantityKg} kg (Min {listing.minOrderKg} kg)
                          </span>
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300 border border-slate-700">
                            <Truck className="w-3.5 h-3.5 text-cyan-400" />
                            {listing.deliveryOption}
                            {listing.deliveryRadiusKm > 0 ? ` (${listing.deliveryRadiusKm} km)` : ''}
                          </span>
                        </div>

                        {listing.description && (
                          <p className="text-sm text-slate-300 leading-relaxed bg-slate-950/60 rounded-xl p-3 border border-slate-800/80">
                            {listing.description}
                          </p>
                        )}

                        {/* Farmer Identity */}
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300 bg-slate-950/70 px-3.5 py-2.5 rounded-xl border border-slate-800">
                          <div>
                            <span className="text-slate-400">Farmer: </span>
                            <strong className="text-white">{listing.farmerName}</strong>
                            <span className="text-slate-500 mx-1.5">•</span>
                            <span className="text-emerald-300 font-mono">{listing.farmerPhone}</span>
                          </div>
                          <div className="flex items-center gap-1 text-slate-400">
                            <MapPin className="w-3.5 h-3.5 text-amber-400" />
                            <span>
                              {[listing.village, listing.district, listing.state].filter(Boolean).join(', ')}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Shopkeeper / Farmer Actions */}
                      <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-800">
                        <a
                          href={`tel:${cleanPhoneForHref(listing.farmerPhone)}`}
                          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition"
                        >
                          <Phone className="w-3.5 h-3.5" /> Call Farmer
                        </a>

                        <a
                          href={buildWhatsAppLink(listing)}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-green-600/20 hover:bg-green-600/30 text-green-300 border border-green-500/30 font-bold text-xs transition"
                        >
                          <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                        </a>

                        <button
                          disabled={isSoldOut}
                          onClick={() => openEnquiryForListing(listing)}
                          className={`flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl font-bold text-xs transition ${
                            isSoldOut
                              ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                              : 'bg-amber-500 hover:bg-amber-400 text-slate-950 cursor-pointer'
                          }`}
                        >
                          <Send className="w-3.5 h-3.5" /> Send Shop Deal ({listing.enquiriesCount || 0})
                        </button>

                        <button
                          onClick={() => handleToggleListingStatus(listing)}
                          className="px-3 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 text-xs font-semibold transition cursor-pointer"
                        >
                          {isSoldOut ? 'Re-open' : 'Mark Sold Out'}
                        </button>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* MODAL 1: FARMER POST HARVEST */}
      <AnimatePresence>
        {showPostModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-slate-900 border border-emerald-500/30 p-6 shadow-2xl space-y-5"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-extrabold text-white">
                    Post Your Fresh Harvest for Direct Sale
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Shopkeepers & local buyers will see your harvest compared cleanly against today's Govt APMC rate.
                  </p>
                </div>
                <button
                  onClick={() => setShowPostModal(false)}
                  className="p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Live Govt Price Benchmark Banner */}
              <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/25 p-3.5 flex items-center justify-between">
                <div>
                  <p className="text-xs text-emerald-300 font-semibold">
                    Today's Govt APMC Reference for {postForm.commodity} ({postForm.state})
                  </p>
                  <p className="text-sm text-slate-200 mt-0.5">
                    Mandi Modal: <strong>₹{selectedPostCommodityRate}/kg</strong> · Suggested Direct Farm Rate:{' '}
                    <strong className="text-amber-300">
                      ₹{Math.max(1, Math.round(selectedPostCommodityRate * 0.92))}/kg
                    </strong>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setPostForm((p) => ({
                      ...p,
                      askingPricePerKg: String(Math.max(1, Math.round(selectedPostCommodityRate * 0.92)))
                    }))
                  }
                  className="px-3 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-200 text-xs font-bold border border-emerald-500/30 cursor-pointer"
                >
                  Use Suggested Rate
                </button>
              </div>

              <form onSubmit={handlePostListing} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-slate-400 font-semibold">Farmer Name *</label>
                    <input
                      required
                      type="text"
                      value={postForm.farmerName}
                      onChange={(e) => setPostForm({ ...postForm, farmerName: e.target.value })}
                      placeholder="e.g. Ramesh Reddy"
                      className="w-full mt-1 px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400 font-semibold">Mobile / WhatsApp *</label>
                    <input
                      required
                      type="tel"
                      value={postForm.farmerPhone}
                      onChange={(e) => setPostForm({ ...postForm, farmerPhone: e.target.value })}
                      placeholder="+91 98480 12345"
                      className="w-full mt-1 px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                    />
                  </div>

                  <div>
                    <label className="text-xs text-slate-400 font-semibold">Category</label>
                    <select
                      value={postForm.category}
                      onChange={(e) => setPostForm({ ...postForm, category: e.target.value })}
                      className="w-full mt-1 px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                    >
                      {CATEGORIES.filter((c) => c !== 'all').map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-xs text-slate-400 font-semibold">Vegetable / Fruit *</label>
                    <select
                      value={postForm.commodity}
                      onChange={(e) => {
                        const found = commoditiesMeta.find((c) => c.name === e.target.value);
                        setPostForm({
                          ...postForm,
                          commodity: e.target.value,
                          category: found?.category || postForm.category
                        });
                      }}
                      className="w-full mt-1 px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                    >
                      {(commoditiesMeta.length > 0
                        ? commoditiesMeta
                        : [{ id: 'tomato', name: 'Tomato' }, { id: 'onion', name: 'Onion' }, { id: 'mango', name: 'Mango' }]
                      ).map((c) => (
                        <option key={c.id} value={c.name}>
                          {c.emoji ? `${c.emoji} ` : ''}{c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-xs text-slate-400 font-semibold">Variety / Quality Grade</label>
                    <input
                      type="text"
                      value={postForm.variety}
                      onChange={(e) => setPostForm({ ...postForm, variety: e.target.value })}
                      placeholder="Desi, Banganapalli, Nashik Red..."
                      className="w-full mt-1 px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                    />
                  </div>

                  <div>
                    <label className="text-xs text-slate-400 font-semibold">Sorting Grade</label>
                    <select
                      value={postForm.grade}
                      onChange={(e) => setPostForm({ ...postForm, grade: e.target.value })}
                      className="w-full mt-1 px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                    >
                      <option value="Grade A - Fresh Sorted">Grade A - Fresh Sorted</option>
                      <option value="Grade B - Standard Mixed">Grade B - Standard Mixed</option>
                      <option value="Organic Certified">Organic Certified</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs text-slate-400 font-semibold">Available Stock (kg) *</label>
                    <input
                      required
                      min="1"
                      type="number"
                      value={postForm.quantityKg}
                      onChange={(e) => setPostForm({ ...postForm, quantityKg: e.target.value })}
                      className="w-full mt-1 px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                    />
                  </div>

                  <div>
                    <label className="text-xs text-slate-400 font-semibold">Asking Price (₹/kg) *</label>
                    <input
                      required
                      min="1"
                      step="0.5"
                      type="number"
                      value={postForm.askingPricePerKg}
                      onChange={(e) => setPostForm({ ...postForm, askingPricePerKg: e.target.value })}
                      className="w-full mt-1 px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                    />
                  </div>

                  <div>
                    <label className="text-xs text-slate-400 font-semibold">Minimum Order (kg)</label>
                    <input
                      min="1"
                      type="number"
                      value={postForm.minOrderKg}
                      onChange={(e) => setPostForm({ ...postForm, minOrderKg: e.target.value })}
                      className="w-full mt-1 px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                    />
                  </div>

                  <div>
                    <label className="text-xs text-slate-400 font-semibold">Harvest Readiness</label>
                    <select
                      value={postForm.harvestStatus}
                      onChange={(e) => setPostForm({ ...postForm, harvestStatus: e.target.value })}
                      className="w-full mt-1 px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                    >
                      <option value="Ready Now">Ready Now</option>
                      <option value="Ready in 1-2 Days">Ready in 1-2 Days</option>
                      <option value="Ready in 3-5 Days">Ready in 3-5 Days</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs text-slate-400 font-semibold">State *</label>
                    <select
                      value={postForm.state}
                      onChange={(e) => setPostForm({ ...postForm, state: e.target.value })}
                      className="w-full mt-1 px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                    >
                      {STATES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-xs text-slate-400 font-semibold">District *</label>
                    <input
                      required
                      type="text"
                      value={postForm.district}
                      onChange={(e) => setPostForm({ ...postForm, district: e.target.value })}
                      placeholder="e.g. Rangareddy"
                      className="w-full mt-1 px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                    />
                  </div>

                  <div>
                    <label className="text-xs text-slate-400 font-semibold">Village / Mandal</label>
                    <input
                      type="text"
                      value={postForm.village}
                      onChange={(e) => setPostForm({ ...postForm, village: e.target.value })}
                      placeholder="e.g. Chevella"
                      className="w-full mt-1 px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                    />
                  </div>

                  <div>
                    <label className="text-xs text-slate-400 font-semibold">Delivery Option</label>
                    <select
                      value={postForm.deliveryOption}
                      onChange={(e) => setPostForm({ ...postForm, deliveryOption: e.target.value })}
                      className="w-full mt-1 px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                    >
                      <option value="Can Deliver Locally">Can Deliver Locally</option>
                      <option value="Farm Pickup Only">Farm Pickup Only</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-xs text-slate-400 font-semibold">Produce Details</label>
                  <textarea
                    rows={2}
                    value={postForm.description}
                    onChange={(e) => setPostForm({ ...postForm, description: e.target.value })}
                    placeholder="Mention morning harvest timing, crate/bag packing, chemical-free farming..."
                    className="w-full mt-1 px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowPostModal(false)}
                    className="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-sm font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    disabled={submitting}
                    type="submit"
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-sm font-bold cursor-pointer disabled:opacity-60"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    {submitting ? 'Publishing...' : 'Publish Harvest Lot'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL 2: SHOPKEEPER / BUYER DEAL ENQUIRY */}
      <AnimatePresence>
        {showEnquiryModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-lg rounded-3xl bg-slate-900 border border-amber-500/30 p-6 shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-extrabold text-white">
                    Make Direct Shop Deal: {showEnquiryModal.commodity}
                  </h2>
                  <p className="text-xs text-slate-400">
                    Farmer: {showEnquiryModal.farmerName} ({showEnquiryModal.district}, {showEnquiryModal.state})
                  </p>
                </div>
                <button
                  onClick={() => setShowEnquiryModal(null)}
                  className="p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="rounded-xl bg-slate-950/80 border border-slate-800 p-3 flex items-center justify-between text-xs">
                <span>
                  Farmer Price: <strong className="text-amber-300">₹{showEnquiryModal.askingPricePerKg}/kg</strong>
                </span>
                <span>
                  Govt Modal: <strong className="text-emerald-300">₹{showEnquiryModal.govtModalPricePerKg}/kg</strong>
                </span>
                <span>
                  Stock: <strong>{showEnquiryModal.quantityKg} kg</strong>
                </span>
              </div>

              <form onSubmit={handleSendEnquiry} className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-slate-400 font-semibold">Your Name *</label>
                    <input
                      required
                      type="text"
                      value={enquiryForm.buyerName}
                      onChange={(e) => setEnquiryForm({ ...enquiryForm, buyerName: e.target.value })}
                      placeholder="Shopkeeper / Buyer name"
                      className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400 font-semibold">Your Phone *</label>
                    <input
                      required
                      type="tel"
                      value={enquiryForm.buyerPhone}
                      onChange={(e) => setEnquiryForm({ ...enquiryForm, buyerPhone: e.target.value })}
                      placeholder="+91 90001 44556"
                      className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400 font-semibold">Shop / Store Name</label>
                    <input
                      type="text"
                      value={enquiryForm.shopName}
                      onChange={(e) => setEnquiryForm({ ...enquiryForm, shopName: e.target.value })}
                      placeholder="e.g. Balaji Fresh Mart"
                      className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400 font-semibold">Buyer Type</label>
                    <select
                      value={enquiryForm.buyerType}
                      onChange={(e) => setEnquiryForm({ ...enquiryForm, buyerType: e.target.value })}
                      className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                    >
                      <option value="Retail Shop / Vendor">Retail Shop / Vendor</option>
                      <option value="Wholesale Trader">Wholesale Trader</option>
                      <option value="Hotel / Mess">Hotel / Mess</option>
                      <option value="Direct Consumer">Direct Consumer</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs text-slate-400 font-semibold">Quantity Needed (kg) *</label>
                    <input
                      required
                      min="1"
                      type="number"
                      value={enquiryForm.requestedKg}
                      onChange={(e) => setEnquiryForm({ ...enquiryForm, requestedKg: e.target.value })}
                      className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400 font-semibold">Offered Rate (₹/kg) *</label>
                    <input
                      required
                      min="1"
                      step="0.5"
                      type="number"
                      value={enquiryForm.offeredPricePerKg}
                      onChange={(e) => setEnquiryForm({ ...enquiryForm, offeredPricePerKg: e.target.value })}
                      className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs text-slate-400 font-semibold">Pickup / Delivery Timing</label>
                  <input
                    type="text"
                    value={enquiryForm.pickupDate}
                    onChange={(e) => setEnquiryForm({ ...enquiryForm, pickupDate: e.target.value })}
                    className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                  />
                </div>

                <div>
                  <label className="text-xs text-slate-400 font-semibold">Notes to Farmer</label>
                  <textarea
                    rows={2}
                    value={enquiryForm.notes}
                    onChange={(e) => setEnquiryForm({ ...enquiryForm, notes: e.target.value })}
                    placeholder="Crate requirement, vehicle pickup timing..."
                    className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                  />
                </div>

                {/* Live Deal Value Preview */}
                <div className="rounded-xl bg-amber-500/10 border border-amber-500/25 px-4 py-2.5 flex items-center justify-between text-sm">
                  <span className="text-amber-200 font-semibold">Estimated Deal Value</span>
                  <span className="text-lg font-extrabold text-amber-300">
                    ₹{(
                      (Number(enquiryForm.requestedKg) || 0) * (Number(enquiryForm.offeredPricePerKg) || 0)
                    ).toLocaleString('en-IN')}
                  </span>
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowEnquiryModal(null)}
                    className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-sm font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    disabled={submitting}
                    type="submit"
                    className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-sm font-bold cursor-pointer disabled:opacity-60"
                  >
                    <Send className="w-4 h-4" />
                    {submitting ? 'Sending...' : 'Send Deal Request'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL 3: RECENT DEAL ENQUIRIES */}
      <AnimatePresence>
        {showEnquiriesDrawer && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 16 }}
              className="w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-3xl bg-slate-900 border border-slate-700 p-6 shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-extrabold text-white">Recent Buyer & Shopkeeper Deals</h2>
                  <p className="text-xs text-slate-400">Live direct enquiries placed with farmers</p>
                </div>
                <button
                  onClick={() => setShowEnquiriesDrawer(false)}
                  className="p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {enquiries.length === 0 ? (
                <p className="text-sm text-slate-400 py-8 text-center">No deal enquiries submitted yet.</p>
              ) : (
                <div className="space-y-3">
                  {enquiries.map((enq) => (
                    <div
                      key={enq.enquiryCode}
                      className="rounded-2xl bg-slate-950/80 border border-slate-800 p-4 space-y-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-white text-sm">
                          {enq.commodity} · {enq.requestedKg} kg @ ₹{enq.offeredPricePerKg}/kg
                        </span>
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/25">
                          {enq.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300">
                        Buyer: <strong>{enq.shopName || enq.buyerName}</strong> ({enq.buyerType}) ·{' '}
                        <span className="text-amber-300 font-mono">{enq.buyerPhone}</span>
                      </p>
                      {enq.notes && <p className="text-xs text-slate-400 italic">"{enq.notes}"</p>}
                      <p className="text-[11px] text-slate-500">
                        Lot {enq.listingCode} · Pickup: {enq.pickupDate}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default FreshMandi;
