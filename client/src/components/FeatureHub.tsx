import { useMemo, useState } from "react";
import { ArrowUpRight, Search } from "@/components/icons";
import { featureCategories, featuresForRole, searchFeatures, type FeatureCategory, type FeatureEntry, type FeatureRole } from "@/lib/featureCatalog";

export function FeatureHub({ role, onOpen }: { role: FeatureRole; onOpen: (feature: FeatureEntry) => void }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<FeatureCategory | "All">("All");
  const available = useMemo(() => featuresForRole(role), [role]);
  const visibleCategories = useMemo(() => featureCategories.filter(item => available.some(feature => feature.category === item)), [available]);
  const results = useMemo(() => searchFeatures(role, query, category), [role, query, category]);
  const grouped = useMemo(() => visibleCategories.map(item => ({ category: item, features: results.filter(feature => feature.category === item) })).filter(group => group.features.length), [visibleCategories, results]);

  return (
    <div className="grid gap-6">
      <section className="premium-hero rounded-[1.75rem] p-6 sm:p-8">
        <p className="text-[10px] font-extrabold uppercase tracking-[0.24em] text-[#f0cd78]">Feature hub</p>
        <h1 className="display-face mt-2 max-w-2xl text-[34px] font-semibold leading-[1.02] tracking-[-0.04em] sm:text-[44px]">Everything your school can do, in plain names.</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-[#dbeafe]">{available.length} features for your {role} role. Search what you want to do, tap once, and land on the exact panel. Nothing is buried.</p>
        <label className="mt-6 flex min-h-14 items-center gap-3 rounded-2xl bg-white px-4 text-[#0b2350] shadow-lg focus-within:ring-4 focus-within:ring-[#d8b45a]/50">
          <Search className="h-5 w-5 shrink-0 text-[#0b6b4f] dark:text-[#6ee7b7]" aria-hidden="true" />
          <span className="sr-only">Search features</span>
          <input id="feature-hub-search" autoFocus value={query} onChange={event => setQuery(event.target.value)} placeholder="Try: who owes fees, report card, reunion, WhatsApp" className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-[#4d6076] sm:text-sm" />
          {query && <button type="button" onClick={() => setQuery("")} className="shrink-0 rounded-lg px-2 py-1 text-xs font-bold text-[#0b6b4f] dark:text-[#6ee7b7]">Clear</button>}
        </label>
        <div className="mt-4 flex flex-wrap gap-2" aria-label="Feature categories">
          {(["All", ...visibleCategories] as const).map(item => (
            <button key={item} type="button" onClick={() => setCategory(item)} aria-pressed={category === item} className={`min-h-11 rounded-full px-4 py-2 text-xs font-bold transition active:scale-[0.97] ${category === item ? "bg-[#f0cd78] text-[#0b2350]" : "bg-white/10 text-white hover:bg-white/20"}`}>{item}</button>
          ))}
        </div>
      </section>

      <p role="status" className="text-sm font-bold text-[#4d6076] dark:text-[#c9d5ec]">{results.length} {results.length === 1 ? "feature" : "features"}{query ? ` for “${query}”` : ""}{category !== "All" ? ` in ${category}` : ""}</p>

      {!grouped.length && (
        <section className="premium-card rounded-[1.6rem] p-8 text-center">
          <h2 className="display-face text-2xl font-semibold text-[#0b2350] dark:text-white">No feature matches that search</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#4d6076] dark:text-[#c9d5ec]">Try a plain word like fees, results, parents, homework or backup. Features outside your role stay hidden.</p>
          <button type="button" onClick={() => { setQuery(""); setCategory("All"); }} className="mt-5 min-h-11 rounded-xl bg-[#0b2350] px-5 py-2.5 text-sm font-extrabold text-white dark:bg-[#f0cd78] dark:text-[#0b2350]">Show all my features</button>
        </section>
      )}

      {grouped.map(group => (
        <section key={group.category} aria-label={group.category}>
          <div className="mb-3 flex items-end justify-between gap-4">
            <h2 className="display-face text-2xl font-semibold text-[#0b2350] dark:text-white">{group.category}</h2>
            <span className="text-xs font-bold text-[#4d6076] dark:text-[#c9d5ec]">{group.features.length}</span>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {group.features.map(feature => (
              <button key={feature.id} type="button" onClick={() => onOpen(feature)} className="group min-h-32 premium-card rounded-[1.35rem] p-5 text-left transition hover:-translate-y-0.5 hover:border-[#d8b45a] active:scale-[0.99]">
                <span className="flex items-start justify-between gap-3">
                  <span className="text-[15px] font-extrabold leading-6 text-[#0b2350] dark:text-white">{feature.name}</span>
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#edf3ed] text-[#0b6b4f] dark:text-[#6ee7b7] transition group-hover:bg-[#0f5c4f] group-hover:text-white"><ArrowUpRight className="h-4 w-4" aria-hidden="true" /></span>
                </span>
                <span className="mt-2 block text-sm leading-6 text-[#4d6076] dark:text-[#c9d5ec]">{feature.plain}</span>
                <span className="mt-4 block text-xs font-bold text-[#0b6b4f] dark:text-[#6ee7b7]">Open {feature.name.toLowerCase()}</span>
              </button>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
