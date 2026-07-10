#!/usr/bin/env python3
"""
Local API test script for mabati-roofing tRPC endpoints.
Tests all public and verifies responses are not 500.
"""
import json
import urllib.request
import urllib.parse
import sys

BASE = "http://localhost:3000/api/trpc"

def trpc_get(procedure, input_data=None):
    url = f"{BASE}/{procedure}"
    if input_data is not None:
        params = urllib.parse.urlencode({"input": json.dumps(input_data)})
        url = f"{url}?{params}"
    try:
        with urllib.request.urlopen(url, timeout=15) as resp:
            body = json.loads(resp.read())
            # tRPC response: body.result.data (may be superjson wrapped)
            data = body.get("result", {}).get("data", {})
            # superjson wraps in {"json": ..., "meta": ...}
            if isinstance(data, dict) and "json" in data:
                data = data["json"]
            return True, data, resp.status
    except urllib.error.HTTPError as e:
        return False, str(e), e.code
    except Exception as e:
        return False, str(e), 0

def trpc_post(procedure, input_data):
    url = f"{BASE}/{procedure}"
    payload = json.dumps({"0": {"json": input_data}}).encode()
    req = urllib.request.Request(url, data=payload, method="POST",
                                  headers={"Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=15) as resp:
            body = json.loads(resp.read())
            data = body[0].get("result", {}).get("data", {})
            if isinstance(data, dict) and "json" in data:
                data = data["json"]
            return True, data, resp.status
    except urllib.error.HTTPError as e:
        body = e.read().decode()
        return False, body, e.code
    except Exception as e:
        return False, str(e), 0

tests = [
    ("GET", "products.list",        None),
    ("GET", "products.list",        {"featured": True}),
    ("GET", "products.list",        {"search": "iron"}),
    ("GET", "categories.list",      None),
    ("GET", "services.list",        None),
    ("GET", "services.list",        {"featured": True}),
    ("GET", "blog.list",            None),
    ("GET", "blog.list",            {"featured": True}),
    ("GET", "gallery.list",         None),
    ("GET", "gallery.list",         {"featured": True}),
    ("GET", "testimonials.list",    None),
    ("GET", "settings.list",        None),
    ("GET", "search.all",           {"q": "iron"}),
    ("GET", "auth.me",              None),
]

all_passed = True
print(f"{'ENDPOINT':<45} {'STATUS':<8} {'RESULT'}")
print("-" * 80)
for method, proc, inp in tests:
    ok, data, status = trpc_get(proc, inp)
    label = f"{proc}" + (f"({inp})" if inp else "")
    if ok:
        # Summarize data
        if isinstance(data, list):
            summary = f"list[{len(data)}]"
        elif isinstance(data, dict) and "items" in data:
            summary = f"items={data.get('total', len(data['items']))}"
        elif isinstance(data, dict) and "products" in data:
            summary = f"products={len(data['products'])}, posts={len(data['posts'])}"
        else:
            summary = str(data)[:60]
        print(f"  OK  {label:<41} {status:<8} {summary}")
    else:
        print(f"FAIL  {label:<41} {status:<8} {str(data)[:60]}")
        all_passed = False

# Test POST: submit quote
print()
print("Testing POST endpoints...")
ok, data, status = trpc_post("quotes.submit", {
    "customerName": "Test User",
    "customerPhone": "+254700000000",
    "projectDetails": "Test quote submission"
})
label = "quotes.submit"
if ok:
    print(f"  OK  {label:<41} {status:<8} {data}")
else:
    print(f"FAIL  {label:<41} {status:<8} {str(data)[:80]}")
    all_passed = False

# Test POST: submit contact inquiry
ok, data, status = trpc_post("inquiries.submit", {
    "name": "Test User",
    "message": "This is a test inquiry message with enough characters"
})
label = "inquiries.submit"
if ok:
    print(f"  OK  {label:<41} {status:<8} {data}")
else:
    print(f"FAIL  {label:<41} {status:<8} {str(data)[:80]}")
    all_passed = False

print()
if all_passed:
    print("✅ All API tests PASSED")
    sys.exit(0)
else:
    print("❌ Some API tests FAILED")
    sys.exit(1)
