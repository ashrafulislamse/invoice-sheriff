#!/usr/bin/env bash
# End-to-end API smoke suite for Invoice Sheriff (run against a FRESH backend).
# Usage: bash scripts/smoke-test.sh [base_url]
set -u
BASE="${1:-http://127.0.0.1:8080}"
PASS=0; FAIL=0
ok()   { PASS=$((PASS+1)); echo "PASS  $1"; }
bad()  { FAIL=$((FAIL+1)); echo "FAIL  $1"; }
check(){ if [ "$1" = "$2" ]; then ok "$3"; else bad "$3 (expected: $2, got: $1)"; fi; }
check_ge(){ if [ "$1" -ge "$2" ]; then ok "$3"; else bad "$3 (expected: >= $2, got: $1)"; fi; }
py() { python -c "$1" 2>/dev/null; }

wait_terminal() { # id -> echoes terminal status (curl-based: local python
  # urllib fails TLS verification against workers.dev on some Windows setups)
  for _ in $(seq 1 60); do
    st=$(curl -s -m 6 -H "Authorization: Bearer $TOKEN" "$BASE/api/invoices/$1/state" \
         | py "import sys,json;print(json.load(sys.stdin).get('status',''))" 2>/dev/null)
    case "$st" in
      completed|mismatch|missing_po|pending_approval|processing_error) echo "$st"; return ;;
    esac
    sleep 1
  done
  echo TIMEOUT
}

echo "== 1. health =="
H=$(curl -s "$BASE/api/health")
check "$(echo "$H" | py "import sys,json;print(json.load(sys.stdin)['status'])")" "ok" "health endpoint ok"
check "$(echo "$H" | py "import sys,json;print(json.load(sys.stdin)['mode']['agentActive'])")" "True" "AI agent framework active"

echo "== 2. auth guard =="
C=$(curl -s -o /dev/null -w "%{http_code}" "$BASE/api/invoices")
check "$C" "401" "invoices list without token -> 401"

echo "== 3. signin =="
R=$(curl -s -X POST "$BASE/api/auth/signin" -H "Content-Type: application/json" -d '{"email":"ashraful.islam@invoicesheriff.io","password":"wrong-password"}')
check "$(echo "$R" | py "import sys,json;print(json.load(sys.stdin)['ok'])")" "False" "bad password rejected"
R=$(curl -s -X POST "$BASE/api/auth/signin" -H "Content-Type: application/json" -d '{"email":"ashraful.islam@invoicesheriff.io","password":"Sheriff2026!"}')
TOKEN=$(echo "$R" | py "import sys,json;print(json.load(sys.stdin).get('token',''))")
[ -n "$TOKEN" ] && ok "signin returns bearer token" || bad "signin token missing"

echo "== 4. seeded data =="
N=$(curl -s -H "Authorization: Bearer $TOKEN" "$BASE/api/invoices" | py "import sys,json;print(len(json.load(sys.stdin)))")
# The upload pipeline auto-numbers non-demo PDFs from a live counter
# (nextInvoiceNumber=1060), so the total grows by one per real upload.
# Assert the seed floor instead of an exact total.
check_ge "$N" "24" "seed invoices loaded (>= 24, got: $N)"
C=$(curl -s -H "Authorization: Bearer $TOKEN" "$BASE/api/bootstrap" | py "import sys,json;print(len(json.load(sys.stdin)['invoices']))")
check_ge "$C" "24" "bootstrap returns seed invoices (>= 24, got: $C)"
S=$(curl -s -H "Authorization: Bearer $TOKEN" "$BASE/api/bootstrap" | py "import sys,json;nums={i['invoiceNumber'] for i in json.load(sys.stdin)['invoices']};print(all(x in nums for x in ('INV-1001','INV-1018','INV-1022','INV-1025','INV-1047','INV-1053')))")
check "$S" "True" "key seed journeys present"

echo "== 5. upload journeys (real PDFs) =="
for pair in "INV-1022:invoice_INV1022.pdf:completed" "INV-1023:invoice_INV1023.pdf:mismatch" "INV-1047:invoice_INV1047.pdf:missing_po" "INV-1053:invoice_INV1053.pdf:processing_error"; do
  id="${pair%%:*}"; rest="${pair#*:}"; file="${rest%%:*}"; expect="${rest##*:}"
  R=$(curl -s -X POST "$BASE/api/invoices/upload" -H "Authorization: Bearer $TOKEN" \
       -F "file=@public/samples/$file;type=application/pdf")
  up_id=$(echo "$R" | py "import sys,json;print(json.load(sys.stdin).get('id',''))")
  [ "$up_id" = "$id" ] && ok "$file uploaded -> $up_id" || { bad "$file upload failed: $R"; continue; }
  st=$(wait_terminal "$id")
  check "$st" "$expect" "$file pipeline outcome ($st)"
done
E=$(curl -s -H "Authorization: Bearer $TOKEN" "$BASE/api/invoices/INV-1053/state" | py "import sys,json;print((json.load(sys.stdin).get('error') or {}).get('code',''))")
check "$E" "PROC-500" "INV-1053 carries PROC-500 error"
D=$(curl -s -H "Authorization: Bearer $TOKEN" "$BASE/api/invoices/INV-1023/state" | py "import sys,json;d=json.load(sys.stdin);print(d['discrepancies'][0]['type'] if d.get('discrepancies') else '')")
check "$D" "price" "INV-1023 discrepancy type is price"
S=$(curl -s -H "Authorization: Bearer $TOKEN" "$BASE/api/invoices/INV-1023/state" | py "import sys,json;d=json.load(sys.stdin);print(d['discrepancies'][0]['severity'] if d.get('discrepancies') else '')")
check "$S" "high" "INV-1023 price discrepancy severity high"
CF=$(curl -s -H "Authorization: Bearer $TOKEN" "$BASE/api/invoices/INV-1023/state" | py "import sys,json;print(json.load(sys.stdin).get('confidenceScore') or '')")
py "import sys;sys.exit(0 if 0 < float('$CF') < 100 else 1)" && ok "INV-1023 confidence computed ($CF)" || bad "INV-1023 confidence: $CF"
PO=$(curl -s -H "Authorization: Bearer $TOKEN" "$BASE/api/invoices/INV-1047/state" | py "import sys,json;d=json.load(sys.stdin);ds=d.get('discrepancies') or [];print(ds[0]['type'] if ds else '')")
check "$PO" "missing_po" "INV-1047 flags missing_po"

echo "== 6. approvals =="
R=$(curl -s -X POST "$BASE/api/approvals/INV-1023/approve" -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{"comment":"Vendor confirmed the revised price."}')
check "$(echo "$R" | py "import sys,json;print(json.load(sys.stdin).get('status',''))")" "approved" "INV-1023 approve with comment"
R=$(curl -s -X POST "$BASE/api/approvals/INV-1047/reject" -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{"comment":"PO was never issued."}')
check "$(echo "$R" | py "import sys,json;print(json.load(sys.stdin).get('status',''))")" "rejected" "INV-1047 reject with comment"
A=$(curl -s -H "Authorization: Bearer $TOKEN" "$BASE/api/invoices/INV-1023/activity" | py "import sys,json;print(len(json.load(sys.stdin)))")
py "import sys;sys.exit(0 if int('$A')>=4 else 1)" && ok "INV-1023 activity trail recorded ($A events)" || bad "INV-1023 activity: $A"

echo "== 7. audit + notifications =="
A=$(curl -s -H "Authorization: Bearer $TOKEN" "$BASE/api/audit-events" | py "import sys,json;print(len(json.load(sys.stdin)))")
py "import sys;sys.exit(0 if int('$A')>=25 else 1)" && ok "audit trail populated ($A events)" || bad "audit events: $A"
NT=$(curl -s -H "Authorization: Bearer $TOKEN" "$BASE/api/notifications" | py "import sys,json;print(len(json.load(sys.stdin)))")
py "import sys;sys.exit(0 if int('$NT')>=10 else 1)" && ok "notifications populated ($NT)" || bad "notifications: $NT"

echo "== 8. retry =="
R=$(curl -s -X POST "$BASE/api/invoices/INV-1053/retry" -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '')
check "$(echo "$R" | py "import sys,json;print(json.load(sys.stdin).get('status',''))")" "processing" "retry resets failed invoice to processing"
st=$(wait_terminal "INV-1053")
check "$st" "processing_error" "corrupt PDF still fails on retry (real failure)"

echo "== 9. signup -> signin -> signout =="
TESTEMAIL="smoke-$(date +%s)@invoicesheriff.io"
R=$(curl -s -X POST "$BASE/api/auth/signup" -H "Content-Type: application/json" -d "{\"email\":\"$TESTEMAIL\",\"password\":\"TestPass123!\",\"name\":\"Test User\"}")
check "$(echo "$R" | py "import sys,json;print(json.load(sys.stdin)['ok'])")" "True" "signup creates account"
R=$(curl -s -X POST "$BASE/api/auth/signin" -H "Content-Type: application/json" -d "{\"email\":\"$TESTEMAIL\",\"password\":\"TestPass123!\"}")
T2=$(echo "$R" | py "import sys,json;print(json.load(sys.stdin).get('token',''))")
[ -n "$T2" ] && ok "new account can sign in" || bad "new account signin failed"
C=$(curl -s -o /dev/null -w "%{http_code}" -H "Authorization: Bearer $T2" "$BASE/api/invoices")
check "$C" "200" "new account can list invoices"
C=$(curl -s -o /dev/null -w "%{http_code}" -X POST "$BASE/api/auth/signout" -H "Authorization: Bearer $T2" -H "Content-Type: application/json" -d '')
check "$C" "200" "signout ok"
C=$(curl -s -o /dev/null -w "%{http_code}" -H "Authorization: Bearer $T2" "$BASE/api/invoices")
check "$C" "401" "token invalidated after signout"

echo "== 10. demo session =="
T3=$(curl -s -X POST "$BASE/api/auth/demo" -H "Content-Type: application/json" -d '' | py "import sys,json;print(json.load(sys.stdin).get('token',''))")
[ -n "$T3" ] && ok "continue-as-demo creates backend session" || bad "demo session failed"

echo ""
echo "RESULT: $PASS passed, $FAIL failed"
[ "$FAIL" = "0" ]
