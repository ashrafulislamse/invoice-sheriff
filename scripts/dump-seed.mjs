/**
 * Dumps the frontend mock data to backend/app/seed_data.json so the real
 * backend (Firestore) serves the same demo universe the frontend mocked.
 *
 * Purchase orders are derived from each invoice's PO line-item data — the
 * sample PDFs then reproduce the demo outcomes against REAL data (INV-1022
 * matches PO-5002; INV-1023's inflated price mismatches PO-5001; INV-1047
 * references a PO that does not exist).
 *
 * Run: npx tsx scripts/dump-seed.mjs
 */
import { writeFileSync, mkdirSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

const { sortedMockInvoices } = await import("../src/mock-data/invoices.ts");
const { mockAuditEvents } = await import("../src/mock-data/audit.ts");
const { mockNotifications } = await import("../src/mock-data/notifications.ts");
const { mockUsers, mockTeams } = await import("../src/mock-data/users.ts");
const { mockIntegrations } = await import("../src/mock-data/integrations.ts");
const { mockSystemSettings, mockUserPreferences } = await import("../src/mock-data/settings.ts");

const invoices = JSON.parse(JSON.stringify(sortedMockInvoices));

// Strip demo-only fields the backend doesn't own.
for (const inv of invoices) {
  delete inv.pdfUri;
}

const purchaseOrders = [];
const seenPo = new Set();
for (const inv of invoices) {
  if (!inv.poNumber || seenPo.has(inv.poNumber)) continue;
  const lineItems = (inv.lineItems || [])
    .filter((li) => li.poQuantity > 0 && li.poUnitPrice > 0)
    .map((li) => ({
      description: li.description,
      itemCode: li.itemCode,
      quantity: li.poQuantity,
      unitPrice: li.poUnitPrice,
    }));
  if (!lineItems.length) continue;
  seenPo.add(inv.poNumber);
  purchaseOrders.push({
    poNumber: inv.poNumber,
    vendor: inv.vendor,
    status: "open",
    issuedDate: inv.invoiceDate,
    lineItems,
    totalAmount: lineItems.reduce((sum, li) => sum + li.quantity * li.unitPrice, 0),
  });
}

const seed = {
  invoices,
  purchaseOrders,
  auditEvents: JSON.parse(JSON.stringify(mockAuditEvents)),
  notifications: JSON.parse(JSON.stringify(mockNotifications)),
  users: JSON.parse(JSON.stringify(mockUsers)),
  teams: JSON.parse(JSON.stringify(mockTeams)),
  integrations: JSON.parse(JSON.stringify(mockIntegrations)),
  settings: JSON.parse(JSON.stringify(mockSystemSettings)),
  preferences: JSON.parse(JSON.stringify(mockUserPreferences)),
};

const out = resolve(root, "backend/app/seed_data.json");
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, JSON.stringify(seed, null, 2));

console.log(
  `seed_data.json written: ${invoices.length} invoices, ${purchaseOrders.length} POs, ` +
    `${seed.auditEvents.length} audit events, ${seed.users.length} users, ${seed.teams.length} teams`
);
