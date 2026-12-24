export type FeesLedgerRow = {
  schoolId: number;
  studentName: string;
  className: string;
  billedKobo: number;
  paidKobo: number;
};

function csvCell(value: string | number) {
  const text = String(value);
  const safe = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
  return `"${safe.replaceAll('"', '""')}"`;
}

export function buildFeesLedgerCsv(schoolId: number, rows: FeesLedgerRow[]) {
  if (!Number.isInteger(schoolId) || schoolId <= 0) throw new Error("A valid school is required for export.");
  const scoped = rows.filter(row => row.schoolId === schoolId);
  const lines = [
    ["Student", "Class", "Billed NGN", "Paid NGN", "Balance NGN"].map(csvCell).join(","),
    ...scoped.map(row => [
      row.studentName,
      row.className,
      (row.billedKobo / 100).toFixed(2),
      (row.paidKobo / 100).toFixed(2),
      ((row.billedKobo - row.paidKobo) / 100).toFixed(2),
    ].map(csvCell).join(",")),
  ];
  const billed = scoped.reduce((sum, row) => sum + row.billedKobo, 0) / 100;
  const paid = scoped.reduce((sum, row) => sum + row.paidKobo, 0) / 100;
  lines.push(["TOTAL", "", billed.toFixed(2), paid.toFixed(2), (billed - paid).toFixed(2)].map(csvCell).join(","));
  return lines.join("\r\n");
}

export function feesLedgerFileName(schoolCode: string, termName: string) {
  const clean = (value: string) => value.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "school";
  return `${clean(schoolCode)}-${clean(termName)}-fees-ledger.csv`;
}
