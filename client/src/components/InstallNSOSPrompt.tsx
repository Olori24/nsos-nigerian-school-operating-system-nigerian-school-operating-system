import { Download, MonitorDown, Share, SquarePlus, X } from "@/components/icons";
import { useEffect, useState } from "react";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
};

const DISMISS_KEY = "nsos:pwa-install-dismissed";
const DISMISS_MS = 14 * 24 * 60 * 60 * 1000;

function isStandalone() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(display-mode: standalone)").matches || Boolean((navigator as Navigator & { standalone?: boolean }).standalone);
}
function isIos() {
  if (typeof navigator === "undefined") return false;
  return /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
}
function recentlyDismissed() {
  const raw = localStorage.getItem(DISMISS_KEY);
  if (!raw) return false;
  const at = Number(raw);
  return Number.isFinite(at) && Date.now() - at < DISMISS_MS;
}

/** Downloadable PC and mobile. Chrome Edge Android fire beforeinstallprompt. iOS gets Share steps. Header button sends nsos:install-request. */
export function InstallNSOSPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(isStandalone);
  const [dismissed, setDismissed] = useState(recentlyDismissed);
  const [requested, setRequested] = useState(false);
  const ios = isIos();
  useEffect(() => {
    const onBeforeInstall = (event: Event) => { event.preventDefault(); if (!isStandalone()) setDeferredPrompt(event as BeforeInstallPromptEvent); };
    const onInstalled = () => { setIsInstalled(true); setDeferredPrompt(null); setRequested(false); };
    const onRequest = () => { setDismissed(false); setRequested(true); };
    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);
    window.addEventListener("nsos:install-request", onRequest);
    return () => { window.removeEventListener("beforeinstallprompt", onBeforeInstall); window.removeEventListener("appinstalled", onInstalled); window.removeEventListener("nsos:install-request", onRequest); };
  }, []);
  const visible = !isInstalled && (requested || (!dismissed && (Boolean(deferredPrompt) || ios)));
  if (!visible) return null;
  const install = async () => { if (!deferredPrompt) return; await deferredPrompt.prompt(); await deferredPrompt.userChoice; setDeferredPrompt(null); setRequested(false); };
  const dismiss = () => { localStorage.setItem(DISMISS_KEY, String(Date.now())); setDismissed(true); setRequested(false); };
  return <aside aria-label="Install NSOS" className="fixed bottom-24 left-5 z-[60] w-[min(23rem,calc(100vw-2.5rem))] rounded-2xl border border-[#c9ddd0] bg-white p-3 shadow-[0_18px_46px_rgba(11,38,29,0.2)] sm:bottom-5">
    <div className="flex gap-3">
      <img loading="lazy" decoding="async" src="/icons/nsos-icon-192.png" alt="" className="h-10 w-10 shrink-0 rounded-xl" />
      <div className="min-w-0 flex-1"><p className="text-sm font-bold text-[#17382d]">Download NSOS</p><p className="mt-0.5 text-xs leading-5 text-[#68786f]">Install on this phone or computer for a focused, app-like school workspace.</p></div>
      <button type="button" onClick={dismiss} aria-label="Dismiss install prompt" className="grid h-7 w-7 shrink-0 place-items-center rounded-lg text-[#77867e] transition hover:bg-[#eff5ef] hover:text-[#25483a]"><X className="h-4 w-4" /></button>
    </div>
    {deferredPrompt ? <button type="button" onClick={() => void install()} className="mt-3 flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-[#0f5c4f] px-4 text-sm font-bold text-white transition hover:bg-[#0a4c41] active:scale-[0.97]"><Download className="h-4 w-4" />Install NSOS <MonitorDown className="h-3.5 w-3.5 opacity-70" /></button>
    : ios ? <ol className="mt-3 space-y-2 rounded-xl bg-[#f2f7f2] p-3 text-xs leading-5 text-[#335145]"><li className="flex items-center gap-2"><Share className="h-4 w-4 shrink-0 text-[#0f5c4f]" />Tap Share in Safari.</li><li className="flex items-center gap-2"><SquarePlus className="h-4 w-4 shrink-0 text-[#0f5c4f]" />Choose Add to Home Screen, then Add.</li></ol>
    : <p className="mt-3 rounded-xl bg-[#f2f7f2] p-3 text-xs leading-5 text-[#335145]">In Chrome or Edge, open the browser menu and choose Install NSOS or Add to Home Screen. If no install option appears yet, use NSOS in the browser and try again after a short visit.</p>}
  </aside>;
}
