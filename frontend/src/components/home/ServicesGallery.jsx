import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import T from '../T';
import ServicePhotoCard from '../ServicePhotoCard';
import { SERVICES_CATALOG, SERVICE_ROLE_TABS } from '../../data/servicesCatalog';

const CARDS_PER_PAGE = 4;

const ServicesGallery = () => {
  const [activeRole, setActiveRole] = useState('farmers');
  const [pageIndex, setPageIndex] = useState(0);

  const filteredServices = useMemo(() => {
    return SERVICES_CATALOG.filter((s) => s.role === activeRole);
  }, [activeRole]);

  const totalPages = Math.max(1, Math.ceil(filteredServices.length / CARDS_PER_PAGE));
  const safePage = Math.min(pageIndex, totalPages - 1);
  const visibleCards = filteredServices.slice(
    safePage * CARDS_PER_PAGE,
    safePage * CARDS_PER_PAGE + CARDS_PER_PAGE
  );

  const handleRoleChange = (roleId) => {
    setActiveRole(roleId);
    setPageIndex(0);
  };

  return (
    <section className="relative py-20 bg-[#0B1120] border-y border-white/5 overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute -top-24 right-1/4 w-[480px] h-[480px] bg-emerald-500/[0.05] rounded-full blur-[150px]" />
        <div className="absolute -bottom-24 left-1/4 w-[420px] h-[420px] bg-teal-500/[0.04] rounded-full blur-[140px]" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10 space-y-8">
        {/* Top Row: Title + Role Filter Tabs (Style 3 Header) */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400 uppercase tracking-wider mb-1">
              <Sparkles className="w-3.5 h-3.5" />
              <span><T>All Services</T></span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-display font-black text-white tracking-tight">
              <T>Platform Tools & Marketplaces</T>
              <span className="ml-2.5 text-xs font-semibold text-slate-400 font-sans align-middle">
                ({filteredServices.length} Services Available)
              </span>
            </h2>
          </div>

          <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-2xl bg-[#111827] border border-white/10 self-start">
            {SERVICE_ROLE_TABS.map((tab) => {
              const active = activeRole === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => handleRoleChange(tab.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    active
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm'
                      : 'text-slate-400 hover:text-white border border-transparent'
                  }`}
                >
                  <T>{tab.label}</T>
                </button>
              );
            })}
          </div>
        </div>

        {/* 4-Card Carousel Viewport */}
        <div className="relative">
          <motion.div
            key={`${activeRole}-${safePage}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
          >
            {visibleCards.map((service) => (
              <ServicePhotoCard key={service.id} service={service} />
            ))}
          </motion.div>
        </div>

        {/* Carousel Prev / Dots / Next Controls */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-4 pt-1">
            <button
              onClick={() => setPageIndex((p) => (p === 0 ? totalPages - 1 : p - 1))}
              aria-label="Previous services"
              className="w-9 h-9 rounded-full bg-[#111827] hover:bg-slate-800 border border-white/10 text-slate-300 hover:text-white flex items-center justify-center transition cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2">
              {Array.from({ length: totalPages }).map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setPageIndex(idx)}
                  aria-label={`Services page ${idx + 1}`}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    idx === safePage ? 'w-7 bg-emerald-400' : 'w-2 bg-slate-600 hover:bg-slate-500'
                  }`}
                />
              ))}
            </div>

            <button
              onClick={() => setPageIndex((p) => (p === totalPages - 1 ? 0 : p + 1))}
              aria-label="Next services"
              className="w-9 h-9 rounded-full bg-[#111827] hover:bg-slate-800 border border-white/10 text-slate-300 hover:text-white flex items-center justify-center transition cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
};

export default ServicesGallery;
