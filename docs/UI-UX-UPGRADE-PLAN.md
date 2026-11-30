# Invoice Sheriff — UI/UX & Functionality Upgrade Plan (v2.0)

**Status:** Master plan · **Date:** 30 Nov 2026
**Prepared from:** 4 parallel research/audit agents (design research, feature benchmark, functionality audit, design-system audit) + live-site verification.

**Context:** The app runs in real API mode (`apiEnabled = true`). The navy/brass redesign landed on the home screens, but **~190 old-blue class occurrences remain across 38 files**, several settings are saved-but-never-enforced, and a few features are honest-to-goodness stubs (PDF download, integrations copy). This document is the single source of truth for finishing the job.

---

## 0. Executive summary

| Area | Finding | Verdict |
|---|---|---|
| Design consistency | 38 files still on old blue; primary button still `bg-blue-600`; focus rings blue; 6 token shades used but undefined (render as no-ops) | Restyle sweep required |
| Premium feel | Status-pill overuse, no skeletons wired, hero band duplicates context, AI verdict lacks provenance/evidence pattern | 15-point checklist (§3) |
| Functions | **28 incomplete functions** catalogued (§4) — headline: PDF download endpoint missing although PDFs sit in R2 | 10 quick wins (§5) |
| Product gaps vs AP market | No vendor master, no duplicate detection, no multi-step approvals, no bulk actions | v2.0 feature list (§6) |

**Three releases:** R1 "Quiet chrome" (consistency + quick wins) → R2 "Verification experience" (diff view, verdict card, agent trace) → R3 "Controls" (duplicates, anomalies, vendor master, approval chains).

---

## 1. Design-system fixes (do first — everything else sits on this)

1. **No `--color-primary` exists.** Add semantic alias `--color-primary: var(--color-navy-800)` (+ hover/active) in `globals.css`; refactor `VARIANTS` in `ui/button.tsx` to consume it. Today primary = `bg-blue-600` while the sidebar CTA is brass — the same action renders two colors.
2. **Undefined shades silently no-op.** Scales define 50/100/200/500/600/700 only, but code uses `success-300/400`, `warning-400`, `danger-300/400` → stepper connectors, reports warning bars, dashboard errors segment, dropzone error border **don't render**. Add the shades or remap.
3. **Focus system is blue.** `:focus-visible` outline + `--shadow-focus` + all Input/Select/Checkbox/Toggle/SearchInput rings → move to brass-500/40 rings, navy-700 borders. Extract one shared `focusRing` string.
4. `::selection` and `.app-canvas` radial → navy tint (currently blue).
5. Badge/toast `info` tone: keep blue strictly for status semantics, or migrate info → purple (recommended).
6. Add `relative` to the two navy `Card`s that anchor `absolute` brass-rule/glow children (invoice verdict, processing) — currently anchored to the page.
7. **Contrast:** brass #c9962b on white ≈ 2.7:1 (fails). Two tokens: bright brass for navy surfaces (≈6.8:1), darkened brass `#8a6414` (≈5.4:1) for text/icons on light.
8. Verdict-card confidence text is dark-on-dark (`text-success-700` on navy-950) → light tones.

## 2. Inconsistency heat list (restyle file-by-file)

| File | Blue hits | Notes |
|---|---|---|
| `(app)/dashboard/page.tsx` | 17 | hero glow, View-all links, quick-action hovers, `bg-danger-400` no-op |
| `invoices/invoice-table.tsx` | 9 | file chip, links (missing `.doc-id`), chevron hover |
| `audit-log/audit-activity-table.tsx` | 9 | AI-actor chip, invoice cells (missing `.doc-id`) |
| `layout/sidebar.tsx` | 8 | on-navy tints — normalize to white opacities |
| `auth/auth-brand-panel.tsx` | 8 | hardcoded inline gradients; no-op success-300/400 |
| `(app)/upload/page.tsx` | 7 | step chips, demo-file selected state → navy/brass |
| `invoices/[id]/page.tsx` | 7 | processing banner, "Decision needed" card, blockquote |
| `login/page.tsx` | 6 | links; h1 lacks `.display-font` |
| `settings/settings-view.tsx` | 6 | slider accent, billing pill, active nav |
| `ui/dropzone.tsx` | 5 | drag state; `border-danger-400` no-op |
| `notifications/page.tsx` | 5 | unread tint/dot → brass |
| `ui/stepper.tsx` | 4 | active step; `bg-success-400` connector no-op |
| `ui/button.tsx`, `ui/badge.tsx`, `reports/page.tsx`, `invoices/[id]/approval/page.tsx` | 4 each | primary variant; info tone; KPI bars; request-changes panel |
| toggle, checkbox, signup, processing, integrations | 3 each | |
| toast, timeline, tabs, select, search-input, input, empty-state, avatar, approval-actions, globals.css, users-teams, approvals | 2 each | |
| table-pagination, table, progress-bar, breadcrumbs, logo | 1 each | |

Typography: `.doc-id` on **all** invoice/PO numbers (tables, approvals, audit, summary); `.data-num` on all amount columns (33 bare `tabular-nums` today); `.display-font` on auth h1s; Space Grotesk stays on brand moments (login, hero, logo) — Inter for app chrome per research.

## 3. Premium-feel checklist (from Stripe/Linear/Mercury/Ramp/Brex/Digits/Vic.ai research)

Top 15, ordered by impact/effort:

1. **Replace table status pills with quiet status** — 6px dot + normal-ink label in tables; tinted pills only in detail headers/approvals. (Biggest de-noising move.)
2. **`tabular-nums` right-aligned amounts, muted currency symbol** everywhere.
3. **Two brass tokens** (bright for navy, dark for light surfaces) — fixes WCAG fail.
4. **Inter in app chrome; Space Grotesk = brand voice only.**
5. **Microcopy specificity** — every state/error names object + next action ("Respond by Mar 3", not "Action required").
6. **Table density pass** — 13px text, 40px rows, sticky bordered header, bg-only hover, sortable columns, hover-revealed row actions.
7. **Empty states** — one sentence + one action; filter-empty gets "Clear filters" ghost link.
8. **Skeleton rules** — skeletons at final layout; money renders `—` during load; thin top progress bar on refresh; ban full-page spinners.
9. **Narrow the palette** — status colors only + ink ramp + single brass accent.
10. **Sidebar recedes** — muted nav text, keep navy; delete the dashboard hero band (duplicates page context, steals vertical space).
11. **Discrepancy view as diff** — PO value left, invoice right, amber left-border rows, ~~expected~~ → actual in mono, absolute + % deltas, click → highlight PDF region.
12. **AI verdict card v2** — sparkle provenance strip (model + timestamp + "verify before use"), 3-tier confidence (raw on hover), claim-level evidence links ("PO-5003 line 2"), always-visible Confirm/Override.
13. **Agent trace as Wise-style timeline** — completed ✓ + timestamp / pulsing current step with live detail / dimmed pending + ETA; `aria-live`.
14. **Dashboard = work queue** — "3 invoices need review" above charts; metrics with previous-period comparison + sparklines.
15. **⌘K command palette + j/k row nav** — cheapest perceived-speed multiplier.

## 4. Functionality audit — 28 incomplete functions

**Critical path (headline):**
- **PDF download**: `invoices/[id]/page.tsx:206` toasts "not available", but PDFs ARE in R2 (`storage.load_invoice_pdf`) — only `GET /api/invoices/{id}/pdf` is missing. Frontend: fetch-blob with Bearer header (no query-token needed), `URL.createObjectURL`. Seeded invoices have no `pdfUri` → disable button when absent.

**Quick wins (S):** stale "simulated" copy on integrations (backend IS real, service already calls it); stale "Demo figures" note on reports (stats ARE real); Reports KPI shows count labeled as value (`:187-197`); global 401 handling in `api.ts`; sign-in doesn't check `user.status` (deactivated users can log in, `main.py:168`); wire `itemsPerPage` preference (zero consumers, `invoice-table.tsx:78`); self-deactivation wire-through; header shows hardcoded `CURRENT_USER` instead of session (`header.tsx:92`); skeletons exist (`ui/skeleton.tsx`) but used **nowhere**; add catch+toast to all mutations (systemic — none handle `ApiError`).

**Medium (M):** dark theme (nothing applies `theme` preference); 2FA persistence (toast-only; users table shows the flag but nothing can change it); change-password modal is fake; session management card cosmetic; users: no edit/role-change/delete, invited users get **no passwordHash → can never sign in**; bulk actions absent (no checkboxes anywhere); no invoice delete/archive (`api.delete` doesn't exist); auto-logout preference unenforced (no idle timer); dropzone single-file only; reports week chart hardcodes August 2026 and breaks across months; format.ts hardcodes locale — currency/dateFormat preferences ignored.

**Large (L):** backend ignores the Settings store — confidence threshold from env var not the slider; duplicateDetection/autoVerify/autoArchive settings are no-ops; password-reset email (MailChannels/Resend).

**Dead code:** `POST /api/invoices/{id}/advance`, `GET /api/invoices/{id}/activity` (no frontend consumer); "Muted" badge (flag always false); `isSimulated` in api.ts; "Manage Billing"/"Talk to Sales" toast-only; language select (no i18n). Also: D1 sessions have no TTL; CORS `allow_origins=["*"]`.

## 5. R1 scope — "Quiet chrome" (recommended first release) — ✅ SHIPPED 30 Nov 2026

1. Design-system fixes (§1) + button variant + focus rings
2. Blue→navy/brass sweep across the 38-file heat list (§2)
3. Typography utilities pass (`.doc-id`, `.data-num`, `.display-font`)
4. All 10 quick wins from §4, **starting with PDF download**
5. Status-pill → quiet-status in tables; empty states; skeletons on invoices/dashboard

## 6. R3 preview — v2.0 features (wow-per-effort order)

1. **Invoice PDF preview + download** (R1 actually) — then embed PDF iframe beside the verdict (Stampli-style workspace)
2. **Duplicate-invoice detection** — exact + fuzzy (vendor + normalized number + amount tolerance); planted catch in samples; zero AI calls
3. **Real reports from D1** — kill the last synthetic-figure note
4. **Anomaly flags on verdict card** — first-time vendor, amount > 3× vendor avg, weekend upload — deterministic SQL
5. **Confidence histogram + auto-approve threshold slider** (wires the dead settings for real)
6. **Vendor master + vendor analytics** (`vendors` table, `GROUP BY` dashboard)
7. **Multi-step approval chains with authority limits** (≥ RM X → two sequential approvers)
8. **Bulk actions + saved filters on approvals**
9. **Export-to-QBO CSV** — real artifact replaces the toggle wall on integrations
10. **⌘K command palette**

*Cut from v2.0:* multi-currency (display-only field at most), email intake (v2.1 — best Workers-native flex), real email delivery, TOTP, real OAuth integrations, payment execution.

**Through-line:** v1 proved the AI works; v2 proves the *controls* work — duplicates, anomalies, approval authority, audit-grade exports. That's what Ramp/Stampli/Tipalti actually sell, and it's almost entirely deterministic D1 logic.

## 7. Stub dispositions

| Stub | Verdict |
|---|---|
| PDF download | **Complete for real** (top priority) |
| Integrations page | Keep real endpoints; fix stale copy; add QBO CSV export later |
| Password reset (no email) | Keep honest — add visible "email disabled in demo" note |
| Dark theme | Finish (wire theme application) or remove the option — never tease |
| 2FA toggle | Persist flag to D1; label "enforced at login (not in demo build)" |
| Reports "demo figures" note | Delete — stats are real |
| Profile deactivation copy | Make consistent with backend (it works) |
| Google sign-in | Keep as-is — correct graceful degradation; say so in demos |
