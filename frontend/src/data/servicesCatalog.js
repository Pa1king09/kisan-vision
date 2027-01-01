import {
  Bug,
  HeartPulse,
  Sprout,
  Store,
  FlaskConical,
  CloudRain,
  Wheat,
  Tractor,
  Layers,
  TrendingUp,
  ShoppingBag,
  ShieldAlert,
  Building2,
  Calendar,
  Leaf,
  Users,
  History,
  Cpu,
  Wrench
} from 'lucide-react';

export const SERVICE_ROLE_TABS = [
  { id: 'farmers', label: 'For Farmers' },
  { id: 'buyers', label: 'For Shopkeepers & Labs' },
  { id: 'govt', label: 'Govt & Finance' }
];

export const SERVICES_CATALOG = [
  {
    id: 'disease-doctor',
    name: 'Crop Disease Scanner',
    path: '/disease-detection',
    role: 'farmers',
    badge: 'AI Vision',
    badgeStyle: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/35',
    image: '/images/disease_scanner_ar.jpg',
    icon: Bug,
    desc: 'Instant leaf diagnosis & treatment guidance from your phone camera.'
  },
  {
    id: 'fresh-mandi',
    name: 'Live Mandi Prices',
    path: '/fresh-mandi',
    role: 'buyers',
    badge: 'APMC Live',
    badgeStyle: 'bg-amber-500/20 text-amber-300 border-amber-500/35',
    image: '/crops/tomato.jpg',
    icon: Store,
    desc: 'Real-time vegetable & fruit ₹/kg rates + direct farmer-to-shop calls.'
  },
  {
    id: 'medicinal-plants',
    name: 'Medicinal Herb Exchange',
    path: '/medicinal-plants',
    role: 'buyers',
    badge: 'Direct Lab Sale',
    badgeStyle: 'bg-purple-500/20 text-purple-300 border-purple-500/35',
    image: '/crops/turmeric.jpg',
    icon: FlaskConical,
    desc: 'Scan village herbs, see medicines made & connect with pharma labs.'
  },
  {
    id: 'pashu-care',
    name: 'Dairy & Cattle Health',
    path: '/pashu-care',
    role: 'farmers',
    badge: 'AI Vision',
    badgeStyle: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/35',
    image: '/crops/jowar.jpg',
    icon: HeartPulse,
    desc: 'Breed identification, milk yield optimizer, vet triage & medicine orders.'
  },
  {
    id: 'crop-recommend',
    name: '51-Crop Advice',
    path: '/recommend',
    role: 'farmers',
    badge: '51 Crops AI',
    badgeStyle: 'bg-teal-500/20 text-teal-300 border-teal-500/35',
    image: '/images/hero_precision_agri.jpg',
    icon: Sprout,
    desc: 'Real-world crop selection tuned to your NPK, soil & local weather.'
  },
  {
    id: 'weather-alerts',
    name: 'Weather & Spray Alerts',
    path: '/weather-alerts',
    role: 'farmers',
    badge: 'Open-Meteo',
    badgeStyle: 'bg-sky-500/20 text-sky-300 border-sky-500/35',
    image: '/images/smart_drone_farming.png',
    icon: CloudRain,
    desc: 'Hyper-local rain, heatwave, frost warnings & safe spraying windows.'
  },
  {
    id: 'pmfby-claim',
    name: 'PMFBY 72h Damage Claim',
    path: '/pmfby-claim',
    role: 'govt',
    badge: '72-Hour Notice',
    badgeStyle: 'bg-rose-500/20 text-rose-300 border-rose-500/35',
    image: '/images/equipment_dji_agras_t40.jpg',
    icon: ShieldAlert,
    desc: 'Calculate crop loss compensation & generate official claim notice letters.'
  },
  {
    id: 'schemes-loans',
    name: 'Govt Schemes & KCC',
    path: '/loan-eligibility',
    role: 'govt',
    badge: 'Govt Support',
    badgeStyle: 'bg-amber-500/20 text-amber-300 border-amber-500/35',
    image: '/images/agri_recommendations_ui.png',
    icon: Building2,
    desc: 'PM-KISAN, Kisan Credit Card & state agriculture subsidy checker.'
  },
  {
    id: 'equipment-hub',
    name: 'Equipment Sharing Hub',
    path: '/equipment',
    role: 'buyers',
    badge: 'Peer Rental',
    badgeStyle: 'bg-orange-500/20 text-orange-300 border-orange-500/35',
    image: '/images/equipment_john_deere_5050d.jpg',
    icon: Tractor,
    desc: 'Rent tractors, harvesters & drone sprayers from nearby village owners.'
  },
  {
    id: 'hardware-hub',
    name: 'Borewell & Farm Hardware',
    path: '/hardware-hub',
    role: 'farmers',
    badge: 'Shops & Brands',
    badgeStyle: 'bg-amber-500/20 text-amber-300 border-amber-500/35',
    image: '/images/equipment_rotavator_studio.jpg',
    icon: Wrench,
    desc: 'Check borewell pumps, pipes, sprinkler prices, best brands & nearby shops.'
  },
  {
    id: 'agro-lease',
    name: 'AgroLease Land Connect',
    path: '/land-lease',
    role: 'buyers',
    badge: 'Land Leasing',
    badgeStyle: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/35',
    image: '/soil_loamy.png',
    icon: Layers,
    desc: 'Lease fertile farmland or find land partners for contract growing.'
  },
  {
    id: 'market-forecast',
    name: 'Mandi Price Forecast',
    path: '/market-forecast',
    role: 'buyers',
    badge: 'Trends AI',
    badgeStyle: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/35',
    image: '/images/agri_analytics_ui.png',
    icon: TrendingUp,
    desc: 'Seasonal mandi trend curves & sell-vs-store profit projections.'
  },
  {
    id: 'agri-marketplace',
    name: 'Agri Input Store',
    path: '/marketplace',
    role: 'buyers',
    badge: 'Inputs & Seeds',
    badgeStyle: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/35',
    image: '/crops/mango.jpg',
    icon: ShoppingBag,
    desc: 'Order certified seeds, bio-fertilizers & organic crop protection.'
  },
  {
    id: 'my-farm',
    name: 'My Farm & Plot Registry',
    path: '/my-farm',
    role: 'farmers',
    badge: 'Plot Vault',
    badgeStyle: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/35',
    image: '/crops/wheat.jpg',
    icon: Wheat,
    desc: 'Manage farm plots, soil records & crop cycles across seasons.'
  },
  {
    id: 'satellite-mapping',
    name: 'Satellite Farm & NDVI Map',
    path: '/satellite-mapping',
    role: 'farmers',
    badge: 'HD Satellite',
    badgeStyle: 'bg-teal-500/20 text-teal-300 border-teal-500/35',
    image: '/images/satellite_ndvi_heatmap.jpg',
    icon: Layers,
    desc: 'Locate your farm via GPS, draw field borders & inspect satellite NDVI.'
  },
  {
    id: 'farm-intelligence',
    name: 'Soil & Yield Intelligence',
    path: '/intelligence',
    role: 'farmers',
    badge: 'XAI Insights',
    badgeStyle: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/35',
    image: '/images/xai_soil_diagnostics.jpg',
    icon: Cpu,
    desc: 'Deep nutrient diagnostics, yield risk breakdown & soil improvement.'
  },
  {
    id: 'farm-calendar',
    name: '16-Week Farm Calendar',
    path: '/farm-calendar',
    role: 'farmers',
    badge: 'Schedule',
    badgeStyle: 'bg-amber-500/20 text-amber-300 border-amber-500/35',
    image: '/crops/maize.jpg',
    icon: Calendar,
    desc: 'Week-by-week irrigation, fertilizer & pest monitoring checklist.'
  },
  {
    id: 'zbnf-organic',
    name: 'ZBNF Organic Recipes',
    path: '/organic-recipes',
    role: 'farmers',
    badge: 'Zero Chemical',
    badgeStyle: 'bg-teal-500/20 text-teal-300 border-teal-500/35',
    image: '/crops/cardamom.jpg',
    icon: Leaf,
    desc: 'Step-by-step Jeevamrut, Neemastra & natural farm input guides.'
  },
  {
    id: 'farmer-forum',
    name: 'Community Forum',
    path: '/forum',
    role: 'govt',
    badge: 'Peer Q&A',
    badgeStyle: 'bg-blue-500/20 text-blue-300 border-blue-500/35',
    image: '/crops/rice.jpg',
    icon: Users,
    desc: 'Ask agronomy questions & share field experience with farmers.'
  },
  {
    id: 'history',
    name: 'Farm Records & History',
    path: '/history',
    role: 'govt',
    badge: 'Saved Logs',
    badgeStyle: 'bg-slate-500/25 text-slate-300 border-slate-500/35',
    image: '/images/satellite_ndvi_heatmap.jpg',
    icon: History,
    desc: 'Review your past crop predictions, soil analyses & claim reports.'
  }
];
