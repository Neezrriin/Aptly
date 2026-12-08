# Aptly — multi-source Baku apartment prototype

## Pages
- `index.html`: Home page
- `search.html`: Apartment Search with district, price, room, source and area filters; sorting
- `details.html`: Internal Apartment Details page. Clicking a property card opens this page, not the source website.
- `styles.css`: Responsive minimalist styling
- `listings.js`: Curated listing data, sources, photo URLs and internal IDs
- `app.js`: Rendering, filters, sorting, search handoff and details page logic

## Run
Extract the ZIP and open `index.html` in a browser. Keep all files in the same folder.

## Listing sources researched on 26 November 2026
- Bina.az: https://bina.az/items/6425776 ; https://bina.az/items/6607557
- Tap.az: https://tap.az/elanlar/dashinmaz-emlak/menziller/49229249 ; https://tap.az/elanlar/dashinmaz-emlak/menziller/49074883
- Lalafo: https://lalafo.az/baku/ads/hmdli-2-otaqli-yeni-tikili-m-hmdli-60-kv-m-id-118364008 ; https://lalafo.az/baku/ads/3-otaqli-yeni-tikili-86-m-hmdli-m-id-109805992 ; https://lalafo.az/baku/ads/novyiy-yasamal-2-bedroom-66-sq-m-id-117723182 ; https://lalafo.az/baku/ads/novyiy-yasamal-2-bedroom-55-sq-m-id-117727887 ; https://lalafo.az/baku/ads/2-bedroom-96-sq-m-nizami-id-117728591

## Important accuracy / rights notes
This prototype contains 9 real public listing examples, manually transcribed from three different platforms. The included listings are new-build apartments whose source descriptions say renovated/newly renovated/premium renovated. Older/unfinished/unrenovated listings were excluded. Listing photos are remote image URLs from source platforms; they may change or be removed. The displayed listing source and update date are included in each card/details view.

The data is NOT a live feed. The site does not scrape or automatically synchronize Bina.az, Tap.az or Lalafo. For automatic updates, arrange a permitted API, data feed, written permission or another compliant integration with each source. Do not assume public visibility grants permission to republish listing photos or descriptions. Confirm each platform's terms and image-use rights before public deployment. Prices and availability must be checked with advertisers; listing records may have changed or expired since their last update.

Each listing card opens Aptly's own `details.html?id=...` page. The original source link is intentionally shown only as a secondary action inside the details page.


## Added Aptly features
- `dashboard.html`: Price Dashboard, sample market metrics, district price-per-m² comparison, an illustrative trend chart, a simple linear trend forecast, and a price-analysis calculator.
- `favorites.html`: My Favorites. Saved apartments are stored in browser localStorage on the current device/browser.
- `profile.html`: Create and save a local user profile with name, email and preferred district. Profile data is stored in browser localStorage on the current device.\n- `compare.html`: Side-by-side comparison of up to three apartments selected on the search page.
- Apartment details now include a monthly price-history example and comparable-listing price analysis.
- Search cards include Save, Price analysis and Add to comparison actions.

## Data and accuracy limitations
The current 9 listing records are retained from the supplied `listings.js`. Monthly history series and dashboard trend values are illustrative demo data, not verified historical listing-price archives or completed transactions. The district benchmark is calculated from the current small Aptly listing sample and is not a representative market valuation. The forecast is a simple linear trend demonstration, not a trained machine-learning model. Favorites are local to the browser/device and are not synchronized across accounts or devices.

The project still does not automatically synchronize listings from Bina.az, Tap.az or Lalafo. A permitted API/feed, written permission or another compliant integration is required for live updates. Confirm listing availability, current price, terms and image-use rights with the relevant publishers/advertisers before public deployment.
\n\nThe Profile page is a local prototype only; it does not create authenticated accounts or store user data on a server.\n\n\nFirst-visit profile flow: on a user's first visit, Aptly opens `profile.html` before the rest of the site. After saving the required first and last name, the user selects **Continue to Aptly**. The completion flag is stored in this browser, so later visits open the main site directly. Profile data and the first-visit flag are local to this browser/device.\n

### First visit and Profile
- First-time visitors see a clean profile welcome page without the site navigation. They enter name, surname and email, then continue to Aptly.
- The welcome page appears only until the user completes the first visit. Later visits open the home page directly.
- The Profile page shows Personal Information (name, surname and email). Use Edit Profile to change and save details. There is no saved-profile preview.
