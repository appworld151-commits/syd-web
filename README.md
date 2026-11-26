# KURDO MARKET

Point of sale and shop management. Plain HTML, CSS and JavaScript: no build step, no server.

## Before you replace your old version
Open the old app, go to **Settings → Backup** and keep the JSON file.
Data lives in the browser and is tied to the site address:

- Same GitHub Pages address as before: your data is picked up automatically.
- You used to open a local `.html` file, or the address changes: use **Settings → Restore** with the backup.

## Publish on GitHub Pages
1. Unzip, and upload **all the files and folders** to the repository root (keep the folder structure).
2. Keep your `Speda-Bold.ttf` in the root. It is not in this package; without it Kurdish text uses the system font.
3. This package has its own `sw.js`, `manifest.json` and icons (`icons/`). If your repository had
   customised versions, compare them before overwriting.
4. Repository **Settings → Pages**, publish from your branch.
5. Open the site while online, then reload once. After that it works offline.

## Product photos
**No product photos are included.** Until a product has one, its card says "No photo yet".
`MISSING-PHOTOS.csv` lists all 210 catalog products. Three ways to add real photos:

| Way | How | Notes |
|---|---|---|
| Camera or file | Edit a product → *Take or upload photo* | Best match: your actual stock |
| Many files at once | *Products → Product photos → Import many photos* | Name files by SKU, barcode or exact product name |
| Online search | *Find photo online*, then tap the matching result | Open Food Facts, Open Beauty Facts, Open Products Facts. Check brand and size. Coverage varies |

Photos added in the app are stored on that device, work offline, and are included in JSON backups.

To ship photos with the project (so every new device has them), name them `KM100-001.jpg` ... and run
`python tools/build_photos.py your-photo-folder` (needs Pillow), then upload the project again.

Only use photos you are allowed to use. Online results are published under CC BY-SA 3.0 (credit is shown
in the app); packaging artwork may carry separate rights.

## Demo catalog
- Loaded once, on first run. Prices, costs and stock are demo values. Check names and pack sizes against
  what you really sell.
- Barcodes starting `9900` are internal demo codes. Replace them with the real barcode from each item.
- Upgrading from the earlier version keeps your 210 products as they are. *Settings → Update old demo
  products to brand names* renames only the ones you never edited or sold.
- *Reset all data* now leaves the shop empty. Use *Load demo data* to bring the catalog back with sample sales.

## Updating files later
Change `VERSION` in `sw.js` whenever you change any file, otherwise devices keep the cached copy.

## Files
    index.html            page shell
    css/app.css           original styles        css/upgrade.css   cards, dialogs, background, About
    js/i18n.js            4 languages            js/catalog.js     210 demo products
    js/app.js             database, POS, sales, customers, expenses, reports, backup, PIN
    js/products.js        product cards, picker, editing, CSV, demo seeding
    js/photos.js          photo storage, import, online search
    js/appearance.js      background and Settings
    js/about.js           About page             js/start.js       startup
    js/photo-manifest.js  list of bundled photos (generated)
    sw.js, manifest.json, icons/, images/products/, tools/build_photos.py


## Interactive visual effects upgrade

The app now includes a lightweight optional visual layer: animated welcome screen, desktop pointer ring/particle trail, subtle background grid, gentle card/button glow and hover transitions. Settings > Interactive Effects controls the master switch, particle trail, welcome screen and reduced motion. Touch/mobile devices simplify cursor effects; system reduced-motion preferences are respected.

New files: `css/visual-effects.css`, `js/visual-effects.js`. Service-worker cache version was bumped.


## Insights upgrade (v3 additions)

Added a new Insights page with: profit calendar, product ranking (quantity/profit/sales/stock), automatically generated low-stock shopping suggestions with dismiss controls, manual shopping-list entries, waste tracking with inventory adjustment and reversible deletion, today's hourly sales chart, best-customer ranking, bundle templates, bulk price updates by category, a daily summary, and a store performance score.

Data stores for waste, shopping entries, and bundle templates are added through IndexedDB version 2 migration. Existing stores and records are retained. Deletion actions are provided for sales (with stock reversal for non-refunded sales), customers (blocked while balance is outstanding), payment entries, expenses, products, waste records (stock reversal), shopping entries, and bundle templates.

Bundle templates are saved as reusable records but are not connected to checkout/POS in this release. The score is an indicative metric, not an accounting or financial rating.


## Product photos

When adding or editing a product, use the **Take or upload photo** control. On supported phones it can open the rear camera; you can also select an image file. Images are resized, stored in the local product database, and work offline.

The demo picker now contains 210 catalog entries. The expanded catalog photos are not bundled as authentic photos; add real photos per product using the photo control or the Photos manager.


## Dynamic market branding
In Settings, use **Brand & App Identity** to update the market name, upload/remove a logo, and set the accent color. Branding updates the app navigation, About page, browser title/favicon, and printed receipts/reports. Brand preferences are stored locally with the app settings and included in JSON backups.


## App size & layout controls
Settings includes interface scale (85–125%), content max width (700–2000px), side navigation width (160–300px), and Compact / Normal / Comfortable spacing. Settings preview and save automatically; layout settings are included in JSON backup. Mobile keeps its responsive layout.
