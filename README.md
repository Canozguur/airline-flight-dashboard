# Airline Flight Operations Dashboard

React + Vite dashboard with independent HiSky and Flyone panels.

## Run on Windows
1. Install Node.js LTS.
2. Open this folder in Terminal.
3. Run `npm install` and then `npm run dev`.

## Data
- HiSky: `src/data/flights.json` — original ORAR schedule, 2,085 records, UTC.
- Flyone: `src/data/flyone-flights.json` — expanded from the supplied seasonal text schedule, local times.

Flyone weekday pattern uses 1=Monday through 7=Sunday. Date ranges are inclusive. Arrival values ending in `/1` are shown with a +1 day marker. Aircraft and registration are blank because they were not supplied in the source schedule.

The airline switch changes the dataset and resets the panel filters. CSV export contains only the currently selected airline and filters.

## Airline-specific filtering and switching fixes
- Airline switching now invalidates all derived data (`filtered`, routes, airports) using the active dataset as a memo dependency. This prevents the previous airline's records and dropdown options from remaining visible after switching.
- Route, departure-airport, arrival-airport, carrier, search, calendar, KPIs, daily list, and monthly chart all derive from the currently selected airline dataset.
- Sidebar source, record count, and time-zone labels now update with the selected airline.
- CSV headers identify UTC for HiSky and local time for Flyone, and include arrival-day offset.

## Publish on GitHub Pages

This project includes a GitHub Actions workflow at `.github/workflows/deploy.yml`.

1. Create a GitHub repository and upload/push the contents of this folder to its `main` branch.
2. In the repository, open **Settings → Pages**.
3. Under **Build and deployment → Source**, select **GitHub Actions**.
4. Open the **Actions** tab and wait for **Deploy Airline Dashboard to GitHub Pages** to finish successfully.
5. The live URL will be shown in the workflow summary and in **Settings → Pages**. It normally has the form `https://YOUR-USERNAME.github.io/REPOSITORY-NAME/`.

The Vite base path is derived automatically from the GitHub repository name during Actions builds, so the repository does not need a hard-coded name. Every push to `main` triggers a new build and deployment. Local development continues to use `/` as its base path.

**Privacy:** GitHub Pages is a public website. The flight schedule JSON files are included in the deployed site and can be downloaded by visitors. Do not add confidential operational data, credentials, or private customer information.
