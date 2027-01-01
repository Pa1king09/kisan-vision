import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLanguage } from '../context/LanguageContext';

const LOCAL_GREETINGS = {
  en: { greet: 'Welcome, Annadata', sub: 'Smart Farming • Crop Care • Fair Mandi Prices' },
  hi: { greet: 'नमस्ते, अन्नदाता', sub: 'स्मार्ट खेती • फसल सुरक्षा • सही मंडी भाव' },
  te: { greet: 'నమస్తే, అన్నదాత', sub: 'స్మార్ట్ వ్యవసాయం • పంట సంరక్షణ • ప్రత్యక్ష మండి ధరలు' },
  ta: { greet: 'வணக்கம், உழவர் பெருமக்களே', sub: 'நவீன வேளாண்மை • பயிர் பாதுகாப்பு • நேரடி மண்டி விலை' },
  kn: { greet: 'ನಮಸ್ಕಾರ, ಅನ್ನದಾತ', sub: 'ಸ್ಮಾರ್ಟ್ ಕೃಷಿ • ಬೆಳೆ ರಕ್ಷಣೆ • ನೇರ ಮಂಡಿ ದರ' },
  ml: { greet: 'നമസ്കാരം, കർഷക സുഹൃത്തേ', sub: 'സ്മാർട്ട് കൃഷി • വിള സംരക്ഷണം • തത്സമയ വിപണി വില' },
  mr: { greet: 'नमस्कार, बळीराजा', sub: 'स्मार्ट शेती • पीक संरक्षण • थेट बाजारभाव' },
  bn: { greet: 'নমস্কার, অন্নদাতা', sub: 'স্মার্ট কৃষি • ফসল সুরক্ষা • সরাসরি মান্ডি দর' },
  gu: { greet: 'નમસ્તે, ધરતીપુત્ર', sub: 'સ્માર્ટ ખેતી • પાક સુરક્ષા • સીધા મંડી ભાવ' },
  pa: { greet: 'ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ, ਅੰਨਦਾਤਾ', sub: 'ਸਮਾਰਟ ਖੇਤੀ • ਫ਼ਸਲ ਸੰਭਾਲ • ਤਾਜ਼ਾ ਮੰਡੀ ਭਾਅ' },
  or: { greet: 'ନମସ୍କାର, ଚାଷୀ ଭାଇ', sub: 'ସ୍ମାର୍ଟ ଚାଷ • ଫସଲ ସୁରକ୍ଷା • ସିଧାସଳଖ ମଣ୍ଡି ଦର' },
  as: { greet: 'নমস্কাৰ, কৃষক বন্ধু', sub: 'স্মাৰ্ট কৃষি • শস্য সুৰক্ষা • সতেজ বজাৰ দৰ' },
  ur: { greet: 'آداب، کسان بھائی', sub: 'اسمارٹ کھیتی • فصل تحفظ • براہ راست منڈی نرخ' }
};

const PARTICLES = [
  { left: '14%', top: '68%', delay: 0.15, size: 5, dur: 2.2 },
  { left: '24%', top: '34%', delay: 0.35, size: 4, dur: 2.5 },
  { left: '36%', top: '76%', delay: 0.25, size: 6, dur: 2.1 },
  { left: '64%', top: '74%', delay: 0.2, size: 5, dur: 2.3 },
  { left: '76%', top: '32%', delay: 0.4, size: 4, dur: 2.4 },
  { left: '85%', top: '64%', delay: 0.1, size: 5, dur: 2.2 },
  { left: '50%', top: '20%', delay: 0.3, size: 4, dur: 2.0 },
  { left: '43%', top: '82%', delay: 0.45, size: 3, dur: 2.3 }
];

const WelcomeSplash = () => {
  const { language } = useLanguage();
  const [visible, setVisible] = useState(() => {
    try {
      const force = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('welcome') === '1';
      if (force) return true;
      return sessionStorage.getItem('kv_welcome_seen') !== 'true';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (!visible) return undefined;
    try {
      sessionStorage.setItem('kv_welcome_seen', 'true');
    } catch {}

    const timer = setTimeout(() => {
      setVisible(false);
    }, 2650);

    return () => clearTimeout(timer);
  }, [visible]);

  const dismiss = () => {
    try {
      sessionStorage.setItem('kv_welcome_seen', 'true');
    } catch {}
    setVisible(false);
  };

  const copy = LOCAL_GREETINGS[language] || LOCAL_GREETINGS.en;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="kv-welcome-splash"
          data-no-translate="true"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.04, filter: 'blur(6px)' }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[99999] flex flex-col items-center justify-center overflow-hidden bg-[#050c12] text-white select-none"
        >
          {/* Golden Sunrise & Emerald Horizon Ambient Glow */}
          <motion.div
            initial={{ opacity: 0, scale: 0.65 }}
            animate={{ opacity: [0, 0.9, 0.7], scale: [0.65, 1.12, 1.05] }}
            transition={{ duration: 2.2, ease: 'easeOut' }}
            className="pointer-events-none absolute -bottom-32 left-1/2 -translate-x-1/2 w-[780px] h-[440px] rounded-full blur-[120px]"
            style={{
              background:
                'radial-gradient(circle at 50% 60%, rgba(251, 191, 36, 0.32) 0%, rgba(16, 185, 129, 0.34) 42%, rgba(6, 78, 59, 0.08) 76%, transparent 100%)'
            }}
          />

          {/* Subtle Precision Contour Grid */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.07 }}
            transition={{ duration: 1.0 }}
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage:
                'linear-gradient(rgba(52,211,153,0.45) 1px, transparent 1px), linear-gradient(90deg, rgba(52,211,153,0.45) 1px, transparent 1px)',
              backgroundSize: '64px 64px'
            }}
          />

          {/* Floating Golden Pollen Light Particles */}
          {PARTICLES.map((p, idx) => (
            <motion.span
              key={idx}
              initial={{ opacity: 0, y: 24, scale: 0.5 }}
              animate={{ opacity: [0, 0.85, 0], y: -56, scale: [0.5, 1.1, 0.7] }}
              transition={{ duration: p.dur, delay: p.delay, ease: 'easeOut' }}
              className="pointer-events-none absolute rounded-full bg-amber-300 shadow-[0_0_12px_rgba(251,191,36,0.9)]"
              style={{ left: p.left, top: p.top, width: p.size, height: p.size }}
            />
          ))}

          {/* Top-Right Skip Pill */}
          <motion.button
            type="button"
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.85 }}
            transition={{ delay: 0.35 }}
            whileHover={{ opacity: 1, scale: 1.04 }}
            onClick={dismiss}
            className="absolute top-6 right-6 z-20 px-4 py-1.5 rounded-full bg-white/10 hover:bg-white/15 border border-white/15 text-[11px] font-bold tracking-wider uppercase text-slate-200 backdrop-blur-md transition-colors cursor-pointer"
          >
            Skip →
          </motion.button>

          {/* Center Choreographed Emblem + Animated Sprout Halo */}
          <div className="relative z-10 flex flex-col items-center px-6 text-center max-w-lg">
            <div className="relative flex items-center justify-center mb-7">
              {/* Expanding Emerald Aurora Ripple Rings */}
              <motion.div
                initial={{ scale: 0.4, opacity: 0.75 }}
                animate={{ scale: 1.9, opacity: 0 }}
                transition={{ duration: 1.7, delay: 0.2, ease: 'easeOut' }}
                className="absolute w-32 h-32 rounded-full border-2 border-emerald-400/60"
              />
              <motion.div
                initial={{ scale: 0.5, opacity: 0.65 }}
                animate={{ scale: 1.6, opacity: 0 }}
                transition={{ duration: 1.5, delay: 0.5, ease: 'easeOut' }}
                className="absolute w-32 h-32 rounded-full border border-amber-300/60"
              />

              {/* Rotating Orbital Ring */}
              <motion.div
                initial={{ opacity: 0, rotate: -60, scale: 0.75 }}
                animate={{ opacity: 1, rotate: 20, scale: 1 }}
                transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
                className="absolute w-36 h-36 rounded-full border border-dashed border-emerald-400/40"
              />

              {/* Frosted Glass Medallion + Emblem Bloom */}
              <motion.div
                initial={{ scale: 0.55, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                transition={{ duration: 0.75, delay: 0.15, type: 'spring', stiffness: 150, damping: 16 }}
                className="relative w-28 h-28 rounded-3xl p-2 bg-gradient-to-br from-white/15 via-emerald-500/10 to-amber-400/15 border border-emerald-400/40 shadow-[0_0_50px_rgba(16,185,129,0.45)] backdrop-blur-xl flex items-center justify-center overflow-hidden"
              >
                <img
                  src="/kisanvision_emblem_clean.png"
                  alt="KisanVision"
                  className="w-full h-full object-contain rounded-2xl"
                />

                {/* Diagonal Gold Light Shimmer Sweep */}
                <motion.div
                  initial={{ x: '-140%' }}
                  animate={{ x: '160%' }}
                  transition={{ duration: 1.0, delay: 0.75, ease: 'easeInOut' }}
                  className="pointer-events-none absolute inset-y-0 w-12 -skew-x-12 bg-gradient-to-r from-transparent via-amber-200/45 to-transparent"
                />
              </motion.div>

              {/* Animated SVG Sprouting Leaf Accent Below Medallion */}
              <motion.svg
                width="64"
                height="22"
                viewBox="0 0 64 22"
                className="absolute -bottom-3.5"
                initial={{ opacity: 0, scale: 0.4 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, delay: 0.35, ease: 'easeOut' }}
              >
                <motion.path
                  d="M32 20 C32 12, 22 6, 12 8 C19 14, 26 16, 32 16 Z"
                  fill="#34d399"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 0.7, delay: 0.35 }}
                />
                <motion.path
                  d="M32 20 C32 12, 42 6, 52 8 C45 14, 38 16, 32 16 Z"
                  fill="#fbbf24"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 0.7, delay: 0.45 }}
                />
              </motion.svg>
            </div>

            {/* Brand Title Reveal */}
            <motion.h1
              initial={{ opacity: 0, y: 18, letterSpacing: '0.18em' }}
              animate={{ opacity: 1, y: 0, letterSpacing: '-0.02em' }}
              transition={{ duration: 0.75, delay: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="text-4xl sm:text-5xl font-black tracking-tight text-white mb-2"
            >
              Kisan
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-emerald-300 to-teal-300">
                Vision
              </span>
            </motion.h1>

            {/* Warm Regional Greeting */}
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.75 }}
              className="text-base sm:text-lg font-extrabold text-amber-300 tracking-wide mb-1.5"
            >
              {copy.greet}
            </motion.p>

            {/* Subtitle */}
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.95 }}
              className="text-xs sm:text-sm font-medium text-slate-300/90 max-w-md"
            >
              {copy.sub}
            </motion.p>

            {/* Smooth Progress Bar */}
            <div className="mt-7 w-52 h-1 rounded-full bg-white/10 overflow-hidden">
              <motion.div
                initial={{ width: '0%' }}
                animate={{ width: '100%' }}
                transition={{ duration: 2.25, delay: 0.15, ease: [0.4, 0, 0.2, 1] }}
                className="h-full rounded-full bg-gradient-to-r from-amber-400 via-emerald-400 to-teal-300 shadow-[0_0_12px_rgba(52,211,153,0.8)]"
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default WelcomeSplash;
