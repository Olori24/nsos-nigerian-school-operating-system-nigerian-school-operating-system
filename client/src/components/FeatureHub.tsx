import { useMemo, useState } from "react";
import { Search } from "@/components/icons";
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
      <section className="premium-hero rounded-lg p-6 sm:p-8">
        <h1 className="max-w-2xl text-2xl font-semibold leading-tight">All features</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-[#c9d5ec]">{available.length} features for your {role} role. Search what you want to do, then tap once to open it.</p>
        <label className="mt-6 flex min-h-14 items-center gap-3 rounded-lg bg-white px-4 text-[#0b2350] focus-within:outline focus-within:outline-2 focus-within:outline-[#0b6b4f]">
          <Search className="h-5 w-5 shrink-0 text-[#4d6076]" aria-hidden="true" />
          <span className="sr-only">Search features</span>
          <input id="feature-hub-search" autoFocus value={query} onChange={event => setQuery(event.target.value)} placeholder="Try: who owes fees, report card, reunion, WhatsApp" className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-[#4d6076] sm:text-sm" />
          {query && <button type="button" onClick={() => setQuery("")} className="min-h-12 shrink-0 rounded-md px-3 text-sm font-semibold text-[#0b2350]">Clear</button>}
        </label>
        <div className="snap-row mt-4 flex gap-2 pb-1" aria-label="Feature categories">
          {(["All", ...visibleCategories] as const).map(item => (
            <button key={item} type="button" onClick={() => setCategory(item)} aria-pressed={category === item} className={`min-h-12 rounded-md px-4 py-2 text-sm font-semibold ${category === item ? "bg-[#0b6b4f] text-white" : "border border-white/40 text-white hover:bg-white/10"}`}>{item}</button>
          ))}
        </div>
      </section>

      <p role="status" className="text-sm font-bold text-[#4d6076] dark:text-[#c9d5ec]">{results.length} {results.length === 1 ? "feature" : "features"}{query ? ` for “${query}”` : ""}{category !== "All" ? ` in ${category}` : ""}</p>

      {!grouped.length && (
        <section className="premium-card rounded-lg p-8 text-center">
          <h2 className="text-xl font-semibold text-[#0b2350] dark:text-white">No feature matches that search</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#4d6076] dark:text-[#c9d5ec]">Try a plain word like fees, results, parents, homework or backup. Features outside your role stay hidden.</p>
          <button type="button" onClick={() => { setQuery(""); setCategory("All"); }} className="mt-5 min-h-12 rounded-md bg-[#0b6b4f] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#084f3a]">Show all my features</button>
        </section>
      )}

      {grouped.map(group => (
        <section key={group.category} aria-label={group.category}>
          <div className="mb-3 flex items-end justify-between gap-4">
            <h2 className="text-lg font-semibold text-[#0b2350] dark:text-white">{group.category}</h2>
            <span className="text-xs font-bold text-[#4d6076] dark:text-[#c9d5ec]">{group.features.length}</span>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {group.features.map(feature => (
              <button key={feature.id} type="button" onClick={() => onOpen(feature)} className="premium-card min-h-24 rounded-lg p-5 text-left hover:border-[#0b6b4f]">
                <span className="block text-[15px] font-semibold leading-6 text-[#0b2350] dark:text-white">{feature.name}</span>
                <span className="mt-1 block text-sm leading-6 text-[#4d6076] dark:text-[#c9d5ec]">{feature.plain}</span>
              </button>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
