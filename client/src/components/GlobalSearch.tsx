import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight, CornerDownLeft, Search, X } from "@/components/icons";
import { searchFeatures, type FeatureEntry, type FeatureRole } from "@/lib/featureCatalog";

const POPULAR = ["who owes fees", "report card", "admissions", "attendance", "WhatsApp", "backup"];

export function GlobalSearch({ role, onOpen }: { role: FeatureRole; onOpen: (feature: FeatureEntry) => void }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const results = useMemo(() => searchFeatures(role, query).slice(0, 12), [role, query]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing = target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT" || target.isContentEditable);
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") { event.preventDefault(); setOpen(true); }
      else if (event.key === "/" && !typing) { event.preventDefault(); setOpen(true); }
    };
    const onOpenEvent = () => setOpen(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener("nsos:open-search", onOpenEvent);
    return () => { window.removeEventListener("keydown", onKey); window.removeEventListener("nsos:open-search", onOpenEvent); };
  }, []);

  useEffect(() => {
    if (open) { setActive(0); window.setTimeout(() => inputRef.current?.focus(), 30); document.body.style.overflow = "hidden"; }
    else document.body.style.overflow = "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  const choose = (feature: FeatureEntry) => { setOpen(false); setQuery(""); onOpen(feature); };

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} aria-label="Search School OS" aria-haspopup="dialog"
        className="global-search-bar group flex min-h-12 w-full items-center gap-3 rounded-2xl border-2 border-[#d8b45a]/70 bg-white px-4 text-left shadow-[0_10px_30px_rgba(11,35,80,.10)] transition hover:border-[#b8860b] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#d8b45a]/40 dark:bg-[#0d2247]">
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#0b2350] text-[#f0cd78]"><Search className="h-4 w-4" aria-hidden="true" /></span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[15px] font-bold text-[#0b2350] dark:text-white">Search School OS</span>
          <span className="block truncate text-xs text-[#4d6076] dark:text-[#c9d5ec]">Fees, students, results, admissions, reports...</span>
        </span>
        <kbd className="hidden shrink-0 rounded-md border border-[#e5e0d2] bg-[#fbf8f1] px-2 py-1 font-mono text-[11px] font-bold text-[#7a5410] sm:block dark:border-[#46618f] dark:bg-[#07162f] dark:text-[#f0cd78]">Ctrl K</kbd>
      </button>

      {open && (
        <div className="fixed inset-0 z-[90] flex items-start justify-center bg-[#07162f]/70 p-3 pt-[max(1rem,env(safe-area-inset-top))] backdrop-blur-sm sm:p-6 sm:pt-20" role="dialog" aria-modal="true" aria-label="Search School OS" onMouseDown={event => { if (event.target === event.currentTarget) setOpen(false); }}>
          <div className="hc-menu-morph w-full max-w-2xl overflow-hidden rounded-[1.6rem] border border-[#d8b45a]/50 bg-[#fbf8f1] shadow-[0_35px_90px_rgba(0,0,0,.35)] dark:bg-[#0d2247]">
            <label className="flex min-h-16 items-center gap-3 border-b border-[#e5e0d2] bg-white px-4 dark:border-[#2c4774] dark:bg-[#0a1d3d] sm:px-5">
              <Search className="h-6 w-6 shrink-0 text-[#0b6b4f] dark:text-[#6ee7b7]" aria-hidden="true" />
              <span className="sr-only">Search features</span>
              <input ref={inputRef} value={query} role="combobox" aria-expanded="true" aria-controls="global-search-results" aria-activedescendant={results[active] ? `global-search-${results[active].id}` : undefined}
                onChange={event => { setQuery(event.target.value); setActive(0); }}
                onKeyDown={event => {
                  if (event.key === "Escape") setOpen(false);
                  else if (event.key === "ArrowDown") { event.preventDefault(); setActive(value => Math.min(value + 1, results.length - 1)); }
                  else if (event.key === "ArrowUp") { event.preventDefault(); setActive(value => Math.max(value - 1, 0)); }
                  else if (event.key === "Enter" && results[active]) { event.preventDefault(); choose(results[active]); }
                }}
                placeholder="What do you want to do? Try who owes fees"
                className="min-w-0 flex-1 bg-transparent text-base font-semibold text-[#0b2350] outline-none placeholder:font-normal placeholder:text-[#4d6076] dark:text-white dark:placeholder:text-[#c9d5ec]" />
              <button type="button" onClick={() => setOpen(false)} aria-label="Close search" className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-[#4d6076] hover:bg-[#fbf8f1] dark:text-[#c9d5ec] dark:hover:bg-white/10"><X className="h-5 w-5" /></button>
            </label>

            {!query && (
              <div className="flex flex-wrap items-center gap-2 px-4 pt-4 sm:px-5">
                <span className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#7a5410] dark:text-[#f0cd78]">Popular</span>
                {POPULAR.map(term => <button key={term} type="button" onClick={() => setQuery(term)} className="min-h-9 rounded-full border border-[#e5e0d2] bg-white px-3 text-xs font-bold text-[#0b2350] hover:border-[#d8b45a] dark:border-[#46618f] dark:bg-[#07162f] dark:text-white">{term}</button>)}
              </div>
            )}

            <p role="status" className="px-4 pt-3 text-xs font-bold text-[#4d6076] dark:text-[#c9d5ec] sm:px-5">{results.length} {results.length === 1 ? "result" : "results"}{query ? ` for ${query}` : " for your role"}</p>

            <div id="global-search-results" role="listbox" className="max-h-[58vh] overflow-y-auto p-3 sm:p-4">
              {results.map((feature, index) => (
                <button key={feature.id} id={`global-search-${feature.id}`} role="option" aria-selected={index === active} type="button" onMouseEnter={() => setActive(index)} onClick={() => choose(feature)}
                  className={`flex w-full items-start gap-3 rounded-2xl p-4 text-left transition ${index === active ? "bg-[#0b2350] text-white shadow-lg" : "bg-white text-[#0b2350] hover:bg-[#fff8e6] dark:bg-[#07162f] dark:text-white dark:hover:bg-[#12315f]"}`}>
                  <span className={`mt-0.5 shrink-0 rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.1em] ${index === active ? "bg-[#f0cd78] text-[#0b2350]" : "bg-[#dff3e8] text-[#073d2c] dark:bg-[#0e3a2e] dark:text-[#6ee7b7]"}`}>{feature.category}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15px] font-extrabold leading-6">{feature.name}</span>
                    <span className={`mt-0.5 block text-sm leading-6 ${index === active ? "text-[#dbeafe]" : "text-[#4d6076] dark:text-[#c9d5ec]"}`}>{feature.plain}</span>
                  </span>
                  {index === active ? <CornerDownLeft className="mt-1 h-4 w-4 shrink-0 text-[#f0cd78]" aria-hidden="true" /> : <ArrowUpRight className="mt-1 h-4 w-4 shrink-0 text-[#0b6b4f] dark:text-[#6ee7b7]" aria-hidden="true" />}
                </button>
              ))}
              {!results.length && (
                <div className="rounded-2xl bg-white p-6 text-center dark:bg-[#07162f]">
                  <p className="display-face text-xl font-semibold text-[#0b2350] dark:text-white">No feature matches that search</p>
                  <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-[#4d6076] dark:text-[#c9d5ec]">Try fees, results, parents, homework or backup. Features outside your role stay hidden.</p>
                  <button type="button" onClick={() => setQuery("")} className="mt-4 min-h-11 rounded-xl bg-[#0b2350] px-5 text-sm font-extrabold text-white dark:bg-[#f0cd78] dark:text-[#0b2350]">Show all my features</button>
                </div>
              )}
            </div>
            <p className="hidden border-t border-[#e5e0d2] px-5 py-3 text-xs text-[#4d6076] dark:border-[#2c4774] dark:text-[#c9d5ec] sm:block">Use arrow keys, then Enter to open. Esc closes.</p>
          </div>
        </div>
      )}
    </>
  );
}
