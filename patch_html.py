"""
Patch index.html:
1. Simplify the register form title/subtitle
2. Replace cards 0, 2, 3, 4, 5 with 2 clean cards (keeping card 1 Farm as-is)
3. Fix the label modal: Storage → Status: Available in Store
"""

with open("index.html", "r", encoding="utf-8") as f:
    html = f.read()

# 1. Simplify the register section title
old_title = """        <div class="scanner-hero-titles" style="margin-bottom: 18px;">
          <h2>Register &amp; Mint In-Market Produce Batch</h2>
          <p>Enter where the produce was farmed. All other options across crop, packhouse, cold storage, transit, and store are <strong>optional</strong> and will auto-populate with verified defaults so in-store consumers scanning the QR code see the whole verified chain.</p>
        </div>"""
new_title = """        <div class="scanner-hero-titles" style="margin-bottom: 18px;">
          <h2>Register In-Market Produce</h2>
          <p>Enter where the produce was farmed — that is all that is required. Store details are <strong>optional</strong> and auto-fill with smart defaults.</p>
        </div>"""
html = html.replace(old_title, new_title)

# 2. Replace entire form-grid content (all cards) with the 2-card layout
old_form = """          <div class="form-grid">

            <!-- Card 0: Produce Identity & Specs (All Optional) -->
            <div class="form-facility-card">
              <div class="facility-card-header">
                <span class="facility-step-pill">Crop Identity</span>
                <h3>Produce &amp; Crop Information</h3>
              </div>
              <p class="facility-card-desc">Basic identification for the produce item sold on the store shelf. (Optional)</p>

              <div class="form-group">
                <label class="form-label" for="form-name">Produce Name <span style="color: var(--text-muted); font-size: 0.78rem; font-weight: normal;">(Optional)</span></label>
                <input type="text" class="form-control" id="form-name" placeholder="e.g. Heirloom Cherry Tomatoes">
              </div>

              <div class="form-group">
                <label class="form-label" for="form-variety">Variety / Cultivar <span style="color: var(--text-muted); font-size: 0.78rem; font-weight: normal;">(Optional)</span></label>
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
                <label class="form-label" for="form-image-preset">Produce Image Preset <span style="color: var(--text-muted); font-size: 0.78rem; font-weight: normal;">(Optional)</span></label>
                <select class="form-control" id="form-image-preset">
                  <option value="assets/images/strawberry.jpg" selected>Fresh Vine Fruit / Berries</option>
                  <option value="assets/images/mango.jpg">Mango Crate (Sunridge Farms)</option>
                  <option value="assets/images/lettuce.jpg">Hydroponic Butterhead (SkyHarvest)</option>
                  <option value="assets/images/avocado.jpg">Heritage Orchard Fruit</option>
                </select>
              </div>

              <div class="form-group">
                <label class="form-label" for="form-grade">Quality Grade <span style="color: var(--text-muted); font-size: 0.78rem; font-weight: normal;">(Optional)</span></label>
                <input type="text" class="form-control" id="form-grade" value="Grade A+ Certified Organic">
              </div>

              <div class="form-group">
                <label class="form-label" for="form-brix">Brix Sweetness Level (Sugar Content) <span style="color: var(--text-muted); font-size: 0.78rem; font-weight: normal;">(Optional)</span></label>
                <input type="text" class="form-control" id="form-brix" placeholder="e.g. 10.5° Bx">
              </div>

              <div class="form-group">
                <label class="form-label" for="form-soil">Cultivation Soil pH <span style="color: var(--text-muted); font-size: 0.78rem; font-weight: normal;">(Optional)</span></label>
                <input type="text" class="form-control" id="form-soil" placeholder="e.g. 6.5 (Loamy silt)">
              </div>

              <div class="form-group">
                <label class="form-label" for="form-farmer-quote">Farmer's Story / Harvesting Note <span style="color: var(--text-muted); font-size: 0.78rem; font-weight: normal;">(Optional)</span></label>
                <textarea class="form-control" id="form-farmer-quote" rows="2" placeholder="e.g. Harvested at first morning light when natural sweetness peaks."></textarea>
              </div>
            </div>

            <!-- Card 1: Facility 1 (WHERE IT WAS FARMED - REQUIRED SECTION) -->
            <div class="form-facility-card" style="border: 1px solid rgba(16, 185, 129, 0.45); background: rgba(16, 185, 129, 0.04);">
              <div class="facility-card-header">
                <span class="facility-step-pill" style="background: rgba(16, 185, 129, 0.25); color: var(--emerald-400); border: 1px solid var(--emerald-400); font-weight: 700;">REQUIRED SECTION</span>
                <h3>Where It Was Farmed (Origin &amp; Harvest)</h3>
              </div>
              <p class="facility-card-desc">The primary farm, greenhouse, or orchard where this crop was grown. <strong>Farm Name and Farm Location are required.</strong></p>

              <div class="form-group">
                <label class="form-label" for="form-farm">Farm / Orchard Facility Name <span style="color: var(--emerald-400); font-weight: 700;">* Required</span></label>
                <input type="text" class="form-control" id="form-farm" required placeholder="e.g. Sunny Brook Organic Terraces">
              </div>

              <div class="form-group">
                <label class="form-label" for="form-location">Farm Location (City / Region / Country) <span style="color: var(--emerald-400); font-weight: 700;">* Required</span></label>
                <input type="text" class="form-control" id="form-location" required placeholder="e.g. Devon Organic Valley, UK">
              </div>

              <div class="form-group">
                <label class="form-label" for="form-farmer">Lead Grower / Farmer Name <span style="color: var(--text-muted); font-size: 0.78rem; font-weight: normal;">(Optional)</span></label>
                <input type="text" class="form-control" id="form-farmer" placeholder="e.g. Arthur Pendelton">
              </div>

              <div class="form-group">
                <label class="form-label" for="form-harvest-date">Harvest Date <span style="color: var(--text-muted); font-size: 0.78rem; font-weight: normal;">(Optional)</span></label>
                <input type="date" class="form-control" id="form-harvest-date">
              </div>
            </div>

            <!-- Card 2: Facility 2 (Packhouse - Optional) -->
            <div class="form-facility-card">
              <div class="facility-card-header">
                <span class="facility-step-pill">Facility 2 of 5</span>
                <h3>Packhouse &amp; Processing Facility</h3>
              </div>
              <p class="facility-card-desc">Post-harvest washing, optical sorting, and eco-packaging facility. (Optional)</p>

              <div class="form-group">
                <label class="form-label" for="form-packhouse-name">Packhouse Facility Name <span style="color: var(--text-muted); font-size: 0.78rem; font-weight: normal;">(Optional)</span></label>
                <input type="text" class="form-control" id="form-packhouse-name" placeholder="e.g. Devon Central Agro-Processing Packhouse">
              </div>

              <div class="form-group">
                <label class="form-label" for="form-packhouse-loc">Packhouse Location <span style="color: var(--text-muted); font-size: 0.78rem; font-weight: normal;">(Optional)</span></label>
                <input type="text" class="form-control" id="form-packhouse-loc" placeholder="e.g. South West Logistics Hub, Devon, UK">
              </div>

              <div class="form-group">
                <label class="form-label" for="form-packhouse-operator">QA Lead / Safety Inspector <span style="color: var(--text-muted); font-size: 0.78rem; font-weight: normal;">(Optional)</span></label>
                <input type="text" class="form-control" id="form-packhouse-operator" placeholder="e.g. Dr. Eleanor Vance (Chief Food Safety Inspector)">
              </div>

              <div class="form-group">
                <label class="form-label" for="form-packhouse-notes">Sanitization &amp; Packaging Method <span style="color: var(--text-muted); font-size: 0.78rem; font-weight: normal;">(Optional)</span></label>
                <input type="text" class="form-control" id="form-packhouse-notes" placeholder="e.g. Ozonated micro-bubble wash, NIR optical defect grading &amp; honeycomb pulp punnets">
              </div>
            </div>

            <!-- Card 3: Facility 3 (Cold Storage Hub - Optional) -->
            <div class="form-facility-card">
              <div class="facility-card-header">
                <span class="facility-step-pill">Facility 3 of 5</span>
                <h3>Cold Storage &amp; Distribution Hub</h3>
              </div>
              <p class="facility-card-desc">Regional climate-controlled warehouse facility maintaining freshness lock. (Optional)</p>

              <div class="form-group">
                <label class="form-label" for="form-cold-hub-name">Cold Storage Facility Name <span style="color: var(--text-muted); font-size: 0.78rem; font-weight: normal;">(Optional)</span></label>
                <input type="text" class="form-control" id="form-cold-hub-name" placeholder="e.g. Apex Regional Cold Logistics Terminal #4">
              </div>

              <div class="form-group">
                <label class="form-label" for="form-cold-hub-loc">Cold Hub Location <span style="color: var(--text-muted); font-size: 0.78rem; font-weight: normal;">(Optional)</span></label>
                <input type="text" class="form-control" id="form-cold-hub-loc" placeholder="e.g. Bristol Inland Freight Hub, UK">
              </div>

              <div class="form-group">
                <label class="form-label" for="form-cold-hub-temp">Chamber Temperature (°C) <span style="color: var(--text-muted); font-size: 0.78rem; font-weight: normal;">(Optional)</span></label>
                <input type="text" class="form-control" id="form-cold-hub-temp" placeholder="e.g. 4.2°C (Optimal Cold Lock)">
              </div>

              <div class="form-group">
                <label class="form-label" for="form-cold-hub-operator">Hub Operator / Telemetry Node <span style="color: var(--text-muted); font-size: 0.78rem; font-weight: normal;">(Optional)</span></label>
                <input type="text" class="form-control" id="form-cold-hub-operator" placeholder="e.g. Automated Climate Gateway CH-88">
              </div>
            </div>

            <!-- Card 4: Facility 4 (Reefer Freight Transit - Optional) -->
            <div class="form-facility-card">
              <div class="facility-card-header">
                <span class="facility-step-pill">Facility 4 of 5</span>
                <h3>Refrigerated Freight &amp; Transit Carrier</h3>
              </div>
              <p class="facility-card-desc">Logistics fleet and transit corridor delivering produce to retailer. (Optional)</p>

              <div class="form-group">
                <label class="form-label" for="form-transit-carrier">Logistics Carrier &amp; Fleet Vehicle <span style="color: var(--text-muted); font-size: 0.78rem; font-weight: normal;">(Optional)</span></label>
                <input type="text" class="form-control" id="form-transit-carrier" placeholder="e.g. GreenLine Eco-Reefer Freight Van #VR-402">
              </div>

              <div class="form-group">
                <label class="form-label" for="form-transit-route">Transit Route / Corridor <span style="color: var(--text-muted); font-size: 0.78rem; font-weight: normal;">(Optional)</span></label>
                <input type="text" class="form-control" id="form-transit-route" placeholder="e.g. M4 Highway Corridor: Bristol to Central London">
              </div>

              <div class="form-group">
                <label class="form-label" for="form-transit-temp">Transit Reefer Temperature (°C) <span style="color: var(--text-muted); font-size: 0.78rem; font-weight: normal;">(Optional)</span></label>
                <input type="text" class="form-control" id="form-transit-temp" placeholder="e.g. 4.5°C (Continuous Telemetry)">
              </div>

              <div class="form-group">
                <label class="form-label" for="form-transit-operator">Transport Carrier Lead <span style="color: var(--text-muted); font-size: 0.78rem; font-weight: normal;">(Optional)</span></label>
                <input type="text" class="form-control" id="form-transit-operator" placeholder="e.g. Swift Logistics Fleet Operator">
              </div>
            </div>

            <!-- Card 5: Facility 5 (Retail Supermarket Store - Optional) -->
            <div class="form-facility-card">
              <div class="facility-card-header">
                <span class="facility-step-pill">Facility 5 of 5 (Market Store)</span>
                <h3>Retail Supermarket Store (Where QR is Scanned)</h3>
              </div>
              <p class="facility-card-desc">Store location and shelf placement where consumers buy and scan this produce item. (Optional)</p>

              <div class="form-group">
                <label class="form-label" for="form-store-name">Supermarket / Retail Store Name <span style="color: var(--text-muted); font-size: 0.78rem; font-weight: normal;">(Optional)</span></label>
                <input type="text" class="form-control" id="form-store-name" placeholder="e.g. Artisan Fresh Organic Supermarket">
              </div>

              <div class="form-group">
                <label class="form-label" for="form-store-loc">Store Address &amp; City <span style="color: var(--text-muted); font-size: 0.78rem; font-weight: normal;">(Optional)</span></label>
                <input type="text" class="form-control" id="form-store-loc" placeholder="e.g. 142 High Street, Kensington, London W8 4SG">
              </div>

              <div class="form-group">
                <label class="form-label" for="form-store-shelf">Shelf Display Placement <span style="color: var(--text-muted); font-size: 0.78rem; font-weight: normal;">(Optional)</span></label>
                <input type="text" class="form-control" id="form-store-shelf" placeholder="e.g. Aisle 1 - Organic Fresh Produce Island #B-3">
              </div>

              <div class="form-group">
                <label class="form-label" for="form-store-operator">Store Produce Manager <span style="color: var(--text-muted); font-size: 0.78rem; font-weight: normal;">(Optional)</span></label>
                <input type="text" class="form-control" id="form-store-operator" placeholder="e.g. Markus Davies (Department Manager)">
              </div>
            </div>"""

new_form = """          <div class="form-grid">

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
            </div>"""

html = html.replace(old_form, new_form)

# 3. Fix the label modal — Storage: temp → Status: Available in Store
html = html.replace(
    '<div><strong>Storage:</strong> <span id="label-temp-range">10.0°C - 13.5°C</span></div>',
    '<div><strong>Status:</strong> <span id="label-temp-range">Available in Store</span></div>'
)

with open("index.html", "w", encoding="utf-8") as f:
    f.write(html)

print("Done. Verifying changes...")
import re
# Check required IDs are present
required_ids = ["form-farm", "form-location", "form-farmer", "form-harvest-date",
                "form-name", "form-variety", "form-category", "form-image-preset",
                "form-store-name", "form-store-loc", "label-temp-range"]
removed_ids = ["form-packhouse-name", "form-cold-hub-name", "form-transit-carrier",
               "form-brix", "form-soil", "form-packhouse-operator", "form-cold-hub-operator",
               "form-transit-operator", "form-store-operator", "form-store-shelf",
               "form-farmer-quote"]

for id_ in required_ids:
    found = id_ in html
    print(f"  PRESENT  {id_}: {found}")

print()
for id_ in removed_ids:
    found = id_ in html
    print(f"  REMOVED  {id_}: {not found}  (found={found})")

# Check temp range text
if "Available in Store" in html:
    print("\n  Label modal status: OK")
if "10.0" not in html:
    print("  Temp range removed: OK")
if "Cold Transit" not in html:
    print("  Stepper 'Cold Transit' removed: OK")
if "Cold Storage" not in html or html.count("Cold Storage") <= 1:
    print("  Stepper 'Cold Storage' mostly removed: OK")
