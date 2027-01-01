import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Capacitor } from '@capacitor/core';
import { 
  Leaf, Home as HomeIcon, Sprout, LogOut, User, Wheat, 
  Sun, Moon, Menu, X, Bug, Calendar, Building2, TrendingUp, 
  Users, ShoppingBag, CloudRain, Tractor, ChevronDown,
  Search, Sparkles, Command, Cpu, History, ArrowRight, ShieldAlert,
  Layers, Server, Smartphone, Download, ArrowUpCircle, HeartPulse, Store, FlaskConical, Wrench
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import LanguageSwitcher from './LanguageSwitcher';
import CommandPalette from './CommandPalette';
import ServerModal from './ServerModal';
import T from './T';
import { useLanguage } from '../context/LanguageContext';
import ServicePhotoCard from './ServicePhotoCard';
import { SERVICES_CATALOG, SERVICE_ROLE_TABS } from '../data/servicesCatalog';

const MEGA_MENU_CATEGORIES = [
  {
    title: 'Crop Health & Advisory',
    icon: '🌾',
    badge: 'AI Agronomy',
    items: [
      {
        name: 'Instant Disease Doctor',
        path: '/disease-detection',
        icon: Bug,
        color: 'text-rose-400 bg-rose-500/10 border-rose-500/20',
        desc: 'Leaf photo & voice symptom AI diagnosis'
      },
      {
        name: 'Pashu Care (Livestock AI)',
        path: '/pashu-care',
        icon: HeartPulse,
        badge: 'NEW',
        badgeColor: 'bg-emerald-500 text-slate-950 font-black',
        color: 'text-emerald-400 bg-emerald-500/15 border-emerald-500/40',
        desc: 'Animal health, milk booster, breed AI & care orders'
      },
      {
        name: 'Farm Calendar',
        path: '/farm-calendar',
        icon: Calendar,
        color: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
        desc: '16-Week crop management & irrigation schedule'
      },
      {
        name: 'ZBNF Organic Recipes',
        path: '/organic-recipes',
        icon: Leaf,
        color: 'text-teal-400 bg-teal-500/10 border-teal-500/20',
        desc: 'Jeevamrut, Neemastra & natural bio-pesticides'
      },
      {
        name: 'VanAushadhi (Medicinal Plants)',
        path: '/medicinal-plants',
        icon: FlaskConical,
        badge: 'NEW',
        badgeColor: 'bg-teal-400 text-slate-950 font-black',
        color: 'text-teal-300 bg-teal-500/15 border-teal-500/40',
        desc: 'Scan medicinal herbs, medicine uses & sell to labs'
      }
    ]
  },
  {
    title: 'Farm, Weather & Insights',
    icon: '🌾',
    badge: 'Smart Farm',
    items: [
      {
        name: 'My Farm & Plot Registry',
        path: '/my-farm',
        icon: Wheat,
        color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
        desc: 'Register farm plots, acreage & soil records'
      },
      {
        name: 'Satellite Farm Map',
        path: '/satellite-mapping',
        icon: Layers,
        color: 'text-teal-400 bg-teal-500/10 border-teal-500/20',
        desc: 'HD satellite view, GPS farm pin & field acreage'
      },
      {
        name: 'Live Weather Alerts',
        path: '/weather-alerts',
        icon: CloudRain,
        color: 'text-sky-400 bg-sky-500/10 border-sky-500/20',
        desc: 'Open-Meteo frost, heatwave & storm warnings'
      },
      {
        name: 'Farm Intelligence',
        path: '/intelligence',
        icon: Cpu,
        color: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20',
        desc: 'Yield analytics, risk & soil improvement insights'
      }
    ]
  },
  {
    title: 'Commerce & Machinery',
    icon: '🚜',
    badge: 'Equipment Pool',
    items: [
      {
        name: 'AgroLease Connect',
        path: '/land-lease',
        icon: Layers,
        badge: 'NEW',
        badgeColor: 'bg-emerald-500 text-slate-950 font-black',
        color: 'text-emerald-400 bg-emerald-500/15 border-emerald-500/40 shadow-sm',
        desc: 'Find & lease agricultural land directly from owners'
      },
      {
        name: 'Equipment Sharing Hub',
        path: '/equipment',
        icon: Tractor,
        color: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
        desc: 'Rent tractors, harvesters & drone sprayers'
      },
      {
        name: 'Borewell & Farm Hardware',
        path: '/hardware-hub',
        icon: Wrench,
        badge: 'NEW',
        badgeColor: 'bg-amber-400 text-slate-950 font-black',
        color: 'text-amber-300 bg-amber-500/15 border-amber-500/40',
        desc: 'Pumps, pipes, sprinklers, best brands & nearby shops'
      },
      {
        name: 'FreshMandi Direct & Prices',
        path: '/fresh-mandi',
        icon: Store,
        color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
        desc: 'Govt vegetable/fruit rates & direct shop deals'
      },
      {
        name: 'Agri Marketplace',
        path: '/marketplace',
        icon: ShoppingBag,
        color: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20',
        desc: 'Buy organic fertilizers, seeds & bio-inputs'
      },
      {
        name: 'Market Price Forecast',
        path: '/market-forecast',
        icon: TrendingUp,
        color: 'text-purple-400 bg-purple-500/10 border-purple-500/20',
        desc: 'Mandi price trends & profit projections'
      }
    ]
  },
  {
    title: 'Finance & Community',
    icon: '🏛️',
    badge: 'Govt & Peers',
    items: [
      {
        name: 'PMFBY Crop Damage Claim',
        path: '/pmfby-claim',
        icon: ShieldAlert,
        badge: '72H NOTICE',
        badgeColor: 'bg-rose-500 text-white font-black animate-pulse',
        color: 'text-rose-400 bg-rose-500/15 border-rose-500/40 shadow-sm',
        desc: 'Hailstorm/flood 72h loss notice & claim letter'
      },
      {
        name: 'Schemes & Loans',
        path: '/loan-eligibility',
        icon: Building2,
        color: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20',
        desc: 'PM-KISAN, KCC credit & state subsidy checks'
      },
      {
        name: 'Community Forum',
        path: '/forum',
        icon: Users,
        color: 'text-blue-400 bg-blue-500/10 border-blue-500/20',
        desc: 'Farmer peer Q&A and agronomy discussion'
      },
      {
        name: 'Farm History & Records',
        path: '/history',
        icon: History,
        color: 'text-zinc-400 bg-zinc-500/10 border-zinc-500/20',
        desc: 'Past prediction logs & recommendation records'
      }
    ]
  }
];

const Navbar = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();

  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [megaMenuOpen, setMegaMenuOpen] = useState(false);
  const [serviceRole, setServiceRole] = useState('farmers');
  const [serviceQuery, setServiceQuery] = useState('');
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [serverModalOpen, setServerModalOpen] = useState(false);
  const megaMenuRef = useRef(null);
  const servicesOverlayRef = useRef(null);

  const isHome = location.pathname === '/';

  // Handle scroll effect
  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 40);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close menus on route change
  useEffect(() => {
    setMobileOpen(false);
    setMegaMenuOpen(false);
  }, [location.pathname]);

  // Lock background page scroll completely whenever Services menu or Mobile drawer is open
  useEffect(() => {
    if (megaMenuOpen || mobileOpen) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      document.documentElement.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = prev;
        document.documentElement.style.overflow = '';
      };
    }
  }, [megaMenuOpen, mobileOpen]);

  // Click outside to close mega menu
  useEffect(() => {
    const handleClickOutside = (e) => {
      const clickedNav = megaMenuRef.current && megaMenuRef.current.contains(e.target);
      const clickedOverlay = servicesOverlayRef.current && servicesOverlayRef.current.contains(e.target);
      if (!clickedNav && !clickedOverlay) {
        setMegaMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Global Ctrl+K / Cmd+K listener
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandPaletteOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // 4 Primary Quick Tabs
  const primaryTabs = [
    { path: '/', labelKey: 'navHome', icon: <HomeIcon size={14} /> },
    { path: '/recommend', labelKey: 'navRecommend', icon: <Sprout size={14} /> },
    { path: '/weather-alerts', labelKey: 'navWeather', icon: <CloudRain size={14} /> },
    { path: '/my-farm', labelKey: 'navMyFarm', icon: <Wheat size={14} /> }
  ];

  const navBg = isScrolled ? 'glass-panel-premium' : 'bg-transparent border-transparent';
  const textSecondary = 'text-brand-text-secondary';
  const hoverText = 'hover:text-brand-primary';
  const activeBg = 'bg-brand-primary/10 text-brand-primary font-bold';
  const btnBg = 'bg-brand-primary/5 border-brand-border hover:bg-brand-primary/10';
  const btnText = 'text-brand-text-secondary hover:text-brand-primary';

  return (
    <>
      <nav className={`fixed top-0 left-0 w-full z-[100] transition-all duration-500 ${isScrolled ? 'py-2.5' : 'py-3.5'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className={`relative flex items-center justify-between transition-all duration-500 px-4 sm:px-5 py-2.5 rounded-2xl border ${navBg} shadow-sm backdrop-blur-xl`}>
            
            {/* Logo */}
            <Link to="/" className="flex items-center gap-3 group shrink-0 mr-3">
              <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl overflow-hidden p-1 bg-white shadow-md border-2 border-emerald-500/40 shadow-glow-sm transition-all duration-300 group-hover:scale-105 group-hover:shadow-glow flex items-center justify-center shrink-0">
                <img 
                  src="/kisanvision_emblem_clean.png" 
                  alt="KisanVision Logo" 
                  className="w-full h-full object-contain" 
                />
              </div>
              <div className="flex flex-col">
                <span className={`text-lg sm:text-xl font-black tracking-tight hidden sm:block font-display leading-tight ${isHome ? 'text-white' : 'text-brand-text-primary'}`}>
                  Kisan<span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-amber-300 to-emerald-400">Vision</span>
                </span>
                <span className="text-[10px] font-bold tracking-[0.22em] text-emerald-500 dark:text-emerald-400 uppercase hidden sm:block leading-none mt-0.5">
                  AI Agriculture Platform
                </span>
              </div>
            </Link>

            {/* Desktop Primary Navigation */}
            {user && (
              <div className="hidden lg:flex items-center gap-1.5" ref={megaMenuRef}>
                
                {/* 4 Core Daily Tabs */}
                {primaryTabs.map((tab) => {
                  const isActive = location.pathname === tab.path;
                  return (
                    <Link
                      key={tab.path}
                      to={tab.path}
                      className={`relative text-xs font-bold flex items-center gap-1.5 px-3 py-2 rounded-xl transition-all duration-200 ${
                        isActive ? activeBg : `${textSecondary} ${hoverText} hover:bg-white/5`
                      }`}
                    >
                      <span>{tab.icon}</span>
                      <span>{t(tab.labelKey)}</span>
                    </Link>
                  );
                })}

                {/* ⚡ Services Mega-Menu Trigger */}
                <div>
                  <button
                    onClick={() => setMegaMenuOpen(!megaMenuOpen)}
                    className={`relative text-xs font-black uppercase tracking-wider flex items-center gap-1.5 px-3.5 py-2 rounded-xl border transition-all duration-200 ${
                      megaMenuOpen
                        ? 'bg-emerald-500 text-slate-950 border-emerald-500 shadow-md font-black'
                        : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20'
                    }`}
                  >
                    <Sparkles size={13} className={megaMenuOpen ? 'text-slate-950' : 'text-emerald-400 animate-pulse'} />
                    <span>{t('navServices') || 'Services'}</span>
                    <ChevronDown size={13} className={`transition-transform duration-200 ${megaMenuOpen ? 'rotate-180' : ''}`} />
                  </button>
                </div>

              </div>
            )}

            {/* Right Action Icons: Search (Ctrl+K), Language, Theme, User */}
            <div className="flex items-center gap-2">
              
              {/* Quick Search Ctrl+K Pill */}
              <button
                onClick={() => setCommandPaletteOpen(true)}
                className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-brand-surface-elevated hover:bg-brand-surface border border-brand-border hover:border-emerald-500/40 rounded-xl text-brand-text-secondary hover:text-brand-text-primary text-xs transition-all shadow-sm group"
                title="Search tools (Ctrl+K)"
              >
                <Search size={13} className="text-brand-text-tertiary group-hover:text-emerald-400 transition-colors" />
                <span className="text-[11px] font-medium hidden xl:inline">Search</span>
                <span className="px-1.5 py-0.2 bg-brand-bg rounded text-[9px] font-mono text-brand-text-tertiary border border-brand-border">
                  ⌘K
                </span>
              </button>

              <div className="hidden sm:block">
                <LanguageSwitcher compact />
              </div>

              {/* In-App Update on Mobile APK / Download APK on Web */}
              {Capacitor.isNativePlatform() ? (
                <button
                  type="button"
                  onClick={() => window.dispatchEvent(new CustomEvent('kisan_check_app_update', { detail: { forceShow: true } }))}
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 font-bold text-xs transition-all hover:scale-105 cursor-pointer"
                  title="Check for In-App Update"
                >
                  <ArrowUpCircle size={13} className="animate-pulse" />
                  <span>Update</span>
                </button>
              ) : (
                <Link
                  to="/download"
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 font-bold text-xs transition-all hover:scale-105"
                  title="Download Kisan Vision Mobile APK"
                >
                  <Smartphone size={13} className="animate-pulse" />
                  <span>App</span>
                  <span className="text-[9px] px-1 py-0.2 rounded bg-emerald-500/20 font-mono">APK</span>
                </Link>
              )}

              {/* Server Connection Config */}
              <button
                onClick={() => setServerModalOpen(true)}
                className={`no-scale w-8 h-8 flex items-center justify-center rounded-xl border transition-all duration-300 ${btnBg} ${btnText}`}
                title="Configure Backend Server Connection"
              >
                <Server size={14} className="text-emerald-400" />
              </button>

              {/* Theme Toggle */}
              <button
                onClick={toggleTheme}
                className={`no-scale w-8 h-8 flex items-center justify-center rounded-xl border transition-all duration-300 ${btnBg} ${btnText}`}
              >
                <AnimatePresence mode="wait">
                  <motion.div
                    key={theme}
                    initial={{ rotate: -90, opacity: 0, scale: 0.5 }}
                    animate={{ rotate: 0, opacity: 1, scale: 1 }}
                    exit={{ rotate: 90, opacity: 0, scale: 0.5 }}
                    transition={{ duration: 0.2 }}
                  >
                    {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
                  </motion.div>
                </AnimatePresence>
              </button>

              {/* User Profile */}
              {user && (
                <div className="hidden lg:flex items-center gap-1.5 pl-2 ml-1 border-l border-white/10">
                  <div className={`flex items-center gap-1.5 ${textSecondary}`}>
                    <div className="w-7 h-7 bg-emerald-500/10 rounded-lg flex items-center justify-center text-emerald-400 border border-emerald-500/20">
                      <User size={13} />
                    </div>
                    <span className="text-xs font-bold text-brand-text-primary">{user?.username || user?.name || 'Farmer'}</span>
                  </div>
                  <button
                    onClick={handleLogout}
                    title="Logout"
                    className="no-scale p-1.5 hover:bg-red-500/10 text-white/30 hover:text-red-400 rounded-lg transition-all"
                  >
                    <LogOut size={14} />
                  </button>
                </div>
              )}

              {/* Mobile Hamburger Toggle */}
              <button
                onClick={() => setMobileOpen(!mobileOpen)}
                className={`no-scale lg:hidden w-8 h-8 flex items-center justify-center rounded-xl border transition-all ${btnBg} ${btnText}`}
              >
                {mobileOpen ? <X size={15} /> : <Menu size={15} />}
              </button>
            </div>

          </div>
        </div>
      </nav>

      {/* ═══ CENTERED STYLE 3 PHOTO-RICH SERVICES LAUNCHER ═══ */}
      <AnimatePresence>
        {megaMenuOpen && (
          <div className="fixed inset-0 z-[150] flex items-start justify-center pt-20 pb-6 px-4 sm:px-6 overscroll-none">
            <div
              className="fixed inset-0 bg-[#040812]/85 backdrop-blur-md"
              onClick={() => setMegaMenuOpen(false)}
            />
            <motion.div
              ref={servicesOverlayRef}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              transition={{ duration: 0.16 }}
              className="relative z-10 w-full max-w-5xl max-h-[calc(100vh-6.5rem)] flex flex-col bg-[#080E1C] border border-white/15 rounded-3xl p-5 sm:p-6 shadow-2xl"
            >
              {/* Top Filter & Search Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-4 border-b border-white/10 shrink-0">
                <div className="flex flex-wrap items-center gap-1.5 bg-[#0F172A] p-1 rounded-2xl border border-white/10">
                  {SERVICE_ROLE_TABS.map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => {
                        setServiceRole(tab.id);
                        setServiceQuery('');
                      }}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        serviceRole === tab.id
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                          : 'text-slate-400 hover:text-white border border-transparent'
                      }`}
                    >
                      <T>{tab.label}</T>
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2.5 flex-1 sm:flex-initial justify-end">
                  <div className="relative w-52 sm:w-56">
                    <Search size={13} className="text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={serviceQuery}
                      onChange={(e) => setServiceQuery(e.target.value)}
                      placeholder="Filter services..."
                      className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-[#0F172A] border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500/50"
                    />
                  </div>
                  <Link
                    to="/pmfby-claim"
                    onClick={() => setMegaMenuOpen(false)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/40 text-rose-300 text-[11px] font-bold transition shrink-0"
                  >
                    <ShieldAlert size={13} />
                    <span>72H Crop Loss</span>
                  </Link>
                  <button
                    onClick={() => setMegaMenuOpen(false)}
                    aria-label="Close services"
                    className="p-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white border border-white/10 cursor-pointer"
                  >
                    <X size={15} />
                  </button>
                </div>
              </div>

              {/* Dedicated Scroll Wrapper + Unconstrained Grid so Cards NEVER Clip Buttons */}
              <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain pr-1.5 py-1">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
                  {SERVICES_CATALOG.filter((s) => {
                    if (serviceQuery.trim()) {
                      const q = serviceQuery.toLowerCase();
                      return `${s.name} ${s.desc} ${s.badge}`.toLowerCase().includes(q);
                    }
                    return s.role === serviceRole;
                  }).map((service) => (
                    <ServicePhotoCard
                      key={service.id}
                      service={service}
                      compact
                      onSelect={() => setMegaMenuOpen(false)}
                    />
                  ))}
                </div>
              </div>

              {/* Bottom Quick Strip */}
              <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-xs text-white/50 shrink-0">
                <span className="text-[11px]">
                  Press <kbd className="px-1.5 py-0.5 bg-white/10 border border-white/10 rounded text-white/80 font-mono">Ctrl+K</kbd> anytime for instant search
                </span>
                <button
                  onClick={() => {
                    setMegaMenuOpen(false);
                    setCommandPaletteOpen(true);
                  }}
                  className="text-[11px] font-bold text-emerald-400 hover:text-emerald-300 flex items-center gap-1 uppercase tracking-wider cursor-pointer"
                >
                  Open Fast Finder <ArrowRight size={12} />
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ═══ MOBILE OVERLAY DRAWER ═══ */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[99] bg-slate-50 dark:bg-slate-950 flex flex-col pt-24 px-6 pb-8 lg:hidden overflow-y-auto transition-colors duration-300"
          >
            {/* Mobile Search Button */}
            <button
              onClick={() => {
                setMobileOpen(false);
                setCommandPaletteOpen(true);
              }}
              className="w-full flex items-center justify-between p-3.5 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl text-xs text-slate-700 dark:text-white/70 shadow-sm mb-6"
            >
              <span className="flex items-center gap-2">
                <Search size={15} className="text-emerald-600 dark:text-emerald-400" /> <T>Search all tools & features...</T>
              </span>
              <kbd className="px-1.5 py-0.5 bg-slate-100 dark:bg-white/10 border border-slate-200 dark:border-transparent rounded text-[10px] text-slate-700 dark:text-white/70">Ctrl+K</kbd>
            </button>

            {/* Categorized Mobile Navigation */}
            <div className="flex-1 space-y-6">
              {/* Core Links */}
              <div>
                <p className="text-[10px] font-black uppercase text-emerald-700 dark:text-emerald-400 tracking-widest mb-2">
                  <T>Quick Access</T>
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {primaryTabs.map((tab) => (
                    <Link
                      key={tab.path}
                      to={tab.path}
                      onClick={() => setMobileOpen(false)}
                      className="p-3 bg-white dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10 rounded-xl text-xs font-bold text-slate-900 dark:text-white flex items-center gap-2 border border-slate-200 dark:border-white/5 shadow-sm transition-colors"
                    >
                      {tab.icon} <span>{t(tab.labelKey)}</span>
                    </Link>
                  ))}
                </div>
              </div>

              {/* Emergency PMFBY 72h Quick Banner */}
              <Link
                to="/pmfby-claim"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-between p-3.5 rounded-2xl bg-gradient-to-r from-rose-50 via-rose-100/70 to-amber-50 dark:from-rose-950/80 dark:via-rose-900/50 dark:to-slate-900 border border-rose-300 dark:border-rose-500/50 shadow-md text-xs transition-all active:scale-[0.98]"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-rose-500/20 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0 border border-rose-400/40">
                    <ShieldAlert size={16} className="animate-pulse" />
                  </div>
                  <div>
                    <span className="font-black text-rose-800 dark:text-rose-300 text-xs block">
                      <T>PMFBY 72-Hour Crop Damage Claim</T>
                    </span>
                    <span className="text-[10px] text-rose-900/70 dark:text-white/60">
                      <T>File intimation dossier & calculate claim payout</T>
                    </span>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-rose-600 text-white font-black text-[9px] uppercase tracking-wider animate-pulse shrink-0">
                  72H
                </span>
              </Link>

              {/* Mega Categories on Mobile */}
              {MEGA_MENU_CATEGORIES.map((cat, idx) => (
                <div key={idx} className="space-y-2">
                  <p className="text-[10px] font-black uppercase text-slate-500 dark:text-white/40 tracking-widest flex items-center gap-1.5">
                    <span>{cat.icon}</span> <T>{cat.title}</T>
                  </p>
                  <div className="space-y-1">
                    {cat.items.map((item, itemIdx) => {
                      const ItemIcon = item.icon;
                      return (
                        <Link
                          key={itemIdx}
                          to={item.path}
                          onClick={() => setMobileOpen(false)}
                          className="flex items-center gap-3 p-2.5 rounded-xl bg-white dark:bg-white/[0.02] hover:bg-slate-100 dark:hover:bg-white/5 border border-slate-200 dark:border-white/5 text-xs font-medium text-slate-800 dark:text-white/80 shadow-sm transition-colors"
                        >
                          <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 border ${item.color}`}>
                            <ItemIcon size={13} />
                          </div>
                          <span className="font-bold text-slate-900 dark:text-white"><T>{item.name}</T></span>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            {/* Mobile Footer */}
            <div className="pt-4 border-t border-slate-200 dark:border-white/10 space-y-4">

              <div className="flex items-center justify-between">
                <LanguageSwitcher />
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      window.dispatchEvent(new CustomEvent('kisan_check_app_update', { detail: { forceShow: true } }));
                    }}
                    className="w-9 h-9 flex items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-500 border border-emerald-500/30 shadow-sm"
                    title="Check In-App Update"
                  >
                    <ArrowUpCircle size={15} />
                  </button>
                  <button
                    onClick={() => {
                      setMobileOpen(false);
                      setServerModalOpen(true);
                    }}
                    className="w-9 h-9 flex items-center justify-center rounded-xl bg-white dark:bg-white/5 text-emerald-600 dark:text-emerald-400 border border-slate-200 dark:border-white/10 shadow-sm"
                    title="Configure Backend Server"
                  >
                    <Server size={15} />
                  </button>
                  <button
                    onClick={toggleTheme}
                    className="w-9 h-9 flex items-center justify-center rounded-xl bg-white dark:bg-white/5 text-slate-700 dark:text-white/70 border border-slate-200 dark:border-white/10 shadow-sm"
                  >
                    {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
                  </button>
                </div>
              </div>

              {user && (
                <div className="flex items-center justify-between bg-white dark:bg-white/5 rounded-xl p-3 border border-slate-200 dark:border-white/10 shadow-sm">
                  <div className="flex items-center gap-2 text-xs text-slate-900 dark:text-white">
                    <User size={14} className="text-emerald-600 dark:text-emerald-400" />
                    <span className="font-bold">{user?.username || user?.name || 'Farmer'}</span>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="text-xs font-bold text-red-500 dark:text-red-400 px-3 py-1 bg-red-500/10 rounded-lg hover:bg-red-500/20 transition-colors"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ═══ GLOBAL COMMAND PALETTE (CTRL + K) ═══ */}
      <CommandPalette
        isOpen={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
      />

      {/* ═══ SERVER CONNECTION CONFIG MODAL ═══ */}
      <ServerModal
        isOpen={serverModalOpen}
        onClose={() => setServerModalOpen(false)}
      />
    </>
  );
};

export default Navbar;
