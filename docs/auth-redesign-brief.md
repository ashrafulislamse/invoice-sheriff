# Invoice Sheriff — Login/Sign-in UI-UX Upgrade Brief
**Date:** 2026-12-01 · **Scope:** Auth suite redesign (login first, then signup + forgot-password) · **Live at:** invoiceagent.ashrafulislam.dev/login (redirects from invoice.ashrafulislam.dev pending DNS propagation)

---

## 1. Verdict on the current login (screenshots taken: login-desktop.png, login-mobile.png)

The page is competent but generic — a standard 50/50 split with a static brand panel. Three structural problems, confirmed by three parallel research tracks:

1. **Wrong hierarchy for our audience.** The demo path ("Continue as Demo User" + a credentials-hint paragraph) is our *primary* audience's path — interviewers. Yet it's visually the weakest element, and the credential leak (`ashraful.islam@invoicesheriff.io / Sheriff2026!` printed as chips + pre-filled password in the client bundle) reads as dev scaffolding, not product.
2. **The brand panel is static and under-proven.** The one genuinely differentiating asset — the agent trace (extraction → PO match → auto-approve) — is frozen. Stripe/Mercury/Ramp-class pages animate exactly one proof object.
3. **Interaction polish is missing.** Zero transitions anywhere in the auth suite, inputs have no hover/disabled states, the focus system is split-brained (global brass outline vs weaker 30%-alpha input ring), and gray-400 helper text fails WCAG contrast (≈2.45:1) in six places.

---

## 2. Research findings (synthesized)

### A. What best-in-class peers do (20 products analyzed)

| Product | Login pattern | Steal this |
|---|---|---|
| **Linear** | Centered column on near-black, ONE accent (indigo Google), email→step-2, no password on first screen | Single-accent discipline; buttons as actions not links |
| **Vercel** | Card-less centered column; email-first; "Show other options" collapse; 0.09s micro-motion | **Motion budget: 90–150ms hover/focus, ≤300ms reveals, spinner delay 150ms + min 300ms display; opacity/transform only** |
| **Cursor** | WorkOS center card on dark; email compressed to one row; 4 providers max | Auth copy ties to what you're about to do ("setting up your environment") |
| **OpenAI/ChatGPT** | Email-first funnel; in-field loading indicator on submit | Loading state lives in the field, no layout shift |
| **Claude/Anthropic** | True split; context-aware microcopy above field ("Use the email the invitation was sent to") | One quiet line of context microcopy; consent inline not modal |
| **Perplexity** | No login page — modal over live product; radius-as-grammar (pills=press, 12px=surfaces); ONE teal voltage | Defer auth behind usable product; demo-first is premium |
| **Stripe** | Card on diagonal ribbon; forgot-password on the password-label line; remember-me checked by default; pale-disabled primary until valid | Ergonomics details; login gets its own focus styling |
| **Mercury** | Compact centered dialog; dark brand + light form; one indigo voltage per surface | Compliance microcopy as a design element under CTA |
| **Ramp** | Dark morphing-texture background, calm light pill form | Animate the background/panel, never the form (but skip WebGL — CF Workers budget) |
| **Retool** | 50/50 split; light headline 32px; FIRST FIELD PRE-FOCUSED; logo wall on brand side | Proof object on brand side = persuasion so form stays austere |
| **Supabase** | Dark split; ONE huge testimonial under a giant quotation mark | One proof object at maximum scale |
| **Pleo** | SSO-first for finance teams; friendly "Let's get into it"; SSO big buttons vs email as quiet text link | SSO/email asymmetry hierarchy |

**Aggregate data (166-155 login-page studies, 2025-26):** 95% offer Google; 45% split layout; 48% email-first; only 18% show password first (passwordless is now majority); 92% keep branding on auth (unbranded = phishing signal); median premium type = 32px headline / 13px body / 44px buttons; **0% of premium logins are dark overall — the form side stays light, brand mood lives on the panel.**

### B. Doctrine (NN/g, Baymard, WCAG, FIDO, OWASP — all sourced)

- **Login walls are hostile; delay sign-in; demo entry is a first-class route** (NN/g login-walls, Apple HIG). Our demo button must be promoted, not demoted.
- **Autofill is mandatory:** `autocomplete="username"` on email (not "email"), `current-password` on sign-in, stable ids, one real `<form>`, never `autocomplete="off"` (WCAG 3.3.8 treats blocking password managers as an accessibility failure).
- **Errors:** adjacent to source, red border+icon+text (never color alone), `role="alert"`, move focus to first error, no premature validation, no user-blaming language. OWASP finance exception: generic "email or password doesn't match" (enumeration resistance).
- **Every control ≥44px**; inputs 16px+ font; labels above fields; visible focus ≥3:1.
- **Trust cues: exactly 1–2 verifiable facts, near the credential area.** More than two seals measurably *lowers* completion. No fake padlock badges.
- **Passkeys:** 93% vs 63% success vs password+MFA, 8.5s vs 31.2s. Offer passkey autofill from the email field when we add it.

### C. Code audit findings (full report in appendix)

**Must-fix blockers before redesign:**
1. Pre-filled credentials + `DEMO_PASSWORD = "Sheriff2026!"` shipped in the client bundle (login/page.tsx:19,25-26) — remove prefill, print nothing in API mode
2. `continueAsDemo()` ignores failure and pushes /dashboard anyway → silent bounce-loop (login/page.tsx:58-63)
3. Forgot-password success card self-contradicts ("Reset link sent" + "no message was sent")
4. Password-strength checklist advertises 5 rules the backend doesn't enforce (only length≥8)
5. Six contrast failures at gray-400 (≈2.45:1)

**Structure to preserve (behavioral contract):** authService result shape `{ok,user?,error?}`, apiEnabled branches, demo QA trigger password `invalid-password`, Google GSI official-button constraint, routes + AuthGuard, remember-me→localStorage/sessionStorage semantics, the 14px text-xs floor (deliberate), AuthShell reuse.

**Duplication to extract:** EMAIL_PATTERN ×4, server-error banner JSX ×3, Google divider ×2, page header ×3, success card ×2 → shared `AuthHeader` / `AuthErrorBanner` / `AuthGoogleDivider` / `AuthSuccessCard`.

---

## 3. The design brief (what we're building)

> **A 60/40 split: light, label-correct form column with one brass CTA; navy panel running a self-animating CSS invoice-trace card as the only proof object; the demo entry promoted to a specific, one-click primary pill that names the persona and the payoff; motion capped at 150ms CSS transitions; everything else deleted.**

### Layout (desktop ≥1024px)
- **Navy panel (55–60% width):** wordmark → headline "Every invoice verified before a human sees it." (keep — plain-statement voice the data rewards) → **live CSS-animated trace card** (stepped highlight loops: Extracting → Matching PO → Auto-approved, ~6s cycle, CSS keyframes on opacity/transform only, `prefers-reduced-motion` freezes at final frame) → one trust line → nothing else. Remove the infra disclosure ("Live on Cloudflare…") to the page footer.
- **Form column (light, max-w ~400px, vertically centered):**
  1. h1 "Welcome back" (sentence case, 32px, weight ≤500 — Retool/Cursor register) + one subtitle line
  2. Email field (label above, 16px, `autocomplete="username"`, autofocus, `spellCheck=false autoCapitalize=none`)
  3. Password field (label row carries "Forgot password?" on the right — Stripe pattern; `autocomplete="current-password"`; 44px eye toggle)
  4. Remember-me row (checked by default; ≥44px hit area)
  5. **Primary: "Sign in"** — pale/disabled until valid, in-field-style loading with 150ms spinner delay + 400ms minimum display
  6. Hairline divider
  7. **Demo entry — elevated, specific, primary-adjacent:** "Step into the live demo" + one line underneath: "Opens a pre-seeded workspace — 13 invoices mid-verification. Nothing you do is saved." (names the payoff; honest limits stated once)
  8. Google SSO (if enabled) via official GSI, full-size, wrapped to match our radius/width around the iframe
  9. One muted line: "New to Invoice Sheriff? Create an account" · single 11px terms/privacy line
- **Tab order:** value statement → demo CTA → form fields → help links (matches reading order; WAI 2.4.3).

### Form ergonomics (the "smooth" layer)
- Inputs: 44px tall, 12px radius (one radius family for inputs+buttons), visible labels, hover border shift, disabled styling, focus ring = unified single token (brass, ≥3:1, no animated ring)
- Validation: validate-on-blur after first touch + always on submit; errors adjacent, `role="alert"`, icon+text+border (never color alone), focus moves to first invalid field
- Button press: `scale(0.98)` at 100ms; all transitions 90–150ms; one named easing
- **Delete entirely:** both credential-hint paragraphs, the demo-QA copy about `invalid-password`, "Welcome Back!" exclamation (→ "Welcome back"), "Signing in..." Title-Case drift (→ "Signing in…")
- Prefill: **email only** (demo persona), password field empty with working show/hide. In demo/mock builds the demo CTA makes credentials irrelevant; in API mode users type or use password managers.

### Mobile (<1024px)
- Panel collapses to a compact top band (wordmark + headline + trace card, panel ~40vh max or headline-only below `md`); form first in DOM order; single column; all targets ≥44px; no horizontal scroll at 320px.

### Motion budget (all CSS, zero JS, zero libraries)
- Trace card: CSS `@keyframes` stepped highlight, 6s loop, opacity+transform only
- Page reveal: single staggered fade-up (panel → card → form), 300ms total
- Micro: hover/focus 120ms; press 100ms; spinner per Vercel rule
- `prefers-reduced-motion: reduce` — trace card freezes at final "auto-approved" frame, reveals become opacity crossfade ≤150ms

### Copy deck (final)
| Slot | Copy |
|---|---|
| Panel headline | Every invoice verified before a human sees it. |
| Panel sub | An autonomous agent reads the PDF, matches every line against the purchase order, and auto-approves clean invoices. Only genuine discrepancies reach your approval queue. |
| Form h1 | Welcome back |
| Form sub | Sign in to continue to Invoice Sheriff |
| Demo CTA | Step into the live demo |
| Demo sub-line | Opens a pre-seeded workspace — invoices mid-verification. Nothing you do is saved. |
| Sign-in error | That email or password doesn't match an account. |
| Signup link | New to Invoice Sheriff? Create an account |
| Email label/placeholder | Email / you@company.com |
| Trust line (panel footer) | Real extraction + matching engine · Tamper-evident audit trail |

*(RM→$ fix in trace card: use USD.)*

---

## 4. Implementation plan

**Phase 0 — extract shared components (enabling refactor):**
`AuthHeader`, `AuthErrorBanner`, `AuthGoogleDivider`, `AuthSuccessCard`, shared EMAIL_PATTERN in `src/lib/validation.ts`. Add missing tokens: `--shadow-focus-ring`, motion tokens (`--dur-fast 120ms`, `--dur-reveal 300ms`, `--ease-out`), control-height token, muted-strong text token (≥4.5:1).

**Phase 1 — login page rebuild** (this brief §3), preserving the §2 behavioral contract. Files: `src/app/login/page.tsx`, `auth-shell.tsx`, `auth-brand-panel.tsx`, `ui/input.tsx`, `ui/button.tsx`, `ui/checkbox.tsx`, `globals.css` (append-only).

**Phase 2 — signup + forgot-password alignment** (same system: shared components, contrast sweep, copy systematization — one "sign in" casing, one email label, honest forgot-success states, strength checklist either enforced or relabeled).

**Phase 3 — verify:** screenshots at 1440 + 390, keyboard-only tab pass, reduced-motion check, contrast audit re-run, live deploy to CF Workers.

**Guardrails:** no new dependencies; no motion libraries; login page ships <100KB JS; static CSS animation only; slop-test gates (no invented metrics, no italic headers, no fake chrome, no colored accent bars on cards — user design law).

---

## Appendix — source index
- Peer research: live DOM reads of vercel.com/login, cursor.com, app.pleo.io/login, replit.com/login, claude.ai/login + captures from Screenrove (155 auth pages, Oct 2026), SaaS Boat, Studiohuncho Nov-2026 teardown, Perplexity DESIGN.md, Geist design docs, JoineryUI, ui taste measurements
- Doctrine: nngroup.com (login-walls, checklist-registration-login, placeholders, error-message-guidelines, response-times, password-creation, stop-password-masking, form white-space), baymard.com (simplifying-sign-in/up, password-requirements, perceived-security, field-width, site-seal-trust), web.dev sign-in-form-best-practices, developer.chrome.com autofill guidance, chromium password-form-styles, 1password.dev compatible-website-design, W3C design-system forms, WCAG 2.2 (2.4.3, 2.5.8, 3.3.1/3.3.3/3.3.8), webaim.org (Million 2025, label-name), Google identity branding guidelines + SIWG best practices, Apple HIG (Sign in with Apple, Managing accounts), FIDO Alliance passkey reports 2025-26, OWASP Authentication Cheat Sheet, growth.design Trello teardown
