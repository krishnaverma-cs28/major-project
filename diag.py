"""
Diagnose remaining issues in app.js
"""
with open("js/app.js", "r", encoding="utf-8") as f:
    js = f.read()
    lines = js.splitlines()

# Find form-packhouse-name references
print("=== form-packhouse-name occurrences ===")
for i, line in enumerate(lines):
    if "form-packhouse-name" in line or "form-cold-hub-name" in line or "form-transit-carrier" in line:
        print(f"  L{i+1}: {line.strip()[:100]}")

print("\n=== temperatureThreshold in label ===")
for i, line in enumerate(lines):
    if "temperatureThreshold" in line and "label" in line.lower():
        print(f"  L{i+1}: {line.strip()[:100]}")

print("\n=== All temperatureThreshold refs ===")
for i, line in enumerate(lines):
    if "temperatureThreshold" in line:
        print(f"  L{i+1}: {line.strip()[:100]}")

print("\n=== label-temp-range refs ===")
for i, line in enumerate(lines):
    if "label-temp-range" in line:
        print(f"  L{i+1}: {line.strip()[:100]}")

print("\n=== autofill block around form-packhouse-name ===")
for i, line in enumerate(lines):
    if "form-packhouse-name" in line:
        start = max(0, i-3)
        end = min(len(lines), i+3)
        for j in range(start, end):
            print(f"  L{j+1}: {lines[j]}")
        break
