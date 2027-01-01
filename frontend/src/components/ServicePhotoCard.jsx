import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import T from './T';

/**
 * Shared Style 3 Photo-Rich Service Card used across both the Homepage gallery and Navbar launcher.
 */
const ServicePhotoCard = ({ service, compact = false, onSelect }) => {
  const Icon = service.icon;
  return (
    <Link
      to={service.path}
      onClick={onSelect}
      className="group relative flex flex-col rounded-2xl bg-[#0F172A] hover:bg-[#142038] border border-white/10 hover:border-emerald-400/60 transition-colors duration-200 shadow-lg"
    >
      {/* Sunlit / Agricultural Top Photo Blending Into Dark Card */}
      <div className={`relative w-full shrink-0 overflow-hidden rounded-t-2xl ${compact ? 'h-28' : 'h-44'}`}>
        <img
          src={service.image}
          alt={service.name}
          loading="lazy"
          className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A] via-[#0F172A]/40 to-transparent" />
        <div className="absolute top-2.5 right-2.5 w-7 h-7 rounded-lg bg-black/55 backdrop-blur-md border border-white/15 flex items-center justify-center text-emerald-300">
          <Icon size={14} />
        </div>
      </div>

      {/* Bottom Dark Slate Body */}
      <div className={`flex flex-col justify-between flex-1 ${compact ? 'p-4 pt-2' : 'p-5 pt-2'} gap-3`}>
        <div className="space-y-1.5">
          <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${service.badgeStyle}`}
          >
            {service.badge}
          </span>
          <h4 className={`font-extrabold text-white group-hover:text-emerald-300 transition-colors leading-snug ${compact ? 'text-sm' : 'text-lg'}`}>
            <T>{service.name}</T>
          </h4>
          <p className={`text-slate-300/90 leading-relaxed ${compact ? 'text-xs' : 'text-xs'}`}>
            <T>{service.desc}</T>
          </p>
        </div>

        <div className="pt-1 shrink-0">
          <span className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-emerald-500/15 group-hover:bg-emerald-500 text-emerald-300 group-hover:text-slate-950 border border-emerald-500/35 group-hover:border-emerald-500 font-bold text-xs transition-colors">
            <span><T>Open Tool</T></span>
            <ArrowRight size={13} className="group-hover:translate-x-0.5 transition-transform" />
          </span>
        </div>
      </div>
    </Link>
  );
};

export default ServicePhotoCard;
