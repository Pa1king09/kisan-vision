import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Stethoscope, Droplets, Dna, ShoppingBag, Camera, Upload, Image as ImageIcon,
  PhoneCall, AlertTriangle, ShieldAlert, CheckCircle2, Sparkles, Loader2,
  Plus, Minus, Trash2, Info, X, Search, Award, ArrowRight, RefreshCw, HeartPulse
} from 'lucide-react';
import toast from 'react-hot-toast';
import VoiceInput from '../components/VoiceInput';
import T from '../components/T';
import { useAuth } from '../context/AuthContext';
import { getActiveApiUrl } from '../utils/mobileInit';
import { playSuccessChime } from '../utils/soundFx';

const getApi = () => getActiveApiUrl();

const DEFAULT_ANIMALS = [
  { id: 'cow', label: 'Cow (गाय)', icon: '🐄', avgWeightKg: 380, supportsMilkPlan: true },
  { id: 'buffalo', label: 'Buffalo (भैंस)', icon: '🐃', avgWeightKg: 480, supportsMilkPlan: true },
  { id: 'goat', label: 'Goat (बकरी)', icon: '🐐', avgWeightKg: 35, supportsMilkPlan: true },
  { id: 'sheep', label: 'Sheep (भेड़)', icon: '🐑', avgWeightKg: 38, supportsMilkPlan: false },
  { id: 'ox', label: 'Ox / Bull (बैल)', icon: '🐂', avgWeightKg: 500, supportsMilkPlan: false },
  { id: 'hen', label: 'Hen / Poultry (मुर्गी)', icon: '🐔', avgWeightKg: 2, supportsMilkPlan: false },
];

const SEVERITY_STYLE = {
  Critical: { border: 'border-red-500/50', bg: 'bg-red-500/10', badge: 'bg-red-500/20 text-red-300 border-red-500/40', icon: '🚨' },
  High: { border: 'border-orange-500/40', bg: 'bg-orange-500/10', badge: 'bg-orange-500/20 text-orange-300 border-orange-500/40', icon: '⚠️' },
  Medium: { border: 'border-amber-500/40', bg: 'bg-amber-500/10', badge: 'bg-amber-500/20 text-amber-300 border-amber-500/40', icon: '⚡' },
  Low: { border: 'border-emerald-500/40', bg: 'bg-emerald-500/10', badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40', icon: '✅' },
};

export default function PashuCare() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('health'); // 'health' | 'milk' | 'breed' | 'pharmacy'

  // Metadata
  const [animals, setAnimals] = useState(DEFAULT_ANIMALS);
  const [selectedAnimal, setSelectedAnimal] = useState('cow');

  // ── Tab 1: Health Triage State ──────────────────────────────────────────────
  const [symptoms, setSymptoms] = useState('');
  const [triageFlags, setTriageFlags] = useState([]);
  const [weightKg, setWeightKg] = useState(380);
  const [healthImage, setHealthImage] = useState(null);
  const [healthResult, setHealthResult] = useState(null);
  const [healthLoading, setHealthLoading] = useState(false);
  const healthCamRef = useRef(null);
  const healthGalRef = useRef(null);

  // ── Tab 2: Milk Booster & Ration Planner State ──────────────────────────────
  const [milkBreed, setMilkBreed] = useState('Crossbred / Indigenous');
  const [currentMilkLiters, setCurrentMilkLiters] = useState(5);
  const [lactationStage, setLactationStage] = useState('mid');
  const [greenFodderStatus, setGreenFodderStatus] = useState('low');
  const [waterAccess, setWaterAccess] = useState('limited');
  const [mineralGiven, setMineralGiven] = useState(false);
  const [dewormedRecently, setDewormedRecently] = useState(false);
  const [season, setSeason] = useState('summer');
  const [milkPlanResult, setMilkPlanResult] = useState(null);
  const [milkLoading, setMilkLoading] = useState(false);

  // ── Tab 3: Breed AI State ───────────────────────────────────────────────────
  const [breedMode, setBreedMode] = useState('identify'); // 'identify' | 'recommend'
  const [breedImage, setBreedImage] = useState(null);
  const [visualDescription, setVisualDescription] = useState('');
  const [coatColor, setCoatColor] = useState('');
  const [earType, setEarType] = useState('');
  const [hornShape, setHornShape] = useState('');
  const [climate, setClimate] = useState('hot_dry');
  const [budget, setBudget] = useState('medium');
  const [goal, setGoal] = useState('milk_volume');
  const [fodder, setFodder] = useState('moderate');
  const [breedResult, setBreedResult] = useState(null);
  const [breedError, setBreedError] = useState('');
  const [breedLoading, setBreedLoading] = useState(false);
  const breedGalRef = useRef(null);
  const breedCamRef = useRef(null);

  // ── Tab 4: Pharmacy & Order State ───────────────────────────────────────────
  const [products, setProducts] = useState([]);
  const [productSearch, setProductSearch] = useState('');
  const [productCat, setProductCat] = useState('all');
  const [cart, setCart] = useState([]);
  const [orders, setOrders] = useState([]);
  const [farmerName, setFarmerName] = useState(user?.username || user?.name || '');
  const [farmerPhone, setFarmerPhone] = useState('');
  const [village, setVillage] = useState('');
  const [district, setDistrict] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Cash on Delivery');
  const [orderSubmitting, setOrderSubmitting] = useState(false);

  // Vet Consultation Modal
  const [vetModalOpen, setVetModalOpen] = useState(false);
  const [vetNotes, setVetNotes] = useState('');

  useEffect(() => {
    fetchMeta();
    fetchProducts();
    fetchOrders();
  }, []);

  const currentAnimalMeta = animals.find(a => a.id === selectedAnimal) || animals[0];

  const handleSelectAnimal = (animalId) => {
    setSelectedAnimal(animalId);
    const meta = animals.find(a => a.id === animalId);
    if (meta) setWeightKg(meta.avgWeightKg);
    setTriageFlags([]);
    setHealthResult(null);
    setMilkPlanResult(null);
    setBreedResult(null);
    setBreedError('');
    setCoatColor('');
    setEarType('');
    setHornShape('');
    if (animalId === 'hen') setGoal('backyard_eggs');
    else if (animalId === 'ox') setGoal('draught_work');
    else if (animalId === 'sheep') setGoal('meat_breeding');
    else setGoal('milk_volume');
  };

  const fetchMeta = async () => {
    try {
      const res = await axios.get(`${getApi()}/livestock/meta`);
      if (res.data?.success && res.data?.data?.animals) {
        setAnimals(res.data.data.animals);
      }
    } catch {}
  };

  const fetchProducts = async () => {
    try {
      const res = await axios.get(`${getApi()}/livestock/products`);
      if (res.data?.data) setProducts(res.data.data);
    } catch {}
  };

  const fetchOrders = async () => {
    try {
      const res = await axios.get(`${getApi()}/livestock/orders`);
      if (res.data?.data) setOrders(res.data.data);
    } catch {}
  };

  // Compress uploaded photo cleanly (mobile camera + gallery friendly)
  const handleCompressedImage = (file, setter) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new window.Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX = 1000;
        let w = img.width;
        let h = img.height;
        if (w > h && w > MAX) { h = Math.round((h * MAX) / w); w = MAX; }
        else if (h > MAX) { w = Math.round((w * MAX) / h); h = MAX; }
        canvas.width = w;
        canvas.height = h;
        canvas.getContext('2d').drawImage(img, 0, 0, w, h);
        setter(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = () => setter(ev.target.result);
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  };

  const toggleFlag = (id) => {
    setTriageFlags(prev => prev.includes(id) ? prev.filter(f => f !== id) : [...prev, id]);
  };

  const runHealthCheck = async (e) => {
    e?.preventDefault();
    if (!symptoms.trim() && triageFlags.length === 0 && !healthImage) {
      toast.error('Please speak/type symptoms, tick at least one sign, or upload a photo.');
      return;
    }
    setHealthLoading(true);
    setHealthResult(null);
    try {
      const res = await axios.post(`${getApi()}/livestock/health-check`, {
        animalType: selectedAnimal,
        symptoms,
        triageFlags,
        weightKg,
        image: healthImage
      });
      if (res.data?.success) {
        setHealthResult(res.data.data);
        playSuccessChime();
        toast.success('Pashu Care triage completed');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to run health check');
    } finally {
      setHealthLoading(false);
    }
  };

  const runMilkPlan = async (e) => {
    e?.preventDefault();
    setMilkLoading(true);
    try {
      const res = await axios.post(`${getApi()}/livestock/milk-plan`, {
        animalType: selectedAnimal,
        breed: milkBreed,
        currentMilkLiters,
        lactationStage,
        bodyWeightKg: weightKg,
        greenFodderStatus,
        waterAccess,
        mineralGiven,
        dewormedRecently,
        season
      });
      if (res.data?.success) {
        setMilkPlanResult(res.data.data);
        playSuccessChime();
        toast.success('Milk & Feed Ration Plan generated!');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to calculate milk plan');
    } finally {
      setMilkLoading(false);
    }
  };

  const runBreedAnalyze = async (e, overrides = {}) => {
    e?.preventDefault();
    const activeMode = overrides.mode || breedMode;
    if (activeMode === 'identify' && !breedImage && !coatColor.trim() && !earType.trim() && !hornShape.trim() && !visualDescription.trim()) {
      toast.error('Please upload an animal photo or enter coat/ear/horn traits.');
      return;
    }
    setBreedLoading(true);
    setBreedError('');
    try {
      const res = await axios.post(`${getApi()}/livestock/breed-analyze`, {
        mode: activeMode,
        animalType: selectedAnimal,
        image: breedImage,
        visualDescription: overrides.visualDescription ?? visualDescription,
        coatColor: overrides.coatColor ?? coatColor,
        earType: overrides.earType ?? earType,
        hornShape: overrides.hornShape ?? hornShape,
        climate,
        budget,
        goal,
        fodder
      });
      if (res.data?.success) {
        setBreedResult(res.data.data);
        if (res.data.data?.species_mismatch && res.data.data?.animalType) {
          toast(`Detected ${res.data.data.animalType.toUpperCase()} in photo (switched analysis automatically).`, { icon: '🔎' });
        }
        playSuccessChime();
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Breed analysis failed';
      if (err.response?.status === 422) {
        setBreedResult(null);
        setBreedError(msg);
      }
      toast.error(msg);
    } finally {
      setBreedLoading(false);
    }
  };

  // Cart Actions
  const addToCart = (product) => {
    if (product.requires_vet_approval) {
      setVetNotes(`Requesting vet review for: ${product.name} (${currentAnimalMeta.label}, ~${weightKg} kg).`);
      setVetModalOpen(true);
      return;
    }
    setCart(prev => {
      const existing = prev.find(i => i.productId === product.id);
      if (existing) {
        return prev.map(i => i.productId === product.id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { productId: product.id, name: product.name, unit: product.unit, price: product.price, quantity: 1 }];
    });
    toast.success(`Added "${product.name.split('(')[0].trim()}" to Pashu Cart`);
  };

  const updateCartQty = (productId, delta) => {
    setCart(prev => prev
      .map(i => i.productId === productId ? { ...i, quantity: i.quantity + delta } : i)
      .filter(i => i.quantity > 0)
    );
  };

  const cartTotal = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);

  const submitOrder = async (e, type = 'otc_order') => {
    e?.preventDefault();
    if (!farmerName.trim() || !farmerPhone.trim()) {
      toast.error('Please enter your Name and Mobile Number.');
      return;
    }
    setOrderSubmitting(true);
    try {
      const res = await axios.post(`${getApi()}/livestock/orders`, {
        orderType: type,
        farmerName,
        farmerPhone,
        village,
        district,
        animalType: selectedAnimal,
        animalWeightKg: weightKg,
        symptomsSummary: type === 'vet_consult_request' ? (vetNotes || symptoms) : symptoms,
        items: type === 'otc_order' ? cart.map(c => ({ productId: c.productId, quantity: c.quantity })) : [],
        paymentMethod
      });
      if (res.data?.success) {
        playSuccessChime();
        if (type === 'otc_order') {
          toast.success(`Order Confirmed! ID: ${res.data.data.orderCode}`);
          setCart([]);
        } else {
          toast.success(`Vet Callback Scheduled! Ref: ${res.data.data.orderCode}`);
          setVetModalOpen(false);
        }
        fetchOrders();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit request');
    } finally {
      setOrderSubmitting(false);
    }
  };

  const visibleProducts = products.filter(p => {
    if (productCat !== 'all' && p.category !== productCat) return false;
    if (productSearch.trim()) {
      const q = productSearch.toLowerCase();
      if (!p.name.toLowerCase().includes(q) && !p.description.toLowerCase().includes(q) && !p.why_used.toLowerCase().includes(q)) {
        return false;
      }
    }
    return true;
  });

  const sev = healthResult ? (SEVERITY_STYLE[healthResult.primary_condition?.severity] || SEVERITY_STYLE.Medium) : SEVERITY_STYLE.Medium;

  return (
    <div className="min-h-screen bg-brand-bg text-brand-text-primary pt-24 pb-20 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto space-y-8">

        {/* ── Hero Header ─────────────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: -15 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center max-w-4xl mx-auto space-y-3"
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold uppercase tracking-widest">
            <HeartPulse size={14} className="animate-pulse" />
            <T>KisanVision Pashu Care • Livestock & Dairy AI</T>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight font-display">
            <T>Complete Animal Health, Milk Booster & Breed Guide</T>
          </h1>
          <p className="text-sm sm:text-base text-brand-text-secondary max-w-2xl mx-auto">
            <T>Check visible or internal animal health problems via photo, voice, or text, boost low milk production with exact feed plans, identify breeds, and safely order verified supplements.</T>
          </p>
        </motion.div>

        {/* ── Step 1: Species Selector Strip ──────────────────────────────── */}
        <div className="bg-slate-900/80 border border-white/10 rounded-3xl p-4 sm:p-5 shadow-xl">
          <div className="flex items-center justify-between flex-wrap gap-2 mb-3">
            <span className="text-xs font-black uppercase tracking-widest text-emerald-400">
              1. <T>Select Your Animal</T>
            </span>
            <a
              href="tel:1962"
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/15 border border-rose-500/40 text-rose-300 text-[11px] font-bold hover:bg-rose-500/25 transition-all"
            >
              <PhoneCall size={12} /> <T>Emergency Mobile Vet: 1962</T>
            </a>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            {animals.map(animal => {
              const active = selectedAnimal === animal.id;
              return (
                <button
                  key={animal.id}
                  type="button"
                  onClick={() => handleSelectAnimal(animal.id)}
                  className={`p-3 rounded-2xl border text-left transition-all flex items-center gap-3 ${
                    active
                      ? 'bg-emerald-500 text-slate-950 border-emerald-400 font-black shadow-lg shadow-emerald-500/25 scale-[1.02]'
                      : 'bg-slate-950/60 border-white/10 text-gray-200 hover:border-emerald-500/40 hover:bg-slate-800/70'
                  }`}
                >
                  <span className="text-2xl">{animal.icon}</span>
                  <div className="min-w-0">
                    <div className="text-xs font-bold truncate">{animal.label}</div>
                    <div className={`text-[10px] ${active ? 'text-slate-900/80' : 'text-gray-400'}`}>
                      ~{animal.avgWeightKg} kg avg
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* ── Feature Navigation Tabs ─────────────────────────────────────── */}
        <div className="flex flex-wrap justify-center gap-2">
          {[
            { id: 'health', label: '🩺 Health & Vet Triage', icon: Stethoscope },
            { id: 'milk', label: '🥛 Milk & Feed Booster', icon: Droplets },
            { id: 'breed', label: '🧬 Breed ID & Recommender', icon: Dna },
            { id: 'pharmacy', label: `💊 Order Care & Cart (${cart.reduce((s, i) => s + i.quantity, 0)})`, icon: ShoppingBag },
          ].map(tab => {
            const active = activeTab === tab.id;
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 sm:px-5 py-3 rounded-2xl text-xs sm:text-sm font-black tracking-wide flex items-center gap-2 border transition-all ${
                  active
                    ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 border-emerald-400 shadow-lg shadow-emerald-500/25'
                    : 'bg-slate-900/70 border-white/10 text-gray-300 hover:text-white hover:border-emerald-500/40'
                }`}
              >
                <Icon size={16} />
                <T>{tab.label}</T>
              </button>
            );
          })}
        </div>

        {/* ════════════════════════════════════════════════════════════════════
            TAB 1: ANIMAL HEALTH & VET TRIAGE (PHOTO + VOICE + TEXT + FLAGS)
           ════════════════════════════════════════════════════════════════════ */}
        {activeTab === 'health' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Input Form */}
            <form onSubmit={runHealthCheck} className="lg:col-span-6 bg-slate-900/80 border border-white/10 rounded-3xl p-6 space-y-5 shadow-xl">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-black text-white flex items-center gap-2">
                  <span>{currentAnimalMeta.icon}</span>
                  <T>Describe or Show the Problem</T>
                </h2>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-gray-400">Weight (kg):</span>
                  <input
                    type="number"
                    min="1"
                    max="1200"
                    value={weightKg}
                    onChange={e => setWeightKg(e.target.value)}
                    className="w-20 bg-slate-950 border border-white/15 rounded-xl px-2.5 py-1 text-xs text-white text-center font-bold"
                  />
                </div>
              </div>

              {/* Photo Upload (Visible Issues) */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-emerald-400 uppercase tracking-wider block">
                  📷 <T>Upload Photo (For Skin Lumps, Wounds, Udder, Hooves, Poultry Comb)</T>
                </label>
                <input ref={healthCamRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={e => { handleCompressedImage(e.target.files?.[0], setHealthImage); e.target.value = ''; }} />
                <input ref={healthGalRef} type="file" accept="image/*" className="hidden" onChange={e => { handleCompressedImage(e.target.files?.[0], setHealthImage); e.target.value = ''; }} />

                {healthImage ? (
                  <div className="relative rounded-2xl overflow-hidden border border-emerald-500/40 bg-slate-950">
                    <img src={healthImage} alt="Animal symptom" className="w-full h-48 object-cover" />
                    <button
                      type="button"
                      onClick={() => setHealthImage(null)}
                      className="absolute top-2 right-2 p-1.5 rounded-full bg-black/70 text-red-400 hover:bg-black"
                    >
                      <X size={15} />
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-2.5">
                    <button type="button" onClick={() => healthCamRef.current?.click()} className="flex-1 py-3 px-4 rounded-2xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-xs font-bold flex items-center justify-center gap-2">
                      <Camera size={15} /> <T>Take Photo</T>
                    </button>
                    <button type="button" onClick={() => healthGalRef.current?.click()} className="flex-1 py-3 px-4 rounded-2xl bg-slate-950 hover:bg-slate-800 border border-white/15 text-gray-200 text-xs font-bold flex items-center justify-center gap-2">
                      <Upload size={15} /> <T>Choose from Gallery</T>
                    </button>
                  </div>
                )}
              </div>

              {/* Guided Triage Checkboxes (Crucial for Internal Problems!) */}
              {currentAnimalMeta.triageQuestions?.length > 0 && (
                <div className="space-y-2">
                  <label className="text-xs font-bold text-amber-400 uppercase tracking-wider block">
                    ✅ <T>Tick Visible or Inner Signs (Improves Safety & Accuracy)</T>
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {currentAnimalMeta.triageQuestions.map(q => {
                      const checked = triageFlags.includes(q.id);
                      return (
                        <button
                          key={q.id}
                          type="button"
                          onClick={() => toggleFlag(q.id)}
                          className={`p-2.5 rounded-xl border text-left text-xs flex items-center gap-2 transition-all ${
                            checked
                              ? 'bg-amber-500/20 border-amber-400/60 text-amber-200 font-bold'
                              : 'bg-slate-950/60 border-white/10 text-gray-300 hover:border-white/25'
                          }`}
                        >
                          <span className={`w-4 h-4 rounded flex items-center justify-center text-[10px] border ${checked ? 'bg-amber-400 text-slate-950 border-amber-400' : 'border-gray-600'}`}>
                            {checked ? '✓' : ''}
                          </span>
                          <span><T>{q.label}</T></span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Voice + Typing Description */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-gray-200">
                    🎙️ <T>Explain Inner / Other Problems by Voice or Typing</T>
                  </label>
                  <VoiceInput
                    size="sm"
                    onTranscript={(spoken) => setSymptoms(prev => prev ? `${prev} ${spoken}` : spoken)}
                  />
                </div>
                <textarea
                  rows={3}
                  value={symptoms}
                  onChange={e => setSymptoms(e.target.value)}
                  placeholder="Type or tap the mic to speak... e.g., Not eating since morning, swollen udder, clotted milk, bloated left belly, worms, low milk..."
                  className="w-full bg-slate-950 border border-white/15 rounded-2xl p-3.5 text-xs sm:text-sm text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500"
                />
                {currentAnimalMeta.quickSymptoms?.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {currentAnimalMeta.quickSymptoms.slice(0, 3).map((ex, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setSymptoms(ex)}
                        className="text-[11px] px-2.5 py-1 rounded-lg bg-slate-950 border border-white/10 text-gray-400 hover:text-emerald-300 hover:border-emerald-500/30 text-left"
                      >
                        {ex.slice(0, 48)}...
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={healthLoading}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:brightness-110 text-slate-950 font-black text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 disabled:opacity-50"
              >
                {healthLoading ? <><Loader2 size={18} className="animate-spin" /> Analyzing...</> : <><Stethoscope size={18} /> <T>Check Health & Get Safe Care Plan</T></>}
              </button>
            </form>

            {/* Health Result Panel */}
            <div className="lg:col-span-6 space-y-4">
              {!healthResult ? (
                <div className="bg-slate-900/60 border border-white/10 rounded-3xl p-8 text-center space-y-4 h-full flex flex-col justify-center">
                  <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto text-3xl">
                    {currentAnimalMeta.icon}
                  </div>
                  <h3 className="text-lg font-black text-white"><T>Safe Veterinary Triage Ready</T></h3>
                  <p className="text-xs text-gray-400 max-w-md mx-auto leading-relaxed">
                    <T>Upload a photo for visible wounds/skin/udder issues, tick signs for internal problems, or tap the mic to explain in your language. We explain why a condition is suspected, safe first-aid steps, and which supplements can be ordered safely.</T>
                  </p>
                  <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-[11px] text-amber-200 max-w-md mx-auto text-left">
                    ⚠️ <strong>Safety Rule:</strong> <T>Prescription antibiotics & injections always depend on animal weight & vet check—never self-inject without a vet.</T>
                  </div>
                </div>
              ) : (
                <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
                  {/* Emergency Alert */}
                  {healthResult.emergency_alert && (
                    <div className="p-4 rounded-2xl bg-red-950/70 border-2 border-red-500/60 flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <ShieldAlert className="text-red-400 shrink-0 mt-0.5 animate-pulse" size={22} />
                        <div className="text-xs space-y-1">
                          <div className="font-black text-red-300 uppercase tracking-wider">Emergency Veterinary Attention Needed</div>
                          <p className="text-red-100/90">Do first-aid steps below immediately and call Govt Mobile Vet 1962 or your nearest vet doctor.</p>
                        </div>
                      </div>
                      <a href="tel:1962" className="px-3 py-2 rounded-xl bg-red-500 text-white font-black text-xs shrink-0 flex items-center gap-1">
                        <PhoneCall size={13} /> 1962
                      </a>
                    </div>
                  )}

                  {/* Primary Diagnosis + XAI */}
                  <div className={`bg-slate-900/90 border ${sev.border} rounded-3xl p-5 space-y-4 shadow-xl`}>
                    <div className="flex items-start justify-between gap-3 flex-wrap">
                      <div>
                        <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase border ${sev.badge} mb-2`}>
                          {sev.icon} {healthResult.primary_condition.severity} Priority • {healthResult.confidence}% Match
                        </span>
                        <h3 className="text-xl font-black text-white">{healthResult.primary_condition.name}</h3>
                        <p className="text-xs text-gray-400 mt-1">{healthResult.animalLabel} • Est. Weight: {healthResult.resolvedWeightKg} kg</p>
                      </div>
                      <VoiceInput
                        showSpeaker={true}
                        textToSpeak={`${healthResult.primary_condition.name}. ${healthResult.primary_condition.xai_reasoning}. First aid: ${healthResult.primary_condition.immediate_first_aid?.join('. ')}`}
                      />
                    </div>

                    {/* Why AI Suspects This (XAI) */}
                    <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-white/10 text-xs space-y-1.5">
                      <div className="font-bold text-emerald-400 uppercase tracking-wider text-[10px]">Why This Is Suspected (XAI Explanation)</div>
                      <p className="text-gray-200 leading-relaxed">{healthResult.primary_condition.xai_reasoning}</p>
                      {healthResult.matched_signals?.length > 0 && (
                        <div className="flex flex-wrap gap-1 pt-1">
                          {healthResult.matched_signals.map((s, idx) => (
                            <span key={idx} className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 text-[10px]">✓ {s}</span>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Immediate First-Aid */}
                    <div className="space-y-2">
                      <div className="text-xs font-black uppercase tracking-wider text-cyan-400">1. Immediate First-Aid & Home Care</div>
                      <ul className="space-y-1.5 text-xs text-gray-200">
                        {healthResult.primary_condition.immediate_first_aid?.map((step, idx) => (
                          <li key={idx} className="flex items-start gap-2 bg-slate-950/50 p-2.5 rounded-xl border border-white/5">
                            <CheckCircle2 size={14} className="text-emerald-400 shrink-0 mt-0.5" />
                            <span>{step}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Why this treatment + Vet prescription guard */}
                    <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-xs space-y-2">
                      <div className="font-black text-amber-300">2. Why These Medicines / Supplements Are Used</div>
                      <p className="text-gray-200 leading-relaxed">{healthResult.primary_condition.why_this_treatment}</p>
                      <div className="pt-1 border-t border-amber-500/20 text-amber-200 font-medium">
                        🩺 {healthResult.primary_condition.vet_prescription_note}
                      </div>
                    </div>

                    {/* Differential Conditions */}
                    {healthResult.differential_conditions?.length > 0 && (
                      <div className="text-xs text-gray-400">
                        <span className="font-bold text-gray-300">Other possibilities to check: </span>
                        {healthResult.differential_conditions.map(d => d.name).join(' • ')}
                      </div>
                    )}

                    {/* Recommended OTC Supplements + Direct Order / Vet Request */}
                    {healthResult.recommended_products?.length > 0 && (
                      <div className="pt-2 border-t border-white/10 space-y-2.5">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-black uppercase tracking-wider text-emerald-400">
                            3. Recommended Care & Order Options
                          </span>
                          <button
                            type="button"
                            onClick={() => setActiveTab('pharmacy')}
                            className="text-[11px] font-bold text-cyan-400 hover:underline flex items-center gap-1"
                          >
                            Open Cart ({cart.reduce((s, i) => s + i.quantity, 0)}) <ArrowRight size={12} />
                          </button>
                        </div>
                        <div className="space-y-2">
                          {healthResult.recommended_products.map(prod => (
                            <div key={prod.id} className="p-3 rounded-2xl bg-slate-950/70 border border-white/10 flex items-center justify-between gap-3">
                              <div className="min-w-0">
                                <div className="text-xs font-bold text-white flex items-center gap-1.5 flex-wrap">
                                  <span>{prod.name}</span>
                                  {prod.requires_vet_approval ? (
                                    <span className="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 text-[9px] font-black">Vet Approval Required</span>
                                  ) : (
                                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[9px] font-black">₹{prod.price}</span>
                                  )}
                                </div>
                                <p className="text-[11px] text-gray-400 mt-0.5">{prod.dosage_guide}</p>
                              </div>
                              <button
                                type="button"
                                onClick={() => addToCart(prod)}
                                className={`px-3 py-2 rounded-xl text-[11px] font-black shrink-0 ${
                                  prod.requires_vet_approval
                                    ? 'bg-rose-500/20 border border-rose-500/40 text-rose-300 hover:bg-rose-500/30'
                                    : 'bg-emerald-500 text-slate-950 hover:brightness-110'
                                }`}
                              >
                                {prod.requires_vet_approval ? 'Book Vet Call' : '+ Order'}
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </div>
          </div>
        )}

        {/* ════════════════════════════════════════════════════════════════════
            TAB 2: MILK YIELD BOOSTER & FEED RATION PLANNER
           ════════════════════════════════════════════════════════════════════ */}
        {activeTab === 'milk' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form onSubmit={runMilkPlan} className="lg:col-span-5 bg-slate-900/80 border border-white/10 rounded-3xl p-6 space-y-4 shadow-xl">
              <h2 className="text-lg font-black text-white flex items-center gap-2">
                <Droplets className="text-cyan-400" size={20} />
                <T>Why Is Milk Low? Ration & Booster Check</T>
              </h2>
              {!currentAnimalMeta.supportsMilkPlan && (
                <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200">
                  Note: Milk ration calculations are tailored for <strong>Cow, Buffalo & Goat</strong>. You can still generate general nutrition guidance or switch to Cow/Buffalo/Goat above.
                </div>
              )}

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="text-gray-400 block mb-1">Current Milk (Litres/day)</label>
                  <input type="number" step="0.5" min="0" value={currentMilkLiters} onChange={e => setCurrentMilkLiters(e.target.value)} className="w-full bg-slate-950 border border-white/15 rounded-xl px-3 py-2 text-white font-bold" />
                </div>
                <div>
                  <label className="text-gray-400 block mb-1">Body Weight (kg)</label>
                  <input type="number" min="10" value={weightKg} onChange={e => setWeightKg(e.target.value)} className="w-full bg-slate-950 border border-white/15 rounded-xl px-3 py-2 text-white font-bold" />
                </div>
                <div>
                  <label className="text-gray-400 block mb-1">Lactation Stage</label>
                  <select value={lactationStage} onChange={e => setLactationStage(e.target.value)} className="w-full bg-slate-950 border border-white/15 rounded-xl px-3 py-2 text-white">
                    <option value="early">Early (0–3 months)</option>
                    <option value="mid">Mid (3–6 months)</option>
                    <option value="late">Late (7+ months)</option>
                    <option value="dry_pregnant">Dry / Pregnant</option>
                  </select>
                </div>
                <div>
                  <label className="text-gray-400 block mb-1">Season</label>
                  <select value={season} onChange={e => setSeason(e.target.value)} className="w-full bg-slate-950 border border-white/15 rounded-xl px-3 py-2 text-white">
                    <option value="summer">Summer (Hot)</option>
                    <option value="monsoon">Monsoon</option>
                    <option value="winter">Winter</option>
                  </select>
                </div>
                <div>
                  <label className="text-gray-400 block mb-1">Green Fodder Given?</label>
                  <select value={greenFodderStatus} onChange={e => setGreenFodderStatus(e.target.value)} className="w-full bg-slate-950 border border-white/15 rounded-xl px-3 py-2 text-white">
                    <option value="low">Low / Mostly Dry Straw</option>
                    <option value="none">No Green Fodder</option>
                    <option value="sufficient">Sufficient Green Fodder</option>
                  </select>
                </div>
                <div>
                  <label className="text-gray-400 block mb-1">Water Access</label>
                  <select value={waterAccess} onChange={e => setWaterAccess(e.target.value)} className="w-full bg-slate-950 border border-white/15 rounded-xl px-3 py-2 text-white">
                    <option value="limited">2–3 times/day only</option>
                    <option value="unlimited">24x7 Clean Water</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2 text-xs">
                <label className="flex items-center gap-2.5 p-2.5 rounded-xl bg-slate-950/60 border border-white/10 cursor-pointer">
                  <input type="checkbox" checked={mineralGiven} onChange={e => setMineralGiven(e.target.checked)} className="accent-emerald-500" />
                  <span>Giving 50g daily Chelated Mineral Mixture</span>
                </label>
                <label className="flex items-center gap-2.5 p-2.5 rounded-xl bg-slate-950/60 border border-white/10 cursor-pointer">
                  <input type="checkbox" checked={dewormedRecently} onChange={e => setDewormedRecently(e.target.checked)} className="accent-emerald-500" />
                  <span>Dewormed within the last 3–4 months</span>
                </label>
              </div>

              <button type="submit" disabled={milkLoading} className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-cyan-500 to-emerald-500 text-slate-950 font-black text-sm flex items-center justify-center gap-2">
                {milkLoading ? <Loader2 size={18} className="animate-spin" /> : <Droplets size={18} />}
                <T>Generate Milk-Boosting Diet & Plan</T>
              </button>
            </form>

            <div className="lg:col-span-7">
              {!milkPlanResult ? (
                <div className="bg-slate-900/60 border border-white/10 rounded-3xl p-8 text-center h-full flex flex-col justify-center space-y-3">
                  <Droplets size={36} className="mx-auto text-cyan-400" />
                  <h3 className="text-lg font-black text-white"><T>Scientific Dairy Ration & Milk Yield Planner</T></h3>
                  <p className="text-xs text-gray-400 max-w-md mx-auto">
                    <T>70% of low-milk cases happen because of missing water, green fodder, or mineral mixture—not disease. Enter your animal's details to get an exact daily feeding plan in kg & litres.</T>
                  </p>
                </div>
              ) : (
                <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="bg-slate-900/90 border border-cyan-500/30 rounded-3xl p-6 space-y-5 shadow-xl">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div>
                      <span className="text-[10px] font-black uppercase tracking-widest text-cyan-400">Expected Improvement</span>
                      <h3 className="text-xl font-black text-white">{milkPlanResult.expected_improvement}</h3>
                    </div>
                    <VoiceInput
                      showSpeaker={true}
                      textToSpeak={`Expected milk improvement: ${milkPlanResult.expected_improvement}. Daily green fodder: ${milkPlanResult.daily_ration.green_fodder}. Clean water: ${milkPlanResult.daily_ration.clean_water}.`}
                    />
                  </div>

                  {/* Root Causes Found */}
                  {milkPlanResult.root_causes?.length > 0 && (
                    <div className="space-y-2">
                      <div className="text-xs font-black uppercase tracking-wider text-amber-400">Why Milk Is Currently Low</div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {milkPlanResult.root_causes.map((rc, idx) => (
                          <div key={idx} className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/25 text-xs space-y-1">
                            <div className="font-black text-amber-300">{rc.title}</div>
                            <p className="text-gray-300 leading-relaxed">{rc.detail}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Daily Ration Table */}
                  <div className="space-y-2">
                    <div className="text-xs font-black uppercase tracking-wider text-emerald-400">Exact Daily Feed & Water Plan</div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                      {Object.entries(milkPlanResult.daily_ration).map(([k, v]) => (
                        <div key={k} className="p-3 rounded-2xl bg-slate-950/70 border border-white/10">
                          <div className="text-[10px] uppercase font-bold text-gray-400">{k.replace('_', ' ')}</div>
                          <div className="text-white font-semibold mt-0.5">{v}</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Feeding Instructions */}
                  <div className="space-y-1.5">
                    <div className="text-xs font-black uppercase tracking-wider text-cyan-400">Step-by-Step Feeding Instructions</div>
                    <ul className="space-y-1.5 text-xs text-gray-200">
                      {milkPlanResult.milk_boosting_instructions.map((inst, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <CheckCircle2 size={14} className="text-emerald-400 shrink-0 mt-0.5" />
                          <span>{inst}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Recommended Milk Boosters */}
                  <div className="pt-3 border-t border-white/10 space-y-2">
                    <div className="text-xs font-black uppercase tracking-wider text-emerald-400">Order Recommended Milk Boosters</div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {milkPlanResult.recommended_products.map(p => (
                        <div key={p.id} className="p-3 rounded-2xl bg-slate-950/70 border border-white/10 flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-white truncate">{p.name}</div>
                            <div className="text-[11px] text-emerald-400 font-black">₹{p.price} • {p.unit}</div>
                          </div>
                          <button type="button" onClick={() => addToCart(p)} className="px-3 py-1.5 rounded-xl bg-emerald-500 text-slate-950 text-[11px] font-black shrink-0">+ Order</button>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </div>
          </div>
        )}

        {/* ════════════════════════════════════════════════════════════════════
            TAB 3: BREED IDENTIFIER & CLIMATE-SMART BREED RECOMMENDER
           ════════════════════════════════════════════════════════════════════ */}
        {activeTab === 'breed' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form onSubmit={runBreedAnalyze} className="lg:col-span-5 bg-slate-900/80 border border-white/10 rounded-3xl p-6 space-y-4 shadow-xl">
              <div className="flex gap-2 p-1 rounded-2xl bg-slate-950 border border-white/10">
                <button type="button" onClick={() => { setBreedMode('identify'); setBreedResult(null); }} className={`flex-1 py-2 rounded-xl text-xs font-black ${breedMode === 'identify' ? 'bg-emerald-500 text-slate-950' : 'text-gray-400'}`}>
                  📷 Identify Breed
                </button>
                <button type="button" onClick={() => { setBreedMode('recommend'); setBreedResult(null); }} className={`flex-1 py-2 rounded-xl text-xs font-black ${breedMode === 'recommend' ? 'bg-emerald-500 text-slate-950' : 'text-gray-400'}`}>
                  🏆 Recommend Best Breed
                </button>
              </div>

              {breedMode === 'identify' ? (
                <div className="space-y-3 text-xs">
                  <input ref={breedCamRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={e => { handleCompressedImage(e.target.files?.[0], setBreedImage); setBreedError(''); e.target.value = ''; }} />
                  <input ref={breedGalRef} type="file" accept="image/*" className="hidden" onChange={e => { handleCompressedImage(e.target.files?.[0], setBreedImage); setBreedError(''); e.target.value = ''; }} />
                  {breedImage ? (
                    <div className="relative rounded-2xl overflow-hidden border border-emerald-500/40">
                      <img src={breedImage} alt="Breed" className="w-full h-44 object-cover" />
                      <button type="button" onClick={() => { setBreedImage(null); setBreedError(''); }} className="absolute top-2 right-2 p-1 rounded-full bg-black/70 text-red-400"><X size={14} /></button>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <button type="button" onClick={() => breedCamRef.current?.click()} className="flex-1 py-4 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 flex flex-col items-center gap-1 font-bold">
                        <Camera size={20} />
                        <span>Take Animal Photo</span>
                      </button>
                      <button type="button" onClick={() => breedGalRef.current?.click()} className="flex-1 py-4 rounded-2xl border border-dashed border-white/15 hover:border-emerald-500/40 text-gray-300 flex flex-col items-center gap-1 font-bold">
                        <ImageIcon size={20} className="text-emerald-400" />
                        <span>Choose from Gallery</span>
                      </button>
                    </div>
                  )}

                  {/* Quick 1-Tap Visual Trait Chips (boosts accuracy on look-alike breeds) */}
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 block">Optional Quick Trait Confirm (Improves Look-Alike Accuracy)</span>
                    <div className="flex flex-wrap gap-1.5">
                      {(selectedAnimal === 'cow' ? [
                        { label: 'Black & White Patches', coat: 'black and white patches', ear: 'short', horn: 'short' },
                        { label: 'Long Drooping Leaf Ears + Red Coat', coat: 'red spotted', ear: 'long drooping curled leaf', horn: 'half moon curved' },
                        { label: 'Loose Dewlap + Stumpy Horns', coat: 'reddish dun', ear: 'medium drooping', horn: 'short stumpy' },
                        { label: 'Light Fawn / Golden + Dark Muzzle', coat: 'light fawn golden', ear: 'short alert', horn: 'small inward' },
                        { label: 'Pure White / Silver Grey', coat: 'white silver grey', ear: 'medium', horn: 'lyre upward' },
                      ] : selectedAnimal === 'buffalo' ? [
                        { label: 'Jet Black + Spiral Jalebi Horns', coat: 'jet black', ear: 'short', horn: 'tightly coiled spiral jalebi' },
                        { label: 'Heavy Black + Drooping Broad Horns', coat: 'black', ear: 'medium drooping', horn: 'heavy broad drooping' },
                        { label: 'Silver/Rusty Grey + Sickle Horns', coat: 'silver grey brown', ear: 'medium', horn: 'sickle flat' },
                      ] : selectedAnimal === 'hen' ? [
                        { label: 'All Black Feathers & Black Comb', coat: 'jet black', ear: 'black comb', horn: '' },
                        { label: 'Pure White Feathers & Red Comb', coat: 'pure white', ear: 'red comb', horn: '' },
                        { label: 'Colorful Brown/Desi Plumage', coat: 'multicolor brown', ear: 'red comb', horn: '' },
                      ] : [
                        { label: 'Long Drooping Ears + White', coat: 'white tan', ear: 'long drooping', horn: 'short' },
                        { label: 'Solid Black', coat: 'jet black', ear: 'short', horn: 'small' },
                        { label: 'Spotted Brown & White', coat: 'brown white spotted', ear: 'leaf drooping', horn: 'curved' },
                      ]).map((chip, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            setCoatColor(chip.coat);
                            setEarType(chip.ear);
                            setHornShape(chip.horn);
                          }}
                          className={`px-2.5 py-1 rounded-lg border text-[10px] font-bold transition-all ${
                            coatColor === chip.coat && earType === chip.ear
                              ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                              : 'bg-slate-950 border-white/10 text-gray-300 hover:border-emerald-500/40'
                          }`}
                        >
                          {chip.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <input value={coatColor} onChange={e => setCoatColor(e.target.value)} placeholder="Coat Color (e.g., Black & white patches, Red spotted, Jet black)" className="w-full bg-slate-950 border border-white/15 rounded-xl px-3 py-2 text-white" />
                  <div className="grid grid-cols-2 gap-2">
                    <input value={earType} onChange={e => setEarType(e.target.value)} placeholder="Ears (e.g., Long drooping)" className="bg-slate-950 border border-white/15 rounded-xl px-3 py-2 text-white" />
                    <input value={hornShape} onChange={e => setHornShape(e.target.value)} placeholder="Horns (e.g., Spiral, Half-moon)" className="bg-slate-950 border border-white/15 rounded-xl px-3 py-2 text-white" />
                  </div>
                  <textarea rows={2} value={visualDescription} onChange={e => setVisualDescription(e.target.value)} placeholder="Any other details (hump, black comb, size)..." className="w-full bg-slate-950 border border-white/15 rounded-xl px-3 py-2 text-white" />
                </div>
              ) : (
                <div className="space-y-3 text-xs">
                  <div>
                    <label className="text-gray-400 block mb-1">Your Region Climate</label>
                    <select value={climate} onChange={e => setClimate(e.target.value)} className="w-full bg-slate-950 border border-white/15 rounded-xl px-3 py-2.5 text-white">
                      <option value="hot_dry">Hot & Dry (Rajasthan, Telangana, Vidarbha, AP)</option>
                      <option value="humid_coastal">Humid / Coastal (Kerala, Bengal, Odisha, Konkan)</option>
                      <option value="moderate">Moderate / Irrigated (Punjab, Haryana, UP, MP)</option>
                      <option value="hilly_cool">Hilly / Cool (Himachal, Uttarakhand, Northeast)</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-gray-400 block mb-1">Feed & Cooling Budget</label>
                    <select value={budget} onChange={e => setBudget(e.target.value)} className="w-full bg-slate-950 border border-white/15 rounded-xl px-3 py-2.5 text-white">
                      <option value="low">Low / Smallholder (Minimal vet & cooling cost)</option>
                      <option value="medium">Medium (Balanced farm budget)</option>
                      <option value="high">Commercial Dairy / High Input</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-gray-400 block mb-1">Primary Farming Goal</label>
                    <select value={goal} onChange={e => setGoal(e.target.value)} className="w-full bg-slate-950 border border-white/15 rounded-xl px-3 py-2.5 text-white">
                      <option value="milk_volume">High Milk Volume</option>
                      <option value="a2_fat">A2 Desi Milk / High Butterfat & Ghee</option>
                      <option value="meat_breeding">Meat & Fast Breeding</option>
                      <option value="draught_work">Heavy Field Plowing / Ox Work</option>
                      <option value="backyard_eggs">Backyard Eggs & Dual Poultry</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-gray-400 block mb-1">Green Fodder Availability</label>
                    <select value={fodder} onChange={e => setFodder(e.target.value)} className="w-full bg-slate-950 border border-white/15 rounded-xl px-3 py-2.5 text-white">
                      <option value="abundant">Abundant Green Fodder</option>
                      <option value="moderate">Moderate Fodder + Crop Straw</option>
                      <option value="scarce">Limited / Dryland Grazing Only</option>
                    </select>
                  </div>
                </div>
              )}

              <button type="submit" disabled={breedLoading} className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-black text-sm flex items-center justify-center gap-2">
                {breedLoading ? <Loader2 size={18} className="animate-spin" /> : <Dna size={18} />}
                {breedMode === 'identify' ? <T>Identify Breed & Traits</T> : <T>Recommend Best Breeds for My Farm</T>}
              </button>
            </form>

            <div className="lg:col-span-7 space-y-4">
              {breedError ? (
                <div className="bg-red-950/50 border-2 border-red-500/50 rounded-3xl p-7 text-center space-y-3">
                  <div className="text-3xl">🚫</div>
                  <h3 className="text-lg font-black text-white">No Livestock Animal Detected</h3>
                  <p className="text-xs text-red-200 max-w-md mx-auto leading-relaxed">{breedError}</p>
                </div>
              ) : !breedResult ? (
                <div className="bg-slate-900/60 border border-white/10 rounded-3xl p-8 text-center h-full flex flex-col justify-center space-y-3">
                  <Dna size={36} className="mx-auto text-emerald-400" />
                  <h3 className="text-lg font-black text-white"><T>Smart Breed Identifier & Farm-Fit Selector</T></h3>
                  <p className="text-xs text-gray-400 max-w-md mx-auto">
                    <T>Upload a photo for AI CNN + coat/plumage visual analysis, or tap a trait chip to confirm ear/horn shape—or switch to Recommend Best Breed for your climate and fodder budget.</T>
                  </p>
                </div>
              ) : breedResult.mode === 'identify' ? (
                <div className="bg-slate-900/90 border border-emerald-500/30 rounded-3xl p-6 space-y-4">
                  {breedResult.species_mismatch && (
                    <div className="p-3 rounded-2xl bg-amber-500/15 border border-amber-500/40 text-xs text-amber-200">
                      🔎 Note: You had selected <strong>{breedResult.selected_species?.toUpperCase()}</strong>, but the photo looks like <strong>{breedResult.animalType?.toUpperCase()}</strong> ({breedResult.cnn_top_label}). Showing matches for {breedResult.animalType?.toUpperCase()}.
                    </div>
                  )}

                  <div className="flex items-start justify-between gap-3 flex-wrap">
                    <div>
                      <span className="text-[10px] font-black uppercase text-emerald-400">Identified Breed • {breedResult.confidence}% Visual & Trait Match</span>
                      <h3 className="text-2xl font-black text-white">{breedResult.identified_breed.name}</h3>
                      <p className="text-xs text-gray-400">Origin: {breedResult.identified_breed.origin}</p>
                    </div>
                  </div>

                  {breedResult.visual_telemetry && (
                    <div className="p-3 rounded-2xl bg-slate-950/80 border border-white/10 text-xs space-y-1.5">
                      <div className="text-[10px] font-black uppercase tracking-wider text-cyan-400">
                        AI Vision Analysis • {breedResult.visual_telemetry.dominant_coat}
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {breedResult.cnn_top_label && (
                          <span className="px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300 text-[10px]">CNN Class: {breedResult.cnn_top_label}</span>
                        )}
                        {breedResult.matched_traits?.map((r, i) => (
                          <span key={i} className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 text-[10px]">✓ {r}</span>
                        ))}
                      </div>
                    </div>
                  )}

                  {breedResult.refinement_hint && (
                    <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200">
                      ⚠️ {breedResult.refinement_hint}
                    </div>
                  )}

                  <p className="text-xs text-gray-200 leading-relaxed">{breedResult.identified_breed.summary}</p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                    <div className="p-3 rounded-xl bg-slate-950 border border-white/10"><div className="text-[10px] text-gray-400">Output</div><div className="font-bold text-emerald-400">{breedResult.identified_breed.yield_metric}</div></div>
                    <div className="p-3 rounded-xl bg-slate-950 border border-white/10"><div className="text-[10px] text-gray-400">Fat / Type</div><div className="font-bold text-white">{breedResult.identified_breed.fat_percent}</div></div>
                    <div className="p-3 rounded-xl bg-slate-950 border border-white/10"><div className="text-[10px] text-gray-400">Heat Tolerance</div><div className="font-bold text-amber-300">{breedResult.identified_breed.heat_tolerance}</div></div>
                    <div className="p-3 rounded-xl bg-slate-950 border border-white/10"><div className="text-[10px] text-gray-400">Upkeep Cost</div><div className="font-bold text-cyan-300">{breedResult.identified_breed.maintenance_cost}</div></div>
                  </div>

                  {breedResult.other_possibilities?.length > 0 && (
                    <div className="pt-2 border-t border-white/10 space-y-1.5">
                      <div className="text-[10px] font-black uppercase tracking-wider text-gray-400">Close Alternative Matches</div>
                      <div className="flex flex-wrap gap-2">
                        {breedResult.other_possibilities.map(alt => (
                          <span key={alt.id} className="px-3 py-1 rounded-xl bg-slate-950 border border-white/10 text-xs text-gray-300">
                            {alt.name} {alt.match_confidence ? `(${alt.match_confidence}%)` : ''}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200">
                    💡 {breedResult.recommendation_fit_note}
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  {breedResult.climate_mistake_alert && (
                    <div className="p-4 rounded-2xl bg-amber-500/15 border border-amber-500/40 text-xs text-amber-200 flex items-start gap-2.5">
                      <AlertTriangle className="text-amber-400 shrink-0 mt-0.5" size={18} />
                      <span>{breedResult.climate_mistake_alert}</span>
                    </div>
                  )}
                  {breedResult.top_recommendations.map((b, idx) => (
                    <div key={b.id} className="bg-slate-900/90 border border-white/10 rounded-3xl p-5 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="text-[10px] font-black uppercase text-emerald-400">Rank #{idx + 1} • {b.suitability_score}% Farm Match</span>
                          <h4 className="text-lg font-black text-white">{b.name}</h4>
                          <p className="text-[11px] text-gray-400">{b.origin} • {b.yield_metric}</p>
                        </div>
                        <Award className={idx === 0 ? 'text-amber-400' : 'text-gray-500'} size={24} />
                      </div>
                      <p className="text-xs text-gray-300">{b.summary}</p>
                      <div className="flex flex-wrap gap-1.5">
                        {b.fit_reasons.map((r, i) => (
                          <span key={i} className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 text-[10px] font-bold">✓ {r}</span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ════════════════════════════════════════════════════════════════════
            TAB 4: PASHU PHARMACY & SAFE DIRECT ORDER CHECKOUT
           ════════════════════════════════════════════════════════════════════ */}
        {activeTab === 'pharmacy' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Catalog */}
            <div className="lg:col-span-8 space-y-4">
              <div className="bg-slate-900/80 border border-white/10 rounded-2xl p-4 flex flex-wrap gap-3 items-center justify-between">
                <div className="relative flex-1 min-w-[200px]">
                  <Search size={15} className="absolute left-3 top-3 text-gray-400" />
                  <input
                    value={productSearch}
                    onChange={e => setProductSearch(e.target.value)}
                    placeholder="Search calcium, mineral mix, dewormer, udder spray..."
                    className="w-full bg-slate-950 border border-white/15 rounded-xl pl-9 pr-3 py-2 text-xs text-white"
                  />
                </div>
                <select value={productCat} onChange={e => setProductCat(e.target.value)} className="bg-slate-950 border border-white/15 rounded-xl px-3 py-2 text-xs text-white">
                  <option value="all">All Care Categories</option>
                  <option value="milk_nutrition">Milk & Mineral Boosters</option>
                  <option value="topical_care">Udder, Wound & Tick Sprays</option>
                  <option value="digestion_recovery">Bloat & Liver Tonics</option>
                  <option value="parasite_control">Dewormers</option>
                  <option value="poultry_care">Poultry Care</option>
                  <option value="vet_prescription">Vet-Prescription Guidance</option>
                </select>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {visibleProducts.map(p => (
                  <div key={p.id} className="bg-slate-900/80 border border-white/10 rounded-2xl p-4 flex flex-col justify-between space-y-3">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${p.requires_vet_approval ? 'bg-rose-500/20 text-rose-300' : 'bg-emerald-500/20 text-emerald-300'}`}>
                          {p.requires_vet_approval ? '🩺 Vet Approval Only' : '✅ Safe OTC Direct Order'}
                        </span>
                        <span className="text-[11px] text-gray-400">{p.unit}</span>
                      </div>
                      <h3 className="text-sm font-black text-white">{p.name}</h3>
                      <p className="text-[11px] text-gray-400">{p.description}</p>
                      <div className="p-2.5 rounded-xl bg-slate-950/70 border border-white/5 text-[11px] text-gray-300 space-y-1">
                        <div><strong className="text-emerald-400">Why used:</strong> {p.why_used}</div>
                        <div><strong className="text-cyan-400">Dosage:</strong> {p.dosage_guide}</div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-white/10">
                      <div className="text-sm font-black text-white">
                        {p.requires_vet_approval ? 'Free Vet Consult' : <>₹{p.price} <span className="text-xs line-through text-gray-500 font-normal">₹{p.mrp}</span></>}
                      </div>
                      <button
                        type="button"
                        onClick={() => addToCart(p)}
                        className={`px-4 py-2 rounded-xl text-xs font-black ${p.requires_vet_approval ? 'bg-rose-500/20 border border-rose-500/40 text-rose-300' : 'bg-emerald-500 text-slate-950 hover:brightness-110'}`}
                      >
                        {p.requires_vet_approval ? 'Request Vet Call' : '+ Add to Order'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Cart & Checkout */}
            <div className="lg:col-span-4 space-y-4">
              <form onSubmit={e => submitOrder(e, 'otc_order')} className="bg-slate-900/90 border border-emerald-500/30 rounded-3xl p-5 space-y-4 shadow-xl">
                <h3 className="text-base font-black text-white flex items-center gap-2">
                  <ShoppingBag className="text-emerald-400" size={18} />
                  <T>Your Pashu Care Order</T>
                </h3>

                {cart.length === 0 ? (
                  <p className="text-xs text-gray-400 py-4 text-center">No supplements added yet. Click "+ Add to Order" on any safe OTC product.</p>
                ) : (
                  <div className="space-y-2">
                    {cart.map(item => (
                      <div key={item.productId} className="p-2.5 rounded-xl bg-slate-950 border border-white/10 flex items-center justify-between gap-2 text-xs">
                        <div className="min-w-0">
                          <div className="font-bold text-white truncate">{item.name}</div>
                          <div className="text-emerald-400 font-bold">₹{item.price * item.quantity}</div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button type="button" onClick={() => updateCartQty(item.productId, -1)} className="w-6 h-6 rounded bg-white/10 flex items-center justify-center"><Minus size={12} /></button>
                          <span className="font-bold w-4 text-center">{item.quantity}</span>
                          <button type="button" onClick={() => updateCartQty(item.productId, 1)} className="w-6 h-6 rounded bg-white/10 flex items-center justify-center"><Plus size={12} /></button>
                        </div>
                      </div>
                    ))}
                    <div className="flex justify-between items-center pt-2 border-t border-white/10 text-sm font-black">
                      <span>Total Payable:</span>
                      <span className="text-emerald-400">₹{cartTotal}</span>
                    </div>
                  </div>
                )}

                <div className="space-y-2 text-xs">
                  <input value={farmerName} onChange={e => setFarmerName(e.target.value)} placeholder="Farmer Full Name *" className="w-full bg-slate-950 border border-white/15 rounded-xl px-3 py-2 text-white" />
                  <input value={farmerPhone} onChange={e => setFarmerPhone(e.target.value)} placeholder="Mobile Number *" className="w-full bg-slate-950 border border-white/15 rounded-xl px-3 py-2 text-white" />
                  <div className="grid grid-cols-2 gap-2">
                    <input value={village} onChange={e => setVillage(e.target.value)} placeholder="Village / Mandal" className="bg-slate-950 border border-white/15 rounded-xl px-3 py-2 text-white" />
                    <input value={district} onChange={e => setDistrict(e.target.value)} placeholder="District" className="bg-slate-950 border border-white/15 rounded-xl px-3 py-2 text-white" />
                  </div>
                  <select value={paymentMethod} onChange={e => setPaymentMethod(e.target.value)} className="w-full bg-slate-950 border border-white/15 rounded-xl px-3 py-2 text-white">
                    <option value="Cash on Delivery">Cash on Delivery (COD)</option>
                    <option value="UPI on Delivery">UPI on Delivery</option>
                  </select>
                </div>

                <button
                  type="submit"
                  disabled={orderSubmitting || cart.length === 0}
                  className="w-full py-3 rounded-2xl bg-emerald-500 text-slate-950 font-black text-xs uppercase tracking-wider disabled:opacity-40"
                >
                  {orderSubmitting ? 'Placing Order...' : `Confirm Order (₹${cartTotal})`}
                </button>
              </form>

              {/* Recent Orders / Vet Requests */}
              {orders.length > 0 && (
                <div className="bg-slate-900/70 border border-white/10 rounded-3xl p-4 space-y-2.5">
                  <div className="text-xs font-black uppercase tracking-wider text-gray-300">Recent Orders & Vet Requests</div>
                  <div className="space-y-2 max-h-60 overflow-y-auto">
                    {orders.slice(0, 5).map(o => (
                      <div key={o.orderCode} className="p-2.5 rounded-xl bg-slate-950/70 border border-white/10 text-[11px] space-y-0.5">
                        <div className="flex justify-between font-bold text-white">
                          <span>{o.orderCode}</span>
                          <span className="text-emerald-400">{o.status}</span>
                        </div>
                        <div className="text-gray-400">{o.farmerName} • {o.animalType.toUpperCase()} {o.totalAmount > 0 ? `• ₹${o.totalAmount}` : '• Free Vet Callback'}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

      </div>

      {/* ── Vet Consultation Request Modal ────────────────────────────────── */}
      <AnimatePresence>
        {vetModalOpen && (
          <div className="fixed inset-0 z-[200] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.form
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onSubmit={e => submitOrder(e, 'vet_consult_request')}
              className="bg-slate-900 border border-rose-500/40 rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-black text-white flex items-center gap-2">
                  <Stethoscope className="text-rose-400" size={18} /> Request Veterinary Verification
                </h3>
                <button type="button" onClick={() => setVetModalOpen(false)} className="text-gray-400 hover:text-white"><X size={18} /></button>
              </div>
              <p className="text-xs text-gray-300 leading-relaxed">
                Antibiotics & injections must be dosed safely by a veterinarian for your animal's exact weight ({weightKg} kg) and pregnancy status. Submit below for a vet callback or call <strong>1962</strong>.
              </p>
              <div className="space-y-2 text-xs">
                <input value={farmerName} onChange={e => setFarmerName(e.target.value)} placeholder="Your Name *" className="w-full bg-slate-950 border border-white/15 rounded-xl px-3 py-2 text-white" />
                <input value={farmerPhone} onChange={e => setFarmerPhone(e.target.value)} placeholder="Mobile Number *" className="w-full bg-slate-950 border border-white/15 rounded-xl px-3 py-2 text-white" />
                <input value={district} onChange={e => setDistrict(e.target.value)} placeholder="Village / District" className="w-full bg-slate-950 border border-white/15 rounded-xl px-3 py-2 text-white" />
                <textarea rows={3} value={vetNotes} onChange={e => setVetNotes(e.target.value)} placeholder="Describe symptoms & duration..." className="w-full bg-slate-950 border border-white/15 rounded-xl px-3 py-2 text-white" />
              </div>
              <button type="submit" disabled={orderSubmitting} className="w-full py-3 rounded-2xl bg-rose-500 text-white font-black text-xs uppercase tracking-wider">
                {orderSubmitting ? 'Submitting...' : 'Schedule Free Vet Callback'}
              </button>
            </motion.form>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
