import React, { useState, useEffect, useMemo, useRef } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import {
  FlaskConical,
  Camera,
  Upload,
  Search,
  AlertTriangle,
  ShieldCheck,
  IndianRupee,
  Phone,
  MessageCircle,
  Send,
  Plus,
  X,
  CheckCircle2,
  MapPin,
  Leaf,
  Sparkles,
  Beaker,
  PackageCheck
} from 'lucide-react';
import { getActiveApiUrl } from '../utils/mobileInit';
import T from '../components/T';
import { useAuth } from '../context/AuthContext';
import { playSuccessChime } from '../utils/soundFx';

const STATES = [
  'Madhya Pradesh',
  'Telangana',
  'Andhra Pradesh',
  'Rajasthan',
  'Maharashtra',
  'Karnataka',
  'Chhattisgarh',
  'Uttar Pradesh',
  'Tamil Nadu',
  'Gujarat',
  'Uttarakhand',
  'Kerala'
];

const HerbConnect = () => {
  const { user } = useAuth();
  const API = getActiveApiUrl();
  const fileInputRef = useRef(null);

  const [activeTab, setActiveTab] = useState('scan'); // 'scan' | 'labs' | 'stock'
  const [catalog, setCatalog] = useState([]);
  const [listings, setListings] = useState([]);
  const [requirements, setRequirements] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');

  // Scanner state
  const [previewImage, setPreviewImage] = useState(null);
  const [partSeen, setPartSeen] = useState('leaf');
  const [smellClue, setSmellClue] = useState('unsure');
  const [sapClue, setSapClue] = useState('unsure');
  const [growthForm, setGrowthForm] = useState('unsure');
  const [scanNotes, setScanNotes] = useState('');
  const [scanning, setScanning] = useState(false);
  const [scanError, setScanError] = useState('');
  const [scanResult, setScanResult] = useState(null);
  const [selectedPlant, setSelectedPlant] = useState(null);

  // Modals
  const [showListModal, setShowListModal] = useState(false);
  const [showLabReqModal, setShowLabReqModal] = useState(false);
  const [offerTarget, setOfferTarget] = useState(null); // { type: 'listing'|'requirement', item }
  const [submitting, setSubmitting] = useState(false);

  const [listForm, setListForm] = useState({
    plantId: 'ashwagandha',
    plantName: 'Ashwagandha (Indian Ginseng)',
    plantPart: 'Shade-Dried Roots',
    condition: 'Shade-Dried',
    sourceType: 'Farm Cultivated',
    quantityKg: '100',
    askingPricePerKg: '300',
    sampleAvailable: true,
    farmerName: user?.name || '',
    farmerPhone: '',
    village: '',
    district: '',
    state: 'Telangana',
    notes: ''
  });

  const [labForm, setLabForm] = useState({
    organizationName: '',
    organizationType: 'Herbal Extract Lab',
    contactPerson: user?.name || '',
    contactPhone: '',
    plantId: 'kalmegh',
    plantName: 'Kalmegh (King of Bitters)',
    requiredPart: 'Whole Dried Herb',
    condition: 'Shade-Dried',
    activeCompoundSpec: 'Min 1.5% Active Compound, Moisture <10%',
    requiredQtyKg: '500',
    offeredPricePerKg: '100',
    sampleRequiredGrams: '500',
    cityState: '',
    notes: ''
  });

  const [offerForm, setOfferForm] = useState({
    senderName: user?.name || '',
    senderPhone: '',
    organizationOrVillage: '',
    offeredQtyKg: '',
    offeredPricePerKg: '',
    sendingLabSample: true,
    notes: ''
  });

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    try {
      const [catRes, listRes, reqRes] = await Promise.all([
        axios.get(`${API}/herbs/catalog`),
        axios.get(`${API}/herbs/listings`, { params: { status: 'all' } }),
        axios.get(`${API}/herbs/requirements`)
      ]);
      if (catRes.data?.success) {
        const items = catRes.data.data || [];
        setCatalog(items);
        if (!selectedPlant && items.length > 0) {
          setSelectedPlant(items[0]);
        }
      }
      if (listRes.data?.success) setListings(listRes.data.data || []);
      if (reqRes.data?.success) setRequirements(reqRes.data.data || []);
    } catch (err) {
      console.error('HerbConnect load error:', err);
      toast.error('Failed to load medicinal plant data');
    }
  };

  const handleImageSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 6 * 1024 * 1024) {
      toast.error('Please upload an image under 6 MB');
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreviewImage(reader.result);
      setScanError('');
    };
    reader.readAsDataURL(file);
  };

  const handleScanPlant = async (e) => {
    e?.preventDefault?.();
    if (!previewImage && !scanNotes.trim() && smellClue === 'unsure' && growthForm === 'unsure') {
      toast.error('Upload a clear plant photo or choose botanical clues first.');
      return;
    }
    setScanning(true);
    setScanError('');
    try {
      const res = await axios.post(`${API}/herbs/identify`, {
        image: previewImage,
        partSeen,
        smellClue: smellClue === 'unsure' ? '' : smellClue,
        sapClue: sapClue === 'unsure' ? '' : sapClue,
        growthForm: growthForm === 'unsure' ? '' : growthForm,
        notes: scanNotes
      });
      if (res.data?.success && res.data.plant) {
        playSuccessChime?.();
        setScanResult(res.data);
        setSelectedPlant(res.data.plant);
        toast.success(`Matched: ${res.data.plant.commonName}`);
      }
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        'Could not identify plant. Upload a clear close-up photo of the leaf, root, or flower.';
      setScanError(msg);
      toast.error(msg);
    } finally {
      setScanning(false);
    }
  };

  const openSellPlantModal = (plant) => {
    const midDried = Math.round((plant.driedPriceKg.min + plant.driedPriceKg.max) / 2);
    setListForm((prev) => ({
      ...prev,
      plantId: plant.id,
      plantName: plant.commonName,
      plantPart: plant.usefulPart.split(',')[0].trim(),
      askingPricePerKg: String(midDried)
    }));
    setShowListModal(true);
  };

  const openOfferModal = (type, item) => {
    setOfferForm({
      senderName: user?.name || '',
      senderPhone: '',
      organizationOrVillage: '',
      offeredQtyKg: String(type === 'listing' ? Math.min(100, item.quantityKg) : item.requiredQtyKg),
      offeredPricePerKg: String(type === 'listing' ? item.askingPricePerKg : item.offeredPricePerKg),
      sendingLabSample: true,
      notes: ''
    });
    setOfferTarget({ type, item });
  };

  const handlePublishListing = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await axios.post(`${API}/herbs/listings`, listForm);
      if (res.data?.success) {
        playSuccessChime?.();
        toast.success('Medicinal plant stock listed for Labs & Ayurveda buyers!');
        setShowListModal(false);
        setActiveTab('stock');
        fetchAllData();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to post herb stock');
    } finally {
      setSubmitting(false);
    }
  };

  const handlePublishLabReq = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await axios.post(`${API}/herbs/requirements`, labForm);
      if (res.data?.success) {
        playSuccessChime?.();
        toast.success('Lab / Buyer requirement posted!');
        setShowLabReqModal(false);
        setActiveTab('labs');
        fetchAllData();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to post buyer requirement');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitOffer = async (e) => {
    e.preventDefault();
    if (!offerTarget) return;
    setSubmitting(true);
    try {
      const code = offerTarget.type === 'listing' ? offerTarget.item.listingCode : offerTarget.item.reqCode;
      const res = await axios.post(`${API}/herbs/offers`, {
        targetType: offerTarget.type,
        targetCode: code,
        ...offerForm
      });
      if (res.data?.success) {
        playSuccessChime?.();
        toast.success(res.data.message);
        setOfferTarget(null);
        fetchAllData();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit offer');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleStockStatus = async (listing) => {
    const nextStatus = listing.status === 'Available' ? 'Sold Out' : 'Available';
    try {
      await axios.patch(`${API}/herbs/listings/${listing.listingCode}/status`, { status: nextStatus });
      toast.success(`Marked ${nextStatus}`);
      fetchAllData();
    } catch (err) {
      toast.error('Unable to update status');
    }
  };

  const cleanPhone = (p) => (p || '').replace(/[^\d+]/g, '');
  const buildWaUrl = (phone, text) => {
    const digits = (phone || '').replace(/\D/g, '');
    const num = digits.length === 10 ? `91${digits}` : digits;
    return `https://wa.me/${num}?text=${encodeURIComponent(text)}`;
  };

  const filteredCatalog = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return catalog;
    return catalog.filter((p) =>
      `${p.commonName} ${p.botanicalName} ${p.regionalNames} ${p.medicinesMade.join(' ')} ${p.activeCompounds}`
        .toLowerCase()
        .includes(q)
    );
  }, [catalog, searchQuery]);

  const filteredReqs = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return requirements;
    return requirements.filter((r) =>
      `${r.plantName} ${r.organizationName} ${r.activeCompoundSpec} ${r.cityState}`.toLowerCase().includes(q)
    );
  }, [requirements, searchQuery]);

  const filteredListings = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return listings;
    return listings.filter((l) =>
      `${l.plantName} ${l.botanicalName} ${l.district} ${l.farmerName} ${l.plantPart}`.toLowerCase().includes(q)
    );
  }, [listings, searchQuery]);

  return (
    <div className="min-h-screen bg-[#040812] text-slate-100 pt-24 pb-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl bg-gradient-to-br from-teal-950/80 via-slate-900 to-emerald-950/50 border border-teal-500/25 p-6 sm:p-8 shadow-2xl"
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2.5 max-w-3xl">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-teal-500/20 text-teal-300 border border-teal-400/30">
                <FlaskConical className="w-3.5 h-3.5" /> VanAushadhi · Medicinal Plant & Lab Connect
              </span>
              <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
                <T>Scan Village Medicinal Plants, Check Pharma Prices & Connect with Labs</T>
              </h1>
              <p className="text-slate-300 text-sm sm:text-base">
                <T>
                  Identify wild or farm medicinal herbs, see exact medicines prepared, fresh vs. dried ₹/kg rates, safety lookalike checks, and sell directly to Ayurvedic pharmacies & research labs.
                </T>
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                onClick={() => setShowListModal(true)}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm cursor-pointer transition shadow-lg shadow-emerald-500/20"
              >
                <Plus className="w-4 h-4" />
                <span><T>Farmer: Sell Herb</T></span>
              </button>
              <button
                onClick={() => setShowLabReqModal(true)}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-2xl bg-teal-500/20 hover:bg-teal-500/30 text-teal-200 border border-teal-400/30 font-bold text-sm cursor-pointer transition"
              >
                <Beaker className="w-4 h-4" />
                <span><T>Lab / Buyer: Post Need</T></span>
              </button>
            </div>
          </div>
        </motion.div>

        {/* Navigation Tabs + Search */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-slate-900/80 border border-slate-800 rounded-2xl p-3">
          <div className="flex flex-wrap bg-slate-950 p-1 rounded-xl border border-slate-800 gap-1">
            <button
              onClick={() => setActiveTab('scan')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold cursor-pointer transition ${
                activeTab === 'scan' ? 'bg-teal-500 text-slate-950' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Camera className="w-4 h-4" /> Scanner & Medicines ({catalog.length})
            </button>
            <button
              onClick={() => setActiveTab('labs')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold cursor-pointer transition ${
                activeTab === 'labs' ? 'bg-cyan-500 text-slate-950' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Beaker className="w-4 h-4" /> Labs & Buyers Want ({requirements.length})
            </button>
            <button
              onClick={() => setActiveTab('stock')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold cursor-pointer transition ${
                activeTab === 'stock' ? 'bg-emerald-500 text-slate-950' : 'text-slate-400 hover:text-white'
              }`}
            >
              <PackageCheck className="w-4 h-4" /> Farmer Herb Stock ({listings.filter((l) => l.status === 'Available').length})
            </button>
          </div>

          <div className="relative min-w-[240px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Ashwagandha, Giloy, medicine..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-teal-500"
            />
          </div>
        </div>

        {/* TAB 1: SCANNER + BOTANICAL REPORT + QUICK CATALOG */}
        {activeTab === 'scan' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Scanner Input Panel */}
              <form
                onSubmit={handleScanPlant}
                className="lg:col-span-5 rounded-3xl bg-slate-900/90 border border-slate-800 p-5 sm:p-6 space-y-4 h-fit"
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-extrabold text-white flex items-center gap-2">
                    <Camera className="w-5 h-5 text-teal-400" /> Identify Medicinal Plant
                  </h2>
                </div>

                {/* Upload Box */}
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="relative border-2 border-dashed border-slate-700 hover:border-teal-400/60 rounded-2xl p-4 text-center cursor-pointer bg-slate-950/70 transition overflow-hidden"
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageSelect}
                    className="hidden"
                  />
                  {previewImage ? (
                    <div className="space-y-2">
                      <img
                        src={previewImage}
                        alt="Medicinal plant preview"
                        className="w-full h-48 object-cover rounded-xl mx-auto"
                      />
                      <p className="text-xs text-teal-300 font-semibold">Click to change plant photo</p>
                    </div>
                  ) : (
                    <div className="py-8 space-y-2">
                      <Upload className="w-8 h-8 text-teal-400 mx-auto" />
                      <p className="text-sm font-bold text-slate-200">Upload Clear Leaf, Root, or Flower Photo</p>
                      <p className="text-xs text-slate-400">Works best in daylight with the plant centered</p>
                    </div>
                  )}
                </div>

                {/* Real-World Botanical Field Clues (boosts field accuracy & reduces weed confusion) */}
                <div className="space-y-3 pt-1">
                  <p className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                    Quick Field Clues (Improves Accuracy)
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <div>
                      <label className="text-[11px] text-slate-400">Part Seen</label>
                      <select
                        value={partSeen}
                        onChange={(e) => setPartSeen(e.target.value)}
                        className="w-full mt-1 px-2.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
                      >
                        <option value="leaf">Leaf</option>
                        <option value="root">Root / Tuber</option>
                        <option value="stem">Woody Stem / Vine</option>
                        <option value="whole_herb">Whole Herb</option>
                        <option value="fruit">Fruit / Seed</option>
                        <option value="bark">Tree Bark</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[11px] text-slate-400">Smell / Taste</label>
                      <select
                        value={smellClue}
                        onChange={(e) => setSmellClue(e.target.value)}
                        className="w-full mt-1 px-2.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
                      >
                        <option value="unsure">Not checked</option>
                        <option value="aromatic">Aromatic / Clove / Camphor</option>
                        <option value="citrus_lemon">Lemon Smell</option>
                        <option value="bitter">Bitter / Very Bitter</option>
                        <option value="sweet">Sweet Taste</option>
                        <option value="earthy">Earthy / Rooty</option>
                        <option value="odorless">Odorless / Mild</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[11px] text-slate-400">Plant Habit</label>
                      <select
                        value={growthForm}
                        onChange={(e) => setGrowthForm(e.target.value)}
                        className="w-full mt-1 px-2.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
                      >
                        <option value="unsure">Not sure</option>
                        <option value="herb">Small Herb</option>
                        <option value="shrub">Bush / Shrub</option>
                        <option value="climber">Vine / Climber</option>
                        <option value="tree">Tree</option>
                        <option value="succulent">Thick Fleshy Leaf</option>
                        <option value="grass">Tall Grass</option>
                      </select>
                    </div>
                  </div>

                  <input
                    type="text"
                    value={scanNotes}
                    onChange={(e) => setScanNotes(e.target.value)}
                    placeholder="Optional local hint (e.g. bitter taste, orange berries, white gel)..."
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white placeholder-slate-500"
                  />
                </div>

                {scanError && (
                  <div className="rounded-xl bg-rose-500/15 border border-rose-500/30 p-3 text-xs text-rose-200 flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                    <span>{scanError}</span>
                  </div>
                )}

                <button
                  disabled={scanning}
                  type="submit"
                  className="w-full py-3 rounded-2xl bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-400 hover:to-emerald-400 text-slate-950 font-extrabold text-sm cursor-pointer disabled:opacity-60 transition shadow-lg shadow-teal-500/20"
                >
                  {scanning ? 'Analyzing Plant & Medicines...' : 'Scan & Identify Plant Value'}
                </button>
              </form>

              {/* Selected / Scanned Plant Detailed Value Card */}
              <div className="lg:col-span-7">
                {selectedPlant && (
                  <div className="rounded-3xl bg-slate-900/90 border border-slate-800 p-6 space-y-5 shadow-xl">
                    {/* Scan Match Header if scanned */}
                    {scanResult && scanResult.plant?.id === selectedPlant.id && (
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-300 bg-teal-500/15 border border-teal-500/25 px-3 py-1 rounded-full">
                          <Sparkles className="w-3.5 h-3.5" /> Match Confidence: {scanResult.confidence}% · {scanResult.engineUsed}
                        </span>
                        {scanResult.alternatives?.length > 0 && (
                          <div className="flex flex-wrap items-center gap-1.5 text-xs">
                            <span className="text-slate-400">Also check:</span>
                            {scanResult.alternatives.map((alt) => (
                              <button
                                key={alt.id}
                                onClick={() => setSelectedPlant(alt)}
                                className="px-2 py-0.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 cursor-pointer"
                              >
                                {alt.commonName.split('(')[0].trim()}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Plant Identity */}
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2.5">
                          <span className="text-3xl">{selectedPlant.emoji}</span>
                          <div>
                            <h2 className="text-2xl font-extrabold text-white">{selectedPlant.commonName}</h2>
                            <p className="text-sm italic text-teal-300">{selectedPlant.botanicalName} · {selectedPlant.habit}</p>
                          </div>
                        </div>
                        <p className="text-xs text-slate-400 mt-2">{selectedPlant.regionalNames}</p>
                      </div>

                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${
                          selectedPlant.legalStatus.includes('Restricted')
                            ? 'bg-rose-500/15 text-rose-300 border-rose-500/30'
                            : selectedPlant.legalStatus.includes('Proof')
                            ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                            : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                        }`}
                      >
                        <ShieldCheck className="w-3.5 h-3.5" /> {selectedPlant.legalStatus}
                      </span>
                    </div>

                    {/* Fresh vs Shade-Dried Price */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="rounded-2xl bg-slate-950 border border-slate-800 p-3.5">
                        <p className="text-[11px] font-bold text-slate-400 uppercase">Fresh Harvest Rate</p>
                        <p className="text-xl font-extrabold text-slate-100 mt-1">
                          ₹{selectedPlant.freshPriceKg.min}–₹{selectedPlant.freshPriceKg.max}/kg
                        </p>
                      </div>
                      <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/30 p-3.5">
                        <p className="text-[11px] font-bold text-emerald-300 uppercase">Dried / Lab Grade Rate</p>
                        <p className="text-2xl font-extrabold text-emerald-300 mt-1">
                          ₹{selectedPlant.driedPriceKg.min}–₹{selectedPlant.driedPriceKg.max}/kg
                        </p>
                      </div>
                      <div className="rounded-2xl bg-slate-950 border border-slate-800 p-3.5">
                        <p className="text-[11px] font-bold text-amber-300 uppercase">Commercial Part</p>
                        <p className="text-xs font-semibold text-slate-200 mt-1.5 leading-snug">
                          {selectedPlant.usefulPart}
                        </p>
                      </div>
                    </div>

                    {/* Medicines Prepared & Active Lab Compounds */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="rounded-2xl bg-slate-950/80 border border-slate-800 p-4 space-y-2">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-cyan-300">
                          Medicines Prepared From This Plant
                        </h3>
                        <ul className="space-y-1.5 text-xs text-slate-200 list-disc pl-4">
                          {selectedPlant.medicinesMade.map((med, i) => (
                            <li key={i}>{med}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="rounded-2xl bg-slate-950/80 border border-slate-800 p-4 space-y-2.5">
                        <div>
                          <h3 className="text-xs font-bold uppercase tracking-wider text-purple-300">
                            Active Compounds Scientists Test
                          </h3>
                          <p className="text-xs text-slate-200 mt-1">{selectedPlant.activeCompounds}</p>
                        </div>
                        <div>
                          <h3 className="text-xs font-bold uppercase tracking-wider text-amber-300">
                            Typical Labs & Buyers
                          </h3>
                          <p className="text-xs text-slate-300 mt-1">{selectedPlant.typicalBuyers.join(' • ')}</p>
                        </div>
                      </div>
                    </div>

                    {/* Harvest & Drying Guide */}
                    <div className="rounded-2xl bg-slate-950/80 border border-slate-800 p-4 space-y-1.5">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                        Harvesting, Drying & Subsidy Info
                      </h3>
                      <p className="text-xs text-slate-300 leading-relaxed">{selectedPlant.harvestAndDrying}</p>
                      <p className="text-xs text-teal-300 font-semibold pt-1">
                        Govt Support: {selectedPlant.nmpbSubsidy}
                      </p>
                    </div>

                    {/* Crucial Safety & Lookalike Warning */}
                    <div className="rounded-2xl bg-amber-500/10 border border-amber-500/25 p-3.5 flex items-start gap-2.5 text-xs text-amber-200">
                      <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold">Safety & Botanical Verification: </span>
                        <span>{selectedPlant.toxicLookalike}</span>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-wrap gap-3 pt-1">
                      <button
                        onClick={() => openSellPlantModal(selectedPlant)}
                        className="flex-1 min-w-[180px] inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm cursor-pointer transition"
                      >
                        <Plus className="w-4 h-4" /> List {selectedPlant.commonName.split('(')[0].trim()} for Sale
                      </button>
                      <button
                        onClick={() => {
                          setSearchQuery(selectedPlant.commonName.split('(')[0].trim());
                          setActiveTab('labs');
                        }}
                        className="flex-1 min-w-[180px] inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-200 border border-cyan-500/30 font-bold text-sm cursor-pointer transition"
                      >
                        <Beaker className="w-4 h-4" /> Find Labs Buying This
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Quick Browse Catalog Grid */}
            <div className="space-y-3">
              <h3 className="text-lg font-extrabold text-white">
                High-Demand Indian Medicinal Plants Directory ({filteredCatalog.length})
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
                {filteredCatalog.map((plant) => {
                  const isActive = selectedPlant?.id === plant.id;
                  return (
                    <button
                      key={plant.id}
                      onClick={() => {
                        setSelectedPlant(plant);
                        window.scrollTo({ top: 180, behavior: 'smooth' });
                      }}
                      className={`text-left rounded-2xl p-4 border transition cursor-pointer ${
                        isActive
                          ? 'bg-teal-950/60 border-teal-400/60 shadow-lg'
                          : 'bg-slate-900/75 border-slate-800 hover:border-slate-600'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-2xl">{plant.emoji}</span>
                        <span className="text-xs font-extrabold text-emerald-300">
                          ₹{plant.driedPriceKg.min}–₹{plant.driedPriceKg.max}/kg
                        </span>
                      </div>
                      <h4 className="font-bold text-white text-sm mt-2">{plant.commonName}</h4>
                      <p className="text-[11px] italic text-slate-400">{plant.botanicalName}</p>
                      <p className="text-[11px] text-slate-300 mt-1.5 line-clamp-2">
                        {plant.medicinesMade[0]}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: LABS, SCIENTISTS & BUYERS DEMAND */}
        {activeTab === 'labs' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredReqs.map((req) => (
              <div
                key={req.reqCode}
                className="rounded-3xl bg-slate-900/90 border border-slate-800 hover:border-cyan-500/40 p-6 flex flex-col justify-between gap-4 shadow-xl"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-500/25">
                      {req.organizationType}
                    </span>
                    <span className="text-2xl font-extrabold text-emerald-300">
                      ₹{req.offeredPricePerKg}/kg
                    </span>
                  </div>

                  <div>
                    <h3 className="text-lg font-extrabold text-white">
                      Wanted: {req.plantName}
                    </h3>
                    <p className="text-sm text-cyan-200 font-semibold">{req.organizationName}</p>
                    <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-cyan-400" /> {req.cityState} · Contact: {req.contactPerson}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 text-xs bg-slate-950/80 border border-slate-800 rounded-2xl p-3">
                    <div>
                      <span className="text-slate-400">Required Part:</span>
                      <p className="font-semibold text-white">{req.requiredPart}</p>
                    </div>
                    <div>
                      <span className="text-slate-400">Quantity & Sample:</span>
                      <p className="font-semibold text-white">
                        {req.requiredQtyKg} kg ({req.sampleRequiredGrams}g sample)
                      </p>
                    </div>
                    <div className="col-span-2">
                      <span className="text-slate-400">Lab Quality / Active Spec:</span>
                      <p className="font-semibold text-teal-300">{req.activeCompoundSpec}</p>
                    </div>
                  </div>

                  {req.notes && <p className="text-xs text-slate-300">{req.notes}</p>}
                </div>

                <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-800">
                  <a
                    href={`tel:${cleanPhone(req.contactPhone)}`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs"
                  >
                    <Phone className="w-3.5 h-3.5" /> Call Buyer
                  </a>
                  <a
                    href={buildWaUrl(
                      req.contactPhone,
                      `Namaste ${req.contactPerson}, I saw your ${req.plantName} requirement (${req.reqCode}) on KisanVision VanAushadhi. I can supply clean ${req.requiredPart}.`
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-green-600/20 text-green-300 border border-green-500/30 font-bold text-xs"
                  >
                    <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                  </a>
                  <button
                    onClick={() => openOfferModal('requirement', req)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" /> Supply / Send Sample ({req.responsesCount || 0})
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TAB 3: FARMER / VILLAGE HERB STOCK */}
        {activeTab === 'stock' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredListings.map((item) => {
              const isSold = item.status === 'Sold Out';
              return (
                <div
                  key={item.listingCode}
                  className={`rounded-3xl border p-6 flex flex-col justify-between gap-4 ${
                    isSold
                      ? 'bg-slate-900/40 border-slate-800 opacity-75'
                      : 'bg-slate-900/90 border-slate-800 hover:border-emerald-500/40 shadow-xl'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                          {item.listingCode}
                        </span>
                        <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/25">
                          {item.condition}
                        </span>
                        {item.sampleAvailable && (
                          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-teal-500/15 text-teal-300 border border-teal-500/25">
                            Lab Sample Ready
                          </span>
                        )}
                      </div>
                      <span className="text-2xl font-extrabold text-amber-300">
                        ₹{item.askingPricePerKg}/kg
                      </span>
                    </div>

                    <div>
                      <h3 className="text-lg font-extrabold text-white">{item.plantName}</h3>
                      <p className="text-xs text-slate-400">
                        Part: <strong className="text-slate-200">{item.plantPart}</strong> · Stock:{' '}
                        <strong className="text-emerald-300">{item.quantityKg} kg</strong> · {item.sourceType}
                      </p>
                    </div>

                    {item.notes && (
                      <p className="text-xs text-slate-300 bg-slate-950/70 p-3 rounded-xl border border-slate-800">
                        {item.notes}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center justify-between text-xs text-slate-300 bg-slate-950/70 px-3 py-2 rounded-xl border border-slate-800">
                      <span>
                        Grower: <strong>{item.farmerName}</strong> ·{' '}
                        <span className="text-emerald-300 font-mono">{item.farmerPhone}</span>
                      </span>
                      <span className="text-slate-400">
                        {[item.village, item.district, item.state].filter(Boolean).join(', ')}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-800">
                    <a
                      href={`tel:${cleanPhone(item.farmerPhone)}`}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs"
                    >
                      <Phone className="w-3.5 h-3.5" /> Call Farmer
                    </a>
                    <a
                      href={buildWaUrl(
                        item.farmerPhone,
                        `Namaste ${item.farmerName}, we want to check your ${item.plantName} (${item.quantityKg} kg) listed on KisanVision VanAushadhi (${item.listingCode}).`
                      )}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-green-600/20 text-green-300 border border-green-500/30 font-bold text-xs"
                    >
                      <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                    </a>
                    <button
                      disabled={isSold}
                      onClick={() => openOfferModal('listing', item)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs cursor-pointer disabled:opacity-50"
                    >
                      <Send className="w-3.5 h-3.5" /> Lab/Buyer Offer ({item.offersCount || 0})
                    </button>
                    <button
                      onClick={() => handleToggleStockStatus(item)}
                      className="px-3 py-2 rounded-xl bg-slate-800 text-slate-300 border border-slate-700 text-xs font-semibold cursor-pointer"
                    >
                      {isSold ? 'Re-open' : 'Sold Out'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* MODAL: FARMER LIST MEDICINAL HERB */}
      <AnimatePresence>
        {showListModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-slate-900 border border-emerald-500/30 p-6 space-y-4 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-extrabold text-white">List Village / Farm Medicinal Herb</h2>
                <button onClick={() => setShowListModal(false)} className="p-2 rounded-xl bg-slate-800 text-slate-400 cursor-pointer">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={handlePublishListing} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-slate-400">Medicinal Plant *</label>
                  <select
                    value={listForm.plantId}
                    onChange={(e) => {
                      const p = catalog.find((c) => c.id === e.target.value);
                      setListForm({
                        ...listForm,
                        plantId: e.target.value,
                        plantName: p?.commonName || listForm.plantName,
                        plantPart: p?.usefulPart.split(',')[0].trim() || listForm.plantPart,
                        askingPricePerKg: p ? String(Math.round((p.driedPriceKg.min + p.driedPriceKg.max) / 2)) : listForm.askingPricePerKg
                      });
                    }}
                    className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                  >
                    {catalog.map((p) => (
                      <option key={p.id} value={p.id}>{p.commonName}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-slate-400">Useful Part *</label>
                  <input
                    required
                    value={listForm.plantPart}
                    onChange={(e) => setListForm({ ...listForm, plantPart: e.target.value })}
                    className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400">Condition</label>
                  <select
                    value={listForm.condition}
                    onChange={(e) => setListForm({ ...listForm, condition: e.target.value })}
                    className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                  >
                    <option value="Shade-Dried">Shade-Dried</option>
                    <option value="Sun-Dried">Sun-Dried</option>
                    <option value="Fresh Harvested">Fresh Harvested</option>
                    <option value="Powdered">Powdered</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-slate-400">Source Type</label>
                  <select
                    value={listForm.sourceType}
                    onChange={(e) => setListForm({ ...listForm, sourceType: e.target.value })}
                    className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                  >
                    <option value="Farm Cultivated">Farm Cultivated</option>
                    <option value="Village Bund / Homestead">Village Bund / Homestead</option>
                    <option value="Wild Sustainable (Non-Forest)">Wild Sustainable (Non-Forest)</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-slate-400">Quantity (kg) *</label>
                  <input
                    required
                    min="1"
                    type="number"
                    value={listForm.quantityKg}
                    onChange={(e) => setListForm({ ...listForm, quantityKg: e.target.value })}
                    className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400">Asking Rate (₹/kg) *</label>
                  <input
                    required
                    min="1"
                    type="number"
                    value={listForm.askingPricePerKg}
                    onChange={(e) => setListForm({ ...listForm, askingPricePerKg: e.target.value })}
                    className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400">Farmer / Collector Name *</label>
                  <input
                    required
                    value={listForm.farmerName}
                    onChange={(e) => setListForm({ ...listForm, farmerName: e.target.value })}
                    className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400">Phone / WhatsApp *</label>
                  <input
                    required
                    value={listForm.farmerPhone}
                    onChange={(e) => setListForm({ ...listForm, farmerPhone: e.target.value })}
                    placeholder="+91 98..."
                    className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400">District *</label>
                  <input
                    required
                    value={listForm.district}
                    onChange={(e) => setListForm({ ...listForm, district: e.target.value })}
                    className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400">State *</label>
                  <select
                    value={listForm.state}
                    onChange={(e) => setListForm({ ...listForm, state: e.target.value })}
                    className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                  >
                    {STATES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="flex items-center gap-2 text-xs text-teal-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={listForm.sampleAvailable}
                      onChange={(e) => setListForm({ ...listForm, sampleAvailable: e.target.checked })}
                    />
                    Can send 250g–500g sample to Labs / Scientists for testing
                  </label>
                </div>
                <div className="sm:col-span-2">
                  <textarea
                    rows={2}
                    placeholder="Harvest month, drying method, moisture quality..."
                    value={listForm.notes}
                    onChange={(e) => setListForm({ ...listForm, notes: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                  />
                </div>
                <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
                  <button type="button" onClick={() => setShowListModal(false)} className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-sm cursor-pointer">Cancel</button>
                  <button disabled={submitting} type="submit" className="px-5 py-2 rounded-xl bg-emerald-500 text-slate-950 font-bold text-sm cursor-pointer">
                    {submitting ? 'Publishing...' : 'Publish Stock'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL: LAB / SCIENTIST POST REQUIREMENT */}
      <AnimatePresence>
        {showLabReqModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-slate-900 border border-cyan-500/30 p-6 space-y-4 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-extrabold text-white">Post Lab / Pharma / Research Requirement</h2>
                <button onClick={() => setShowLabReqModal(false)} className="p-2 rounded-xl bg-slate-800 text-slate-400 cursor-pointer">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={handlePublishLabReq} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-slate-400">Lab / Company / Institute *</label>
                  <input
                    required
                    value={labForm.organizationName}
                    onChange={(e) => setLabForm({ ...labForm, organizationName: e.target.value })}
                    className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400">Buyer Type</label>
                  <select
                    value={labForm.organizationType}
                    onChange={(e) => setLabForm({ ...labForm, organizationType: e.target.value })}
                    className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                  >
                    <option value="Herbal Extract Lab">Herbal Extract Lab</option>
                    <option value="Ayurvedic Pharmacy">Ayurvedic Pharmacy</option>
                    <option value="Research Institute / Scientist">Research Institute / Scientist</option>
                    <option value="Export Buyer">Export Buyer</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-slate-400">Scientist / Buyer Name *</label>
                  <input
                    required
                    value={labForm.contactPerson}
                    onChange={(e) => setLabForm({ ...labForm, contactPerson: e.target.value })}
                    className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400">Contact Phone *</label>
                  <input
                    required
                    value={labForm.contactPhone}
                    onChange={(e) => setLabForm({ ...labForm, contactPhone: e.target.value })}
                    className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400">Plant Needed *</label>
                  <select
                    value={labForm.plantId}
                    onChange={(e) => {
                      const p = catalog.find((c) => c.id === e.target.value);
                      setLabForm({
                        ...labForm,
                        plantId: e.target.value,
                        plantName: p?.commonName || labForm.plantName,
                        requiredPart: p?.usefulPart.split(',')[0].trim() || labForm.requiredPart
                      });
                    }}
                    className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                  >
                    {catalog.map((p) => (
                      <option key={p.id} value={p.id}>{p.commonName}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-slate-400">Required Part *</label>
                  <input
                    required
                    value={labForm.requiredPart}
                    onChange={(e) => setLabForm({ ...labForm, requiredPart: e.target.value })}
                    className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400">Quantity Needed (kg) *</label>
                  <input
                    required
                    min="1"
                    type="number"
                    value={labForm.requiredQtyKg}
                    onChange={(e) => setLabForm({ ...labForm, requiredQtyKg: e.target.value })}
                    className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400">Price Offered (₹/kg) *</label>
                  <input
                    required
                    min="1"
                    type="number"
                    value={labForm.offeredPricePerKg}
                    onChange={(e) => setLabForm({ ...labForm, offeredPricePerKg: e.target.value })}
                    className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs text-slate-400">Active Compound / Moisture Specification</label>
                  <input
                    value={labForm.activeCompoundSpec}
                    onChange={(e) => setLabForm({ ...labForm, activeCompoundSpec: e.target.value })}
                    className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs text-slate-400">Lab / Delivery City & State *</label>
                  <input
                    required
                    placeholder="e.g. Hyderabad, Telangana"
                    value={labForm.cityState}
                    onChange={(e) => setLabForm({ ...labForm, cityState: e.target.value })}
                    className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                  />
                </div>
                <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
                  <button type="button" onClick={() => setShowLabReqModal(false)} className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-sm cursor-pointer">Cancel</button>
                  <button disabled={submitting} type="submit" className="px-5 py-2 rounded-xl bg-cyan-500 text-slate-950 font-bold text-sm cursor-pointer">
                    {submitting ? 'Posting...' : 'Post Buyer Requirement'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL: SUBMIT SAMPLE / BATCH OFFER */}
      <AnimatePresence>
        {offerTarget && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md rounded-3xl bg-slate-900 border border-teal-500/30 p-6 space-y-4 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-base font-extrabold text-white">
                  {offerTarget.type === 'requirement'
                    ? `Supply to ${offerTarget.item.organizationName}`
                    : `Send Offer to ${offerTarget.item.farmerName}`}
                </h2>
                <button onClick={() => setOfferTarget(null)} className="p-1.5 rounded-lg bg-slate-800 text-slate-400 cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <form onSubmit={handleSubmitOffer} className="space-y-3">
                <input
                  required
                  placeholder="Your Name *"
                  value={offerForm.senderName}
                  onChange={(e) => setOfferForm({ ...offerForm, senderName: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                />
                <input
                  required
                  placeholder="Your Phone / WhatsApp *"
                  value={offerForm.senderPhone}
                  onChange={(e) => setOfferForm({ ...offerForm, senderPhone: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                />
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="text-[11px] text-slate-400">Quantity (kg)</label>
                    <input
                      required
                      type="number"
                      value={offerForm.offeredQtyKg}
                      onChange={(e) => setOfferForm({ ...offerForm, offeredQtyKg: e.target.value })}
                      className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-400">Rate (₹/kg)</label>
                    <input
                      required
                      type="number"
                      value={offerForm.offeredPricePerKg}
                      onChange={(e) => setOfferForm({ ...offerForm, offeredPricePerKg: e.target.value })}
                      className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                    />
                  </div>
                </div>
                <label className="flex items-center gap-2 text-xs text-teal-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={offerForm.sendingLabSample}
                    onChange={(e) => setOfferForm({ ...offerForm, sendingLabSample: e.target.checked })}
                  />
                  Include 250g–500g lab quality verification sample
                </label>
                <textarea
                  rows={2}
                  placeholder="Notes on moisture, drying, pickup..."
                  value={offerForm.notes}
                  onChange={(e) => setOfferForm({ ...offerForm, notes: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                />
                <div className="flex justify-end gap-2">
                  <button type="button" onClick={() => setOfferTarget(null)} className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-sm cursor-pointer">Cancel</button>
                  <button disabled={submitting} type="submit" className="px-5 py-2 rounded-xl bg-teal-500 text-slate-950 font-bold text-sm cursor-pointer">
                    {submitting ? 'Sending...' : 'Confirm & Send'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default HerbConnect;
