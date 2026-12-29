import { useMemo, useState } from "react";
import { ArrowUpRight, Search } from "lucide-react";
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
      <section className="overflow-hidden rounded-[1.4rem] bg-[#102a24] p-6 text-white shadow-[0_18px_45px_rgba(16,42,36,0.22)] sm:p-8">
        <p className="mono text-[10px] font-medium uppercase tracking-[0.18em] text-[#a6d7b5]">Feature hub</p>
        <h1 className="display-face mt-2 max-w-2xl text-[34px] font-semibold leading-[1.02] tracking-[-0.04em] sm:text-[44px]">Everything your school can do, in plain names.</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-white/70">{available.length} features for your {role} role. Search what you want to do, tap once, and land on the exact panel. Nothing is buried.</p>
        <label className="mt-6 flex min-h-14 items-center gap-3 rounded-2xl bg-white px-4 text-[#15201c] shadow-lg focus-within:ring-4 focus-within:ring-[#a6d7b5]/40">
          <Search className="h-5 w-5 shrink-0 text-[#0f5c4f]" aria-hidden="true" />
          <span className="sr-only">Search features</span>
          <input value={query} onChange={event => setQuery(event.target.value)} placeholder="Try: who owes fees, report card, reunion, WhatsApp" className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-[#8a948e] sm:text-sm" />
          {query && <button type="button" onClick={() => setQuery("")} className="shrink-0 rounded-lg px-2 py-1 text-xs font-bold text-[#0f5c4f]">Clear</button>}
        </label>
        <div className="mt-4 flex flex-wrap gap-2" aria-label="Feature categories">
          {(["All", ...visibleCategories] as const).map(item => (
            <button key={item} type="button" onClick={() => setCategory(item)} aria-pressed={category === item} className={`min-h-11 rounded-full px-4 py-2 text-xs font-bold transition active:scale-[0.97] ${category === item ? "bg-[#dcefe1] text-[#123b31]" : "bg-white/10 text-white/75 hover:bg-white/16 hover:text-white"}`}>{item}</button>
          ))}
        </div>
      </section>

      <p role="status" className="text-sm font-semibold text-[#43534c]">{results.length} {results.length === 1 ? "feature" : "features"}{query ? ` for “${query}”` : ""}{category !== "All" ? ` in ${category}` : ""}</p>

      {!grouped.length && (
        <section className="rounded-[1.2rem] border border-[#e0e5df] bg-white p-8 text-center">
          <h2 className="text-base font-bold text-[#20342c]">No feature matches that search</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#68736d]">Try a plain word like fees, results, parents, homework or backup. Features outside your role stay hidden.</p>
          <button type="button" onClick={() => { setQuery(""); setCategory("All"); }} className="mt-5 min-h-11 rounded-xl bg-[#0f5c4f] px-5 py-2.5 text-sm font-bold text-white">Show all my features</button>
        </section>
      )}

      {grouped.map(group => (
        <section key={group.category} aria-label={group.category}>
          <div className="mb-3 flex items-end justify-between gap-4">
            <h2 className="text-lg font-bold tracking-[-0.02em] text-[#17382e]">{group.category}</h2>
            <span className="text-xs font-semibold text-[#7a847e]">{group.features.length}</span>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {group.features.map(feature => (
              <button key={feature.id} type="button" onClick={() => onOpen(feature)} className="group min-h-32 rounded-[1.15rem] border border-[#e0e5df] bg-white p-5 text-left shadow-[0_10px_28px_rgba(16,45,35,0.04)] transition hover:-translate-y-0.5 hover:border-[#b9d5c0] hover:shadow-[0_16px_36px_rgba(16,45,35,0.09)] active:scale-[0.99]">
                <span className="flex items-start justify-between gap-3">
                  <span className="text-[15px] font-bold leading-6 text-[#17382e]">{feature.name}</span>
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#edf3ed] text-[#0f5c4f] transition group-hover:bg-[#0f5c4f] group-hover:text-white"><ArrowUpRight className="h-4 w-4" aria-hidden="true" /></span>
                </span>
                <span className="mt-2 block text-sm leading-6 text-[#68736d]">{feature.plain}</span>
                <span className="mt-4 block text-xs font-bold text-[#0f5c4f]">Open {feature.name.toLowerCase()}</span>
              </button>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
