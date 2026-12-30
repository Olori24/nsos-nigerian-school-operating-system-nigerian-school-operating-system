// Payroll planning records for School OS. Calculations only: no bank
// payment is sent, no tax filing is made, and rates stay editable by
// the school for accountant review.
const r2 = (n: number) => Number(n.toFixed(2));

export type PayrollStatus = "draft" | "approved" | "paid";
export type PayrollRates = {
  pensionRatePercent: number;
  payeMode: "bands" | "rate";
  payeRatePercent: number;
};
export type PayrollLineInput = {
  staffId: number;
  basicSalary: number;
  allowances: number;
  otherDeductions: number;
  bankName?: string;
  accountName?: string;
  accountNumber?: string;
};
export type PayrollLine = PayrollLineInput & {
  staffName: string;
  employeeNo: string;
  jobTitle: string;
  grossPay: number;
  pension: number;
  paye: number;
  totalDeductions: number;
  netPay: number;
};

export const defaultPayrollRates: PayrollRates = {
  pensionRatePercent: 8,
  payeMode: "bands",
  payeRatePercent: 0,
};

const payeBands: [number, number][] = [
  [300000, 0.07],
  [300000, 0.11],
  [500000, 0.15],
  [500000, 0.19],
  [1600000, 0.21],
  [Infinity, 0.24],
];

export function validPayrollMonth(month: string) {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) return false;
  const year = Number(month.slice(0, 4));
  return year >= 2020 && year <= 2100;
}

export function calculatePayrollLine(
  line: Omit<PayrollLine, "grossPay" | "pension" | "paye" | "totalDeductions" | "netPay">,
  rates: PayrollRates,
): PayrollLine {
  const basic = Math.max(0, line.basicSalary);
  const allowances = Math.max(0, line.allowances);
  const other = Math.max(0, line.otherDeductions);
  const grossPay = r2(basic + allowances);
  const pension = r2(grossPay * Math.min(50, Math.max(0, rates.pensionRatePercent)) / 100);
  let paye: number;
  if (rates.payeMode === "rate") {
    paye = r2(Math.max(0, grossPay - pension) * Math.min(60, Math.max(0, rates.payeRatePercent)) / 100);
  } else {
    let remaining = Math.max(0, grossPay * 12 - pension * 12);
    let annual = 0;
    for (const [width, rate] of payeBands) {
      const slice = Math.min(remaining, width);
      if (slice <= 0) break;
      annual += slice * rate;
      remaining -= slice;
    }
    paye = r2(annual / 12);
  }
  const totalDeductions = r2(pension + paye + other);
  return {
    ...line,
    basicSalary: r2(basic),
    allowances: r2(allowances),
    otherDeductions: r2(other),
    grossPay,
    pension,
    paye,
    totalDeductions,
    netPay: r2(grossPay - totalDeductions),
  };
}

export function payrollTotals(lines: PayrollLine[]) {
  const sum = (key: keyof PayrollLine) => r2(lines.reduce((total, line) => total + Number(line[key] || 0), 0));
  return {
    staffCount: lines.length,
    basicSalary: sum("basicSalary"),
    allowances: sum("allowances"),
    grossPay: sum("grossPay"),
    pension: sum("pension"),
    paye: sum("paye"),
    otherDeductions: sum("otherDeductions"),
    totalDeductions: sum("totalDeductions"),
    netPay: sum("netPay"),
  };
}

export function payrollTransition(current: PayrollStatus, next: PayrollStatus) {
  const allowed: Record<PayrollStatus, PayrollStatus[]> = {
    draft: ["approved"],
    approved: ["paid", "draft"],
    paid: [],
  };
  if (!allowed[current].includes(next)) {
    return { ok: false as const, reason: `Payroll cannot move from ${current} to ${next}.` };
  }
  return { ok: true as const, reason: "Recorded." };
}

const csvCell = (value: unknown) => {
  const text = String(value ?? "");
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

export function bankScheduleCsv(month: string, lines: PayrollLine[]) {
  const rows = [
    ["month", "employee_no", "staff_name", "bank_name", "account_name", "account_number", "net_pay_ngn", "narration"],
    ...lines.map(line => [
      month,
      line.employeeNo,
      line.staffName,
      line.bankName ?? "",
      line.accountName ?? line.staffName,
      line.accountNumber ?? "",
      line.netPay.toFixed(2),
      `Salary ${month}`,
    ]),
  ];
  return rows.map(row => row.map(csvCell).join(",")).join("\n");
}
