import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  bankScheduleCsv,
  calculatePayrollLine,
  payrollTotals,
  payrollTransition,
  validPayrollMonth,
} from "../shared/payrollCore";

const base = {
  staffId: 1,
  staffName: "Ada One",
  employeeNo: "STF001",
  jobTitle: "Teacher",
  basicSalary: 200000,
  allowances: 50000,
  otherDeductions: 10000,
  bankName: "Test Bank",
  accountName: "Ada One",
  accountNumber: "0123456789",
};

describe("payroll calculations", () => {
  it("reconciles gross, pension, PAYE bands and net", () => {
    const line = calculatePayrollLine(base, { pensionRatePercent: 8, payeMode: "bands", payeRatePercent: 0 });
    expect(line.grossPay).toBe(250000);
    expect(line.pension).toBe(20000);
    expect(line.paye).toBeGreaterThan(0);
    expect(line.netPay).toBeCloseTo(line.grossPay - line.totalDeductions, 2);
  });

  it("uses school editable pension and flat PAYE rates", () => {
    const line = calculatePayrollLine(base, { pensionRatePercent: 10, payeMode: "rate", payeRatePercent: 5 });
    expect(line.pension).toBe(25000);
    expect(line.paye).toBe(11250);
    expect(line.netPay).toBe(203750);
  });

  it("totals a monthly run", () => {
    const line = calculatePayrollLine(base, { pensionRatePercent: 8, payeMode: "rate", payeRatePercent: 0 });
    const totals = payrollTotals([line, line]);
    expect(totals.staffCount).toBe(2);
    expect(totals.grossPay).toBe(500000);
    expect(totals.netPay).toBe(line.netPay * 2);
  });

  it("validates month and status moves", () => {
    expect(validPayrollMonth("2026-12")).toBe(true);
    expect(validPayrollMonth("2026-13")).toBe(false);
    expect(payrollTransition("draft", "approved").ok).toBe(true);
    expect(payrollTransition("approved", "paid").ok).toBe(true);
    expect(payrollTransition("paid", "draft").ok).toBe(false);
    expect(payrollTransition("draft", "paid").ok).toBe(false);
  });

  it("builds a bank schedule CSV without sending payment", () => {
    const line = calculatePayrollLine(base, { pensionRatePercent: 8, payeMode: "rate", payeRatePercent: 0 });
    const csv = bankScheduleCsv("2026-12", [line]);
    expect(csv).toContain("month,employee_no,staff_name,bank_name");
    expect(csv).toContain("2026-12,STF001,Ada One,Test Bank");
    expect(csv).toContain(line.netPay.toFixed(2));
  });
});

describe("payroll wiring", () => {
  it("is finance gated, tenant scoped and honest about limits", () => {
    const core = readFileSync(new URL("./db/core.ts", import.meta.url), "utf8");
    const router = readFileSync(new URL("./routers/nsos.ts", import.meta.url), "utf8");
    const ui = readFileSync(new URL("../client/src/components/PayrollWorkbench.tsx", import.meta.url), "utf8");
    const catalog = readFileSync(new URL("../client/src/lib/featureCatalog.ts", import.meta.url), "utf8");
    expect(core).toContain("opsSavePayrollRun");
    expect(core).toContain("requireStaff(input.schoolId, line.staffId)");
    expect(core).toContain("No bank payment was sent and no tax filing was made");
    expect(router).toContain('savePayrollRun: managementProcedure("finance.write")');
    expect(router).toContain('payrollRuns: managementProcedure("finance.read")');
    expect(router).toContain('"payroll_run"');
    expect(ui).toContain('id="feature-payroll"');
    expect(ui).toContain("Download bank schedule CSV");
    expect(ui).toContain("Print payslips");
    expect(catalog).toContain('anchor: "feature-payroll"');
    expect(catalog).toContain("bank schedule");
  });
});
