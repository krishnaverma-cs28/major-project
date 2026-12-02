"""
Patch index.html form by line numbers - replace the entire form-grid section
"""
with open("index.html", "r", encoding="utf-8") as f:
    lines = f.readlines()

# Find the form-grid start and find the submit action div end
start_line = None
end_line = None

for i, line in enumerate(lines):
    if '<!-- Card 0: Produce Identity' in line or ('form-grid' in line and 'div class="form-grid"' in line):
        if start_line is None:
            start_line = i
    if '<!-- Submit Action -->' in line:
        end_line = i
        break

print(f"Form grid starts at line {start_line + 1}")
print(f"Submit Action starts at line {end_line + 1}")
print(f"Lines to replace: {start_line + 1} to {end_line}")

# Check what's around those lines
print("Context start:", lines[start_line].strip())
print("Context before submit:", lines[end_line - 2].strip())

NEW_FORM_BLOCK = """          <div class="form-grid">

            <!-- Card 1: WHERE IT WAS FARMED (REQUIRED) -->
            <div class="form-facility-card" style="border: 1px solid rgba(16, 185, 129, 0.45); background: rgba(16, 185, 129, 0.04);">
              <div class="facility-card-header">
                <span class="facility-step-pill" style="background: rgba(16, 185, 129, 0.25); color: var(--emerald-400); border: 1px solid var(--emerald-400); font-weight: 700;">Required</span>
                <h3>Where It Was Farmed</h3>
              </div>
              <p class="facility-card-desc">The farm, greenhouse, or orchard where this produce was grown. <strong>Farm Name and Location are required.</strong></p>

              <div class="form-group">
                <label class="form-label" for="form-farm">Farm Name <span style="color: var(--emerald-400); font-weight: 700;">* Required</span></label>
                <input type="text" class="form-control" id="form-farm" required placeholder="e.g. Sunny Brook Organic Terraces">
              </div>

              <div class="form-group">
                <label class="form-label" for="form-location">Farm Location <span style="color: var(--emerald-400); font-weight: 700;">* Required</span></label>
                <input type="text" class="form-control" id="form-location" required placeholder="e.g. Devon Organic Valley, UK">
              </div>

              <div class="form-group">
                <label class="form-label" for="form-farmer">Farmer Name <span style="color: var(--text-muted); font-size: 0.78rem; font-weight: normal;">(Optional)</span></label>
                <input type="text" class="form-control" id="form-farmer" placeholder="e.g. Arthur Pendelton">
              </div>

              <div class="form-group">
                <label class="form-label" for="form-harvest-date">Harvest Date <span style="color: var(--text-muted); font-size: 0.78rem; font-weight: normal;">(Optional)</span></label>
                <input type="date" class="form-control" id="form-harvest-date">
              </div>
            </div>

            <!-- Card 2: PRODUCE & STORE DETAILS (OPTIONAL) -->
            <div class="form-facility-card">
              <div class="facility-card-header">
                <span class="facility-step-pill">Optional</span>
                <h3>Produce &amp; Market Store Details</h3>
              </div>
              <p class="facility-card-desc">Additional produce info and the retail store where the QR is scanned. All fields optional.</p>

              <div class="form-group">
                <label class="form-label" for="form-name">Produce Name <span style="color: var(--text-muted); font-size: 0.78rem; font-weight: normal;">(Optional)</span></label>
                <input type="text" class="form-control" id="form-name" placeholder="e.g. Heirloom Cherry Tomatoes">
              </div>

              <div class="form-group">
                <label class="form-label" for="form-variety">Variety <span style="color: var(--text-muted); font-size: 0.78rem; font-weight: normal;">(Optional)</span></label>
                <input type="text" class="form-control" id="form-variety" placeholder="e.g. Sweet SunGold Vine-Ripened">
              </div>

              <div class="form-group">
                <label class="form-label" for="form-category">Category <span style="color: var(--text-muted); font-size: 0.78rem; font-weight: normal;">(Optional)</span></label>
                <select class="form-control" id="form-category">
                  <option value="Vine Vegetable" selected>Vine Vegetable</option>
                  <option value="Tropical Fruit">Tropical Fruit</option>
                  <option value="Leafy Greens">Leafy Greens</option>
                  <option value="Fresh Berries">Fresh Berries</option>
                  <option value="Root Vegetable">Root Vegetable</option>
                  <option value="Orchard Fruit">Orchard Fruit</option>
                </select>
              </div>

              <div class="form-group">
                <label class="form-label" for="form-image-preset">Produce Image <span style="color: var(--text-muted); font-size: 0.78rem; font-weight: normal;">(Optional)</span></label>
                <select class="form-control" id="form-image-preset">
                  <option value="assets/images/strawberry.jpg" selected>Fresh Vine Fruit / Berries</option>
                  <option value="assets/images/mango.jpg">Mango Crate</option>
                  <option value="assets/images/lettuce.jpg">Hydroponic Butterhead</option>
                  <option value="assets/images/avocado.jpg">Heritage Orchard Fruit</option>
                </select>
              </div>

              <div class="form-group">
                <label class="form-label" for="form-store-name">Store Name <span style="color: var(--text-muted); font-size: 0.78rem; font-weight: normal;">(Optional)</span></label>
                <input type="text" class="form-control" id="form-store-name" placeholder="e.g. Artisan Fresh Organic Supermarket">
              </div>

              <div class="form-group">
                <label class="form-label" for="form-store-loc">Store Location <span style="color: var(--text-muted); font-size: 0.78rem; font-weight: normal;">(Optional)</span></label>
                <input type="text" class="form-control" id="form-store-loc" placeholder="e.g. Kensington High Street, London">
              </div>
            </div>

            <!-- Submit Action -->
"""

# Replace lines from start_line to end_line (exclusive — keep submit action line)
new_lines = lines[:start_line] + [NEW_FORM_BLOCK] + lines[end_line:]

with open("index.html", "w", encoding="utf-8") as f:
    f.writelines(new_lines)

print("Done. Verifying IDs...")
with open("index.html", "r", encoding="utf-8") as f:
    content = f.read()

ids_present = ["form-farm", "form-location", "form-farmer", "form-harvest-date",
               "form-name", "form-variety", "form-category", "form-image-preset",
               "form-store-name", "form-store-loc"]
ids_absent = ["form-packhouse-name", "form-cold-hub-name", "form-transit-carrier",
              "form-brix", "form-soil", "form-packhouse-operator", "form-cold-hub-operator",
              "form-transit-operator", "form-store-operator", "form-store-shelf",
              "form-farmer-quote"]

for id_ in ids_present:
    print(f"  PRESENT  id={id_}: {id_ in content}")
print()
for id_ in ids_absent:
    print(f"  ABSENT   id={id_}: {id_ not in content}  (in file={id_ in content})")
