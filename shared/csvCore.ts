// Safe CSV cells for spreadsheet exports.
// User entered text must stay text when a school opens an export in Excel,
// Sheets or LibreOffice. A leading formula marker is neutralised with an
// apostrophe, including when spaces or control characters hide it. Plain
// numbers stay numbers so totals and amounts still calculate.

const FORMULA_START = /^[\s\u0000-\u001f]*[=+\-@|]/;
const LEADING_ZERO_CODE = /^0\d+$/;

export function safeCsvCell(value: unknown): string {
  if (typeof value === "number") {
    return Number.isFinite(value) ? String(value) : "";
  }
  const text = String(value ?? "");
  const safe = FORMULA_START.test(text) || LEADING_ZERO_CODE.test(text)
    ? `'${text}`
    : text;
  return /[",\r\n]/.test(safe) || safe !== safe.trim()
    ? `"${safe.replace(/"/g, '""')}"`
    : safe;
}
