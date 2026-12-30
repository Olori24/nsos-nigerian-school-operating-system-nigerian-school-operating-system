export function LocalDraftNotice({ onClear }: { onClear: () => void }) {
  return <div role="status" className="biodata-draft-notice mb-5 flex flex-wrap items-center justify-between gap-3 rounded-md border border-[#d5eae3] bg-[#f4faf8] px-3.5 py-3 text-xs text-[#194182]"><p><span className="font-bold text-[#15654a]">Draft restored from this browser.</span> It is kept only for this tab and clears after a successful submission.</p><button type="button" onClick={onClear} className="shrink-0 font-bold text-[#0f5c4f] underline underline-offset-2">Clear draft</button></div>;
}
