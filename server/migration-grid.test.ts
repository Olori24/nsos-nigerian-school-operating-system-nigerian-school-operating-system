import { describe, expect, it } from "vitest";
import { gridToRows, migrationRollbackPlan, parseDelimited, parseXlsx, sheetXmlToGrid } from "../client/src/lib/migrationGrid";

function storedZip(files: Record<string, string>) {
  const enc = new TextEncoder(); const chunks: Uint8Array[] = []; const central: Uint8Array[] = []; let offset = 0;
  for (const [name, content] of Object.entries(files)) {
    const nameBytes = enc.encode(name); const data = enc.encode(content);
    const local = new DataView(new ArrayBuffer(30));
    local.setUint32(0, 0x04034b50, true); local.setUint32(18, data.length, true); local.setUint32(22, data.length, true); local.setUint16(26, nameBytes.length, true);
    chunks.push(new Uint8Array(local.buffer), nameBytes, data);
    const cen = new DataView(new ArrayBuffer(46));
    cen.setUint32(0, 0x02014b50, true); cen.setUint32(20, data.length, true); cen.setUint32(24, data.length, true);
    cen.setUint16(28, nameBytes.length, true); cen.setUint32(42, offset, true);
    central.push(new Uint8Array(cen.buffer), nameBytes);
    offset += 30 + nameBytes.length + data.length;
  }
  const all = [...chunks, ...central]; const total = all.reduce((s, c) => s + c.length, 0);
  const out = new Uint8Array(total); let pos = 0;
  for (const c of all) { out.set(c, pos); pos += c.length; }
  return out.buffer;
}

describe("migration grid", () => {
  it("csv quoted newline and headers", () => {
    const r = gridToRows(parseDelimited('First Name,Admission No\n"Adaeze\nSynthetic",SYN-001'));
    expect(r.rows[0].first_name).toContain("Adaeze"); expect(r.rows[0].admission_no).toBe("SYN-001");
  });
  it("xlsx synthetic workbook preview", async () => {
    const shared = `<?xml version="1.0"?><sst><si><t>first_name</t></si><si><t>admission_no</t></si><si><t>Adaeze Synthetic</t></si><si><t>SYN-001</t></si></sst>`;
    const sheet = `<worksheet><sheetData><row><c r="A1" t="s"><v>0</v></c><c r="B1" t="s"><v>1</v></c></row><row><c r="A2" t="s"><v>2</v></c><c r="B2" t="s"><v>3</v></c></row></sheetData></worksheet>`;
    const r = await parseXlsx(storedZip({ "xl/sharedStrings.xml": shared, "xl/worksheets/sheet1.xml": sheet }));
    expect(r.rows).toHaveLength(1); expect(r.rows[0].first_name).toBe("Adaeze Synthetic");
  });
  it("formula flagged and rollback refusal", () => {
    const { warnings } = sheetXmlToGrid(`<row><c r="A1"><f>SUM(B1:B2)</f><v>3</v></c></row>`);
    expect(warnings[0]).toContain("Formula");
    expect(migrationRollbackPlan({ created: [{ entityType: "student", entityId: 1 }], dependencies: [{ entityType: "student", entityId: 1, reason: "has invoices" }] }).allowed).toBe(false);
    expect(migrationRollbackPlan({ created: [{ entityType: "student", entityId: 1 }, { entityType: "enrollment", entityId: 2 }], dependencies: [] }).deleteOrder[0].entityType).toBe("enrollment");
  });
});
