/**
 * Generates the four demo-journey sample invoice PDFs into public/samples/.
 * These are REAL PDFs — the backend's Gemini agent (or the offline fallback
 * parser) extracts their actual content, and the verification outcome emerges
 * from the data rather than from a hardcoded result:
 *
 *   invoice_INV1022.pdf — matches PO-5002 exactly        → auto-approved
 *   invoice_INV1023.pdf — laptop priced 3500 vs PO 3000  → price mismatch → approval
 *   invoice_INV1047.pdf — references PO-5099 (absent)    → missing PO → approval
 *   invoice_INV1053.pdf — genuinely corrupted PDF bytes  → processing error → retry
 *
 * Run: node scripts/make-samples.mjs
 */
import { writeFileSync, mkdirSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { randomBytes } from "node:crypto";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = resolve(root, "public/samples");
mkdirSync(outDir, { recursive: true });

function escapePdf(text) {
  return text.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}

function makePdf(lines) {
  let content = "BT\n";
  let y = 780;
  for (const line of lines) {
    if (line === "") {
      y -= 8;
      continue;
    }
    content += `/F1 11 Tf\n1 0 0 1 50 ${y} Tm\n(${escapePdf(line)}) Tj\n`;
    y -= 18;
  }
  content += "ET\n";

  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    `<< /Length ${Buffer.byteLength(content, "latin1")} >>\nstream\n${content}endstream`,
  ];

  let pdf = "%PDF-1.4\n";
  const offsets = [];
  objects.forEach((obj, index) => {
    offsets.push(Buffer.byteLength(pdf, "latin1"));
    pdf += `${index + 1} 0 obj\n${obj}\nendobj\n`;
  });

  const xrefOffset = Buffer.byteLength(pdf, "latin1");
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (const offset of offsets) {
    pdf += `${String(offset).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;
  return Buffer.from(pdf, "latin1");
}

const samples = {
  "invoice_INV1022.pdf": [
    "XYZ TECHNOLOGIES SDN. BHD.",
    "Lot 8, Jalan Technology, 47620 Subang Jaya, Selangor",
    "",
    "Invoice Number: INV-1022",
    "PO Number: PO-5002",
    "Invoice Date: 2026-08-19",
    "Due Date: 2026-09-18",
    "Payment Terms: Net 30",
    "Vendor Tax ID: 201901234560",
    "Currency: MYR",
    "",
    "Line Items:",
    "ITEM| HWR-C9200L-24P | Cisco Catalyst 9200L Switch | 2 | 4800.00 | 9600.00",
    "ITEM| NET-SFP10G | 10G SFP+ Transceiver Modules | 4 | 700.00 | 2800.00",
    "",
    "Subtotal: 12400.00",
    "Tax: 0.00",
    "Total: 12400.00",
  ],
  "invoice_INV1023.pdf": [
    "ABC SUPPLIES SDN. BHD.",
    "12 Jalan Perusahaan, 40000 Shah Alam, Selangor",
    "",
    "Invoice Number: INV-1023",
    "PO Number: PO-5001",
    "Invoice Date: 2026-08-20",
    "Due Date: 2026-09-19",
    "Payment Terms: Net 30",
    "Vendor Tax ID: 202001012345",
    "Currency: MYR",
    "",
    "Line Items:",
    "ITEM| DL-5440-I7 | Laptop Dell Latitude 5440 | 10 | 3500.00 | 35000.00",
    "",
    "Subtotal: 35000.00",
    "Tax: 0.00",
    "Total: 35000.00",
  ],
  "invoice_INV1047.pdf": [
    "GLOBAL TECH SOLUTIONS SDN. BHD.",
    "Level 21, Menara Tech, 50450 Kuala Lumpur",
    "",
    "Invoice Number: INV-1047",
    "PO Number: PO-5099",
    "Invoice Date: 2026-08-18",
    "Due Date: 2026-09-17",
    "Payment Terms: Net 30",
    "Vendor Tax ID: 201701223344",
    "Currency: MYR",
    "",
    "Line Items:",
    "ITEM| CNS-CLOUD | Cloud Migration Consulting | 1 | 6000.00 | 6000.00",
    "ITEM| CNS-DC01 | Data Centre Setup | 1 | 2600.00 | 2600.00",
    "",
    "Subtotal: 8600.00",
    "Tax: 688.00",
    "Total: 9288.00",
  ],
  "invoice_INV1026.pdf": [
    "NUSANTARA OFFICE CO",
    "18 Jalan Munshi Abdullah, 75300 Melaka",
    "",
    "Invoice Number: INV-1026",
    "PO Number: PO-5003",
    "Invoice Date: 2026-08-25",
    "Due Date: 2026-09-24",
    "Payment Terms: Net 30",
    "Vendor Tax ID: 202210334455",
    "Currency: MYR",
    "",
    "Line Items:",
    "ITEM| MN-U2723 | Monitor Dell UltraSharp 27 | 4 | 950.00 | 3800.00",
    "",
    "Subtotal: 3800.00",
    "Tax: 0.00",
    "Total: 3800.00",
  ],
  "invoice_INV1027.pdf": [
    "NUSANTARA OFFICE CO",
    "18 Jalan Munshi Abdullah, 75300 Melaka",
    "",
    "Invoice Number: INV-1027",
    "PO Number: PO-5004",
    "Invoice Date: 2026-08-25",
    "Due Date: 2026-09-24",
    "Payment Terms: Net 30",
    "Vendor Tax ID: 202210334455",
    "Currency: MYR",
    "",
    "Line Items:",
    "ITEM| CH-MESH01 | Ergonomic Chair Mesh | 4 | 1250.00 | 5000.00",
    "ITEM| DSK-ST140 | Standing Desk 140cm | 4 | 1990.00 | 7960.00",
    "",
    "Subtotal: 12960.00",
    "Tax: 0.00",
    "Total: 12960.00",
  ],
  "invoice_INV1028.pdf": [
    "BORNEO PRINT & PAPER",
    "Lot 12, Jalan Satok, 93400 Kuching, Sarawak",
    "",
    "Invoice Number: INV-1028",
    "PO Number: PO-5005",
    "Invoice Date: 2026-08-26",
    "Due Date: 2026-09-25",
    "Payment Terms: Net 30",
    "Vendor Tax ID: 201805556677",
    "Currency: MYR",
    "",
    "Line Items:",
    "ITEM| PP-A4C | A4 Premium Paper Carton | 40 | 88.00 | 3520.00",
    "ITEM| TN-BLKH | Toner Black High-Yield | 12 | 320.00 | 3840.00",
    "ITEM| ST-HD01 | Stapler Heavy Duty | 6 | 55.00 | 330.00",
    "",
    "Subtotal: 7690.00",
    "Tax: 0.00",
    "Total: 7690.00",
  ],
  "invoice_INV1029.pdf": [
    "SELAT LOGISTICS SDN BHD",
    "Wisma Selat, 87000 Labuan F.T.",
    "",
    "Invoice Number: INV-1029",
    "PO Number: PO-5006",
    "Invoice Date: 2026-08-26",
    "Due Date: 2026-09-25",
    "Payment Terms: Net 30",
    "Vendor Tax ID: 201905558899",
    "Currency: MYR",
    "",
    "Line Items:",
    "ITEM| FRT-KULSIN | Freight Charge KUL-SIN | 1 | 4200.00 | 4200.00",
    "",
    "Subtotal: 4200.00",
    "Tax: 252.00",
    "Total: 4452.00",
  ],
};

for (const [name, lines] of Object.entries(samples)) {
  writeFileSync(resolve(outDir, name), makePdf(lines));
  console.log(`wrote ${name}`);
}

// Genuinely corrupted PDF — extraction fails, retry is honest about it too.
const corrupt = Buffer.concat([
  Buffer.from("%PDF-1.7\n", "latin1"),
  Buffer.from("%\xE2\xE3\xCF\xD3\n"),
  randomBytes(4096),
  Buffer.from("truncated"),
]);
writeFileSync(resolve(outDir, "invoice_INV1053.pdf"), corrupt);
console.log("wrote invoice_INV1053.pdf (corrupted bytes)");
