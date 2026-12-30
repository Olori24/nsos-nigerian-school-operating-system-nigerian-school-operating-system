import { AlertCircle, CheckCircle2, ChevronDown, FileUp, Loader2, ShieldCheck, Sparkles } from "@/components/icons";
import { useMemo, useState } from "react";
import { trpc } from "@/lib/trpc";

export type BiodataAutofillProposal = {
  firstName: string; lastName: string; dateOfBirth: string; gender: string; residentialAddress: string; priorSchool: string;
  guardianName: string; guardianPhone: string; guardianEmail: string; stateOfOrigin: string; localGovernmentOfOrigin: string;
};

const labels: Record<keyof BiodataAutofillProposal, string> = {
  firstName: "First name", lastName: "Last name", dateOfBirth: "Date of birth", gender: "Gender", residentialAddress: "Residential address", priorSchool: "Previous school",
  guardianName: "Parent or guardian name", guardianPhone: "Parent or guardian phone", guardianEmail: "Parent or guardian email", stateOfOrigin: "State of origin", localGovernmentOfOrigin: "Local Government Area of origin",
};

const supportedMimes = new Set(["image/jpeg", "image/png", "image/webp", "application/pdf"]);

function fileMime(file: File) {
  if (supportedMimes.has(file.type)) return file.type as "image/jpeg" | "image/png" | "image/webp" | "application/pdf";
  const name = file.name.toLowerCase();
  if (name.endsWith(".pdf")) return "application/pdf";
  if (name.endsWith(".jpg") || name.endsWith(".jpeg")) return "image/jpeg";
  if (name.endsWith(".png")) return "image/png";
  if (name.endsWith(".webp")) return "image/webp";
  return null;
}

function toBase64(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(",")[1] ?? "");
    reader.onerror = () => reject(new Error("The document could not be read in this browser."));
    reader.readAsDataURL(file);
  });
}

export function BiodataDocumentAutofill({ allowedKeys, onApply }: { allowedKeys: Array<keyof BiodataAutofillProposal>; onApply: (values: Partial<BiodataAutofillProposal>) => void }) {
  const [open, setOpen] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [consent, setConsent] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [proposal, setProposal] = useState<(BiodataAutofillProposal & { confidence: "low" | "medium" | "high" }) | null>(null);
  const [selected, setSelected] = useState<Set<keyof BiodataAutofillProposal>>(new Set());
  const extract = trpc.nsos.admissions.extractBiodata.useMutation({
    onSuccess: result => {
      const next = result.proposal as BiodataAutofillProposal & { confidence: "low" | "medium" | "high" };
      setProposal(next);
      setSelected(new Set(allowedKeys.filter(key => Boolean(next[key]))));
      setFile(null);
      setLocalError(null);
    },
  });
  const visibleEntries = useMemo(() => proposal ? allowedKeys.filter(key => Boolean(proposal[key])).map(key => [key, proposal[key]] as const) : [], [allowedKeys, proposal]);
  const selectFile = (next: File | null) => {
    setProposal(null); setSelected(new Set()); setLocalError(null); setFile(null);
    if (!next) return;
    if (!fileMime(next)) { setLocalError("Choose a JPG, PNG, WEBP, or PDF document."); return; }
    if (!next.size || next.size > 4 * 1024 * 1024) { setLocalError("Choose a document no larger than 4 MB."); return; }
    setFile(next);
  };
  const analyse = async () => {
    if (!file || !consent) return;
    const mimeType = fileMime(file);
    if (!mimeType) { setLocalError("Choose a supported document type."); return; }
    try { extract.mutate({ upload: { base64: await toBase64(file), fileName: file.name, mimeType } }); } catch (error) { setLocalError(error instanceof Error ? error.message : "The document could not be read in this browser."); }
  };
  const apply = () => {
    if (!proposal) return;
    const values = Object.fromEntries(Array.from(selected).map((key: keyof BiodataAutofillProposal) => [key, proposal[key]])) as Partial<BiodataAutofillProposal>;
    onApply(values);
    setOpen(false); setProposal(null); setSelected(new Set()); setConsent(false); setLocalError(null);
  };
  return <section className="biodata-autofill rounded-md border border-[#d2e9e1] bg-[#f6fcfa] p-4 dark:border-[#1b8260] dark:bg-[#0c3d2d]">
    <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="inline-flex items-center gap-2 text-sm font-bold text-[#145f46] dark:text-[#bdded3]"><Sparkles className="h-4 w-4" />Auto-fill from a document</p><p className="mt-1 max-w-2xl text-xs leading-5 text-[#485b7a] dark:text-[#bdded3]">Upload a resume or ID document to receive editable suggestions. The document is used only for this extraction, is not attached to the form, and is not stored by NSOS.</p></div><button type="button" aria-expanded={open} onClick={() => setOpen(value => !value)} className="inline-flex items-center gap-2 rounded-lg border border-[#b5dace] bg-white px-3 py-2 text-xs font-bold text-[#1a6647] hover:bg-[#edf8f4] dark:border-[#27916e] dark:bg-[#0e4734] dark:text-[#bdded3] dark:hover:bg-[#135b43]">{open ? "Close auto-fill" : "Use a document"}<ChevronDown className={`h-3.5 w-3.5 transition ${open ? "rotate-180" : ""}`} /></button></div>
    {open && <div className="mt-4 grid gap-4 border-t border-[#d9ece6] pt-4 dark:border-[#183f7d]">{!proposal ? <><label className="grid gap-2 text-xs font-semibold text-[#187657] dark:text-[#d3eae2]"><span>Resume or ID document <span className="font-normal text-[#506587] dark:text-[#a3d0c1]">(JPG, PNG, WEBP, or PDF; up to 4 MB)</span></span><input type="file" accept="image/jpeg,image/png,image/webp,application/pdf" onChange={event => selectFile(event.target.files?.[0] ?? null)} className="block w-full rounded-lg border border-[#c2e1d7] bg-white px-3 py-2 text-xs file:mr-3 file:rounded-md file:border-0 file:bg-[#dceee8] file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-[#0d402f] dark:border-[#194285] dark:bg-[#08251b] dark:file:bg-[#177254] dark:file:text-[#e2f3ed]" /></label>{file && <p className="text-xs text-[#1c8b66] dark:text-[#c7e4da]">Selected: <span className="font-bold">{file.name}</span></p>}<label className="flex items-start gap-2 text-xs leading-5 text-[#40526e] dark:text-[#c3e1d7]"><input type="checkbox" checked={consent} onChange={event => setConsent(event.target.checked)} className="mt-0.5 h-4 w-4 accent-[#0f5c4f]" /><span>I have permission to use this document, and I understand NSOS will return suggestions for my review. It will not submit the form automatically.</span></label><button type="button" disabled={!file || !consent || extract.isPending} onClick={analyse} className="w-fit inline-flex items-center gap-2 rounded-md bg-[#0f5c4f] px-4 py-2.5 text-sm font-bold text-white disabled:opacity-60">{extract.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileUp className="h-4 w-4" />}{extract.isPending ? "Reading document…" : "Extract biodata suggestions"}</button></> : <><div className="flex items-start gap-3 rounded-lg border border-[#b7dbcf] bg-white p-3 text-xs leading-5 text-[#1a7d5c] dark:border-[#258b69] dark:bg-[#0c3b2b] dark:text-[#c9e4db]"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" /><p><span className="font-bold">Review required.</span> The AI returned {proposal.confidence} confidence suggestions. Choose the fields to apply; you can edit every value afterward.</p></div>{visibleEntries.length ? <div className="grid gap-2 sm:grid-cols-2">{visibleEntries.map(([key, value]) => <label key={key} className="flex items-start gap-2 rounded-lg border border-[#d4eae3] bg-white px-3 py-2.5 text-xs text-[#15376e] dark:border-[#194182] dark:bg-[#0c3b2b] dark:text-[#d4eae3]"><input type="checkbox" checked={selected.has(key)} onChange={event => setSelected(current => { const next = new Set(current); event.target.checked ? next.add(key) : next.delete(key); return next; })} className="mt-0.5 h-4 w-4 accent-[#0f5c4f]" /><span><span className="block text-[10px] font-bold uppercase tracking-[.1em] text-[#576e94] dark:text-[#a2b1c9]">{labels[key]}</span><span className="mt-0.5 block font-semibold">{value}</span></span></label>)}</div> : <p className="flex items-center gap-2 rounded-lg border border-[#efcfca] bg-[#fff8f7] px-3 py-2.5 text-xs text-[#933f37] dark:border-[#744b46] dark:bg-[#30211f] dark:text-[#ffb8af]"><AlertCircle className="h-4 w-4" />No applicable biodata fields were found. Complete the form manually.</p>}<div className="flex flex-wrap gap-3"><button type="button" disabled={!selected.size} onClick={apply} className="inline-flex items-center gap-2 rounded-md bg-[#0f5c4f] px-4 py-2.5 text-sm font-bold text-white disabled:opacity-60"><CheckCircle2 className="h-4 w-4" />Apply selected suggestions</button><button type="button" onClick={() => { setProposal(null); setSelected(new Set()); }} className="rounded-md border border-[#c3dfd6] bg-white px-4 py-2.5 text-sm font-bold text-[#1b468b] dark:border-[#1b478e] dark:bg-[#0c3d2d] dark:text-[#d5eae3]">Use another document</button></div></>}</div>}
    {(localError || extract.error) && <p role="alert" className="mt-3 flex items-center gap-2 text-xs font-medium text-[#a13e38] dark:text-[#ffb2aa]"><AlertCircle className="h-4 w-4" />{localError || extract.error?.message}</p>}
  </section>;
}
