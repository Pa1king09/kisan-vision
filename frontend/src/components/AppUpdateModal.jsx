import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, ArrowUpCircle, CheckCircle2, X, Loader2 } from 'lucide-react';
import axios from 'axios';
import { Capacitor } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';
import { CapacitorUpdater } from '@capgo/capacitor-updater';
import { getActiveApiUrl, CANDIDATE_APIS } from '../utils/mobileInit';
import { CURRENT_APP_VERSION, CURRENT_VERSION_CODE, compareVersions } from '../config/appVersion';
import toast from 'react-hot-toast';

const GITHUB_MANIFEST_FALLBACK =
  'https://raw.githubusercontent.com/Pa1king09/kisan-vision/main/backend/config/app-version.json';
const GITHUB_BUNDLE_FALLBACK =
  'https://github.com/Pa1king09/kisan-vision/releases/latest/download/dist-bundle.zip';
const GITHUB_APK_FALLBACK =
  'https://github.com/Pa1king09/kisan-vision/releases/latest/download/KisanVision-Release.apk';

export default function AppUpdateModal() {
  const [updateData, setUpdateData] = useState(null);
  const [isOpen, setIsOpen] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusLabel, setStatusLabel] = useState('Downloading update inside app...');

  useEffect(() => {
    checkForUpdate(false);

    const handleManualCheck = (e) => {
      const force = e?.detail?.forceShow;
      checkForUpdate(Boolean(force));
    };

    window.addEventListener('kisan_check_app_update', handleManualCheck);

    let stateListener;
    if (Capacitor.isNativePlatform()) {
      CapApp.addListener('appStateChange', ({ isActive }) => {
        if (isActive) checkForUpdate(false);
      }).then((handle) => { stateListener = handle; }).catch(() => {});
    }

    return () => {
      window.removeEventListener('kisan_check_app_update', handleManualCheck);
      if (stateListener?.remove) stateListener.remove();
    };
  }, []);

  const getRunningVersion = async () => {
    let activeVer = CURRENT_APP_VERSION;
    if (Capacitor.isNativePlatform()) {
      try {
        const cur = await CapacitorUpdater.current();
        const otaVer = cur?.bundle?.version;
        if (otaVer && otaVer !== 'builtin' && compareVersions(otaVer, activeVer) > 0) {
          activeVer = otaVer;
        }
      } catch {}
    }
    return activeVer;
  };

  const checkForUpdate = async (forceShow = false) => {
    const isMobileApp = Capacitor.isNativePlatform();
    // Auto update popup shows directly inside the mobile app only (unless user manually taps Update)
    if (!isMobileApp && !forceShow) return;

    const endpoints = Array.from(new Set([getActiveApiUrl(), ...CANDIDATE_APIS]));
    let resolvedPayload = null;

    // Check GitHub public 24/7 manifest + active server endpoints in parallel and pick the newest version
    const checks = [
      axios.get(`${GITHUB_MANIFEST_FALLBACK}?t=${Date.now()}`, { timeout: 5000 }).then((res) => {
        if (res.data?.latestVersion) {
          return { ...res.data, _fromGithub: true };
        }
        throw new Error('Invalid GitHub manifest');
      }),
      ...endpoints.map((base) =>
        axios.get(`${base.replace(/\/+$/, '')}/app-version`, { timeout: 3500 }).then((res) => {
          if (res.data?.latestVersion) {
            return { ...res.data, _sourceBase: base.replace(/\/api\/?$/, '') };
          }
          throw new Error('Invalid server manifest');
        })
      )
    ];

    try {
      const results = await Promise.allSettled(checks);
      const candidates = results
        .filter((r) => r.status === 'fulfilled' && r.value?.latestVersion)
        .map((r) => r.value)
        .sort((a, b) => compareVersions(b.latestVersion, a.latestVersion));
      resolvedPayload = candidates[0] || null;
    } catch {
      resolvedPayload = null;
    }

    const runningVer = await getRunningVersion();

    if (resolvedPayload?.latestVersion) {
      const hasNewerSemver = compareVersions(resolvedPayload.latestVersion, runningVer) > 0;
      const hasNewerCode =
        resolvedPayload.requiresNativeApk &&
        Number(resolvedPayload.latestVersionCode || 0) > CURRENT_VERSION_CODE;

      if (hasNewerSemver || hasNewerCode) {
        if (resolvedPayload._sourceBase) {
          if (resolvedPayload.downloadUrl?.startsWith('/')) {
            resolvedPayload.downloadUrl = `${resolvedPayload._sourceBase}${resolvedPayload.downloadUrl}`;
          }
          if (resolvedPayload.directDownloadUrl?.startsWith('/')) {
            resolvedPayload.directDownloadUrl = `${resolvedPayload._sourceBase}${resolvedPayload.directDownloadUrl}`;
          }
          if (resolvedPayload.localBundleUrl?.startsWith('/')) {
            resolvedPayload.localBundleUrl = `${resolvedPayload._sourceBase}${resolvedPayload.localBundleUrl}`;
          }
        }
        resolvedPayload._runningVersion = runningVer;
        setUpdateData(resolvedPayload);
        setIsOpen(true);
        return;
      } else if (forceShow) {
        toast.success(`App is already up to date (v${runningVer})!`, { icon: '✨' });
        return;
      }
    }

    if (forceShow) {
      toast.error('Could not reach update server. Check internet connection.');
    }
  };

  const triggerApkFallback = () => {
    let url = updateData?.githubApkUrl || updateData?.directDownloadUrl || updateData?.downloadUrl || GITHUB_APK_FALLBACK;
    if (url.startsWith('/')) {
      const activeBase = getActiveApiUrl().replace(/\/api\/?$/, '');
      url = `${activeBase}${url}`;
    }
    try {
      window.open(url, '_system');
    } catch {
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.setAttribute('download', `KisanVision-v${updateData?.latestVersion || CURRENT_APP_VERSION}.apk`);
      anchor.setAttribute('target', '_blank');
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
    }
    setProgress(100);
    setIsDownloading(false);
    toast.success('Installer download started! Tap notification to finish.', { duration: 7000 });
    if (!updateData?.forceUpdate) setIsOpen(false);
  };

  const handleUpdateNow = async () => {
    if (!updateData) return;

    // 1. Native Android Zero-Reinstall In-App OTA Update (no browser or APK prompt)
    if (Capacitor.isNativePlatform() && !updateData.requiresNativeApk) {
      const bundleCandidates = Array.from(
        new Set(
          [
            updateData.bundleUrl,
            updateData.localBundleUrl,
            GITHUB_BUNDLE_FALLBACK
          ].filter((u) => typeof u === 'string' && u.startsWith('http'))
        )
      );

      if (bundleCandidates.length > 0) {
        setIsDownloading(true);
        setProgress(5);
        setStatusLabel('Downloading update inside app...');

        let listenerHandle = null;
        try {
          listenerHandle = await CapacitorUpdater.addListener('updaterEvent', (ev) => {
            if (ev?.type === 'download' && typeof ev?.data?.percent === 'number') {
              setProgress(Math.max(5, Math.min(95, Math.round(ev.data.percent))));
            }
          });
        } catch {}

        for (const bUrl of bundleCandidates) {
          try {
            const bundle = await CapacitorUpdater.download({
              url: bUrl,
              version: updateData.latestVersion
            });
            setProgress(98);
            setStatusLabel('Applying update & reloading...');
            if (listenerHandle?.remove) listenerHandle.remove();
            toast.success(`Updated to v${updateData.latestVersion}! Reloading...`);
            await CapacitorUpdater.set(bundle);
            return;
          } catch (otaErr) {
            console.warn('[OTA] Bundle source failed:', bUrl, otaErr?.message);
          }
        }

        if (listenerHandle?.remove) listenerHandle.remove();
        setStatusLabel('Opening direct installer...');
      }
    }

    // 2. Fallback to direct APK download if native APK update required or OTA unavailable
    setIsDownloading(true);
    setProgress(25);
    setStatusLabel('Starting APK download...');
    setTimeout(triggerApkFallback, 400);
  };

  const isMandatory = updateData?.forceUpdate || (
    updateData?.minimumSupportedVersion &&
    compareVersions(CURRENT_APP_VERSION, updateData.minimumSupportedVersion) < 0
  );

  if (!isOpen || !updateData) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md select-none">
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="w-full max-w-sm bg-slate-900 border border-emerald-500/40 rounded-3xl shadow-2xl overflow-hidden flex flex-col text-white"
        >
          {/* Header Banner */}
          <div className="p-6 bg-gradient-to-br from-emerald-600/30 via-slate-900 to-teal-900/30 border-b border-white/10 relative">
            {!isMandatory && !isDownloading && (
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white/70 hover:text-white flex items-center justify-center transition-colors"
                aria-label="Dismiss"
              >
                <X size={15} />
              </button>
            )}

            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 p-0.5 shadow-lg shadow-emerald-500/30 mb-4 flex items-center justify-center">
              <div className="w-full h-full bg-slate-900 rounded-[14px] flex items-center justify-center">
                <ArrowUpCircle size={28} className="text-emerald-400 animate-bounce" />
              </div>
            </div>

            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-400/20 text-emerald-300 border border-emerald-400/30 text-[10px] font-black uppercase tracking-wider">
                {isMandatory ? 'Mandatory Update' : 'In-App Live Update'}
              </span>
            </div>

            <h2 className="text-xl font-black tracking-tight text-white uppercase">
              {updateData.title || 'New Version Available'}
            </h2>
            <p className="text-xs text-white/70 mt-1 leading-relaxed">
              {updateData.message || 'Tap Update Now to apply new features directly inside the app without reinstalling.'}
            </p>
          </div>

          {/* Body Content */}
          <div className="p-5 space-y-4 max-h-[45vh] overflow-y-auto">
            <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-950 border border-white/10 text-xs">
              <div>
                <span className="text-white/40 block text-[10px] font-bold uppercase">Current Version</span>
                <span className="font-mono font-bold text-white/70">v{updateData._runningVersion || CURRENT_APP_VERSION}</span>
              </div>
              <div className="text-emerald-400 font-black text-sm">→</div>
              <div className="text-right">
                <span className="text-emerald-400/70 block text-[10px] font-bold uppercase">Latest Version</span>
                <span className="font-mono font-black text-emerald-400">v{updateData.latestVersion}</span>
              </div>
            </div>

            {Array.isArray(updateData.releaseNotes) && updateData.releaseNotes.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-[11px] font-black uppercase tracking-wider text-white/60">
                  What&apos;s New in this Update
                </h4>
                <div className="space-y-1.5">
                  {updateData.releaseNotes.map((note, index) => (
                    <div key={index} className="flex items-start gap-2 text-xs text-white/80">
                      <CheckCircle2 size={13} className="text-emerald-400 shrink-0 mt-0.5" />
                      <span className="leading-snug">{note}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {isDownloading && (
              <div className="space-y-1.5 pt-2">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-emerald-400 flex items-center gap-1.5">
                    <Loader2 size={12} className="animate-spin" /> {statusLabel}
                  </span>
                  <span className="font-mono text-white/80">{progress}%</span>
                </div>
                <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden border border-white/10">
                  <div
                    className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-300 rounded-full"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="p-4 bg-slate-950/70 border-t border-white/10 flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleUpdateNow}
              disabled={isDownloading}
              className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/25 hover:opacity-95 transition-all disabled:opacity-60"
            >
              {isDownloading ? (
                <>
                  <Loader2 size={14} className="animate-spin" /> Updating...
                </>
              ) : (
                <>
                  <Download size={14} strokeWidth={2.5} /> Update Now
                </>
              )}
            </button>

            {!isMandatory && !isDownloading && (
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="py-3 px-4 rounded-xl bg-white/10 hover:bg-white/15 text-white/80 font-bold text-xs uppercase tracking-wider transition-colors"
              >
                Later
              </button>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
