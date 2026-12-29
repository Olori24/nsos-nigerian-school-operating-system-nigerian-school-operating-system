// Migration grid parsing: CSV, TSV and .xlsx without SheetJS (removed for advisories).
// Files are parsed locally in the browser and never uploaded.

export type GridResult = { headers: string[]; rows: Record<string, string>[]; warnings: string[] };

export function gridToRows(grid: string[][], maxRows = 100): GridResult {
  const warnings: string[] = [];
  const clean = grid.filter(r => r.some(c => String(c ?? "").trim() !== ""));
  if (!clean.length) return { headers: [], rows: [], warnings: ["File is empty."] };
  const headers = clean[0].map(h => String(h).trim().toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, ""));
  let data = clean.slice(1);
  if (data.length > maxRows) { warnings.push(`Only first ${maxRows} rows previewed. Split larger files.`); data = data.slice(0, maxRows); }
  const rows = data.map((r, i) => {
    const row: Record<string, string> = { _sourceRow: String(i + 2) };
    headers.forEach((h, j) => { row[h] = String(r[j] ?? "").trim().slice(0, 500); });
    for (const key of ["date_of_birth", "dob", "birth_date"]) {
      if (row[key] && /^\d{5}(\.\d+)?$/.test(row[key])) {
        const serial = Number(row[key]);
        if (serial > 20000 && serial < 80000) row[key] = new Date(Date.UTC(1899, 11, 30) + Math.floor(serial) * 86400000).toISOString().slice(0, 10);
      }
    }
    if (row.admission_no && /^\d+$/.test(row.admission_no)) warnings.push(`Row ${i + 2}: admission number is numeric, leading zeros may already be lost in Excel.`);
    return row;
  });
  return { headers, rows, warnings };
}

export function parseDelimited(text: string): string[][] {
  const delimiter = text.includes("\t") ? "\t" : ",";
  const rows: string[][] = []; let row: string[] = []; let cell = ""; let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === delimiter) { row.push(cell); cell = ""; }
    else if (c === "\n") { row.push(cell); rows.push(row); row = []; cell = ""; }
    else if (c !== "\r") cell += c;
  }
  row.push(cell); rows.push(row);
  return rows;
}

const xmlText = (xml: string, tag: string) => Array.from(xml.matchAll(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, "g"))).map(m => m[1]);
const decodeXml = (s: string) => s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, "&");
const colIndex = (ref: string) => { let n = 0; for (const ch of ref.replace(/\d+/g, "")) n = n * 26 + (ch.charCodeAt(0) - 64); return n - 1; };

export function sheetXmlToGrid(sheetXml: string, sharedStringsXml = ""): { grid: string[][]; warnings: string[] } {
  const warnings: string[] = [];
  const shared = xmlText(sharedStringsXml, "si").map(si => decodeXml(xmlText(si, "t").join("")));
  const grid: string[][] = [];
  for (const rowXml of xmlText(sheetXml, "row")) {
    const cells: string[] = [];
    for (const m of Array.from(rowXml.matchAll(/<c\s+([^>]*)>([\s\S]*?)<\/c>|<c\s+([^>]*)\/>/g))) {
      const attrs = m[1] ?? m[3] ?? ""; const inner = m[2] ?? "";
      const ref = /r="([A-Z]+\d+)"/.exec(attrs)?.[1] ?? "";
      const type = /t="([^"]+)"/.exec(attrs)?.[1] ?? "";
      if (/<f[ >]/.test(inner)) warnings.push(`Formula cell ${ref} flagged. Cached value shown, verify before import.`);
      const raw = decodeXml(xmlText(inner, "v")[0] ?? xmlText(inner, "t").join(""));
      const value = type === "s" ? (shared[Number(raw)] ?? "") : raw;
      const idx = ref ? colIndex(ref) : cells.length;
      while (cells.length < idx) cells.push("");
      cells[idx] = value;
    }
    grid.push(cells);
  }
  return { grid, warnings };
}

async function inflateRaw(data: Uint8Array): Promise<Uint8Array> {
  const stream = new Blob([data as BlobPart]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

/** Minimal read-only .xlsx (zip) reader: first worksheet plus shared strings. Rejects macros. */
export async function parseXlsx(buffer: ArrayBuffer): Promise<GridResult> {
  const bytes = new Uint8Array(buffer);
  if (bytes[0] !== 0x50 || bytes[1] !== 0x4b) throw new Error("Not an .xlsx file. Save as .xlsx, .csv or .tsv.");
  const view = new DataView(buffer);
  const files = new Map<string, { method: number; offset: number; size: number }>();
  for (let i = 0; i + 30 < bytes.length; i++) {
    if (view.getUint32(i, true) !== 0x02014b50) continue;
    const method = view.getUint16(i + 10, true);
    const size = view.getUint32(i + 20, true);
    const nameLen = view.getUint16(i + 28, true);
    const extraLen = view.getUint16(i + 30, true);
    const commentLen = view.getUint16(i + 32, true);
    const localOffset = view.getUint32(i + 42, true);
    const name = new TextDecoder().decode(bytes.slice(i + 46, i + 46 + nameLen));
    if (/vbaProject|macros/i.test(name)) throw new Error("Macro workbooks (.xlsm) are rejected. Save a clean .xlsx copy.");
    files.set(name, { method, offset: localOffset, size });
    i += 46 + nameLen + extraLen + commentLen - 1;
  }
  const read = async (name: string) => {
    const entry = files.get(name); if (!entry) return "";
    const nameLen = view.getUint16(entry.offset + 26, true);
    const extraLen = view.getUint16(entry.offset + 28, true);
    const start = entry.offset + 30 + nameLen + extraLen;
    const raw = bytes.slice(start, start + entry.size);
    const data = entry.method === 8 ? await inflateRaw(raw) : raw;
    return new TextDecoder().decode(data);
  };
  const sheetName = Array.from(files.keys()).find(n => /^xl\/worksheets\/sheet1\.xml$/.test(n)) ?? Array.from(files.keys()).find(n => n.startsWith("xl/worksheets/"));
  if (!sheetName) throw new Error("No worksheet found in this .xlsx file.");
  const { grid, warnings } = sheetXmlToGrid(await read(sheetName), await read("xl/sharedStrings.xml"));
  const result = gridToRows(grid);
  return { ...result, warnings: [...warnings, ...result.warnings] };
}

export async function parseMigrationFile(file: File): Promise<GridResult> {
  if (file.size > 2 * 1024 * 1024) throw new Error("File is over 2 MB. Split it and preview in batches.");
  if (/\.xlsx$/i.test(file.name)) return parseXlsx(await file.arrayBuffer());
  if (/\.(csv|tsv|txt)$/i.test(file.name)) return gridToRows(parseDelimited(await file.text()));
  throw new Error("Use .xlsx, .csv or .tsv. Macro files are rejected.");
}

/** Rollback plan: only entities the batch created, refused when later records depend on them. */
export function migrationRollbackPlan(input: {
  created: { entityType: string; entityId: number }[];
  dependencies: { entityType: string; entityId: number; reason: string }[];
}) {
  const blocked = input.dependencies.filter(d => input.created.some(c => c.entityType === d.entityType && c.entityId === d.entityId));
  if (blocked.length) return { allowed: false, deleteOrder: [] as typeof input.created, refusals: blocked.map(b => `${b.entityType} ${b.entityId}: ${b.reason}`) };
  const order = ["enrollment", "studentGuardian", "student", "guardian", "staff", "class", "subject"];
  return { allowed: true, refusals: [] as string[], deleteOrder: [...input.created].sort((a, b) => order.indexOf(a.entityType) - order.indexOf(b.entityType)) };
}
