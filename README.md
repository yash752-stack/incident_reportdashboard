# Incident Report Dashboard

A React-based security incident dashboard backed by Google Sheets.

This app provides role-based access (`Admin` and `Field`) with live incident viewing, search, filtering, and summary metrics.

## Features

- Login flow with credential validation from Google Sheets
- Role-based visibility:
  - `Admin`: sees all incidents
  - `Field`: sees incidents for assigned region only
- Real-time dashboard stats:
  - Total incidents
  - Pending incidents
  - Critical-priority incidents
  - Resolved incidents
- Incident table with:
  - Full-text search
  - Status filter
  - Priority filter
- Manual refresh and last-updated timestamp
- CORS-resilient Google Sheets integration (`fetch` + JSONP fallback)
- Robust parser for both Google GViz table formats

## Tech Stack

- React 19
- Create React App (`react-scripts`)
- CSS modules/stylesheets
- Google Sheets GViz API as data source

## Project Structure

```text
src/
  components/
    Dashboard.jsx
    IncidentTable.jsx
    Login.jsx
    StatsCard.jsx
  utils/
    sheetsAPI.js
  styles/
    Dashboard.css
    IncidentTable.css
    Login.css
    StatsCard.css
```

## Getting Started

### 1. Clone

```bash
git clone https://github.com/yash752-stack/incident_reportdashboard.git
cd incident_reportdashboard
```

### 2. Install dependencies

```bash
npm install
```

### 3. Run locally

```bash
npm start
```

Open [http://localhost:3000](http://localhost:3000).

### 4. Build for production

```bash
npm run build
```

## Demo Credentials

- Admin: `admin / admin123`
- Field: `john.north / pass123`

## Data Source

Data is loaded from Google Sheets tabs:

- `Users`
- `Incidents`
- `Config`

Current Sheet ID (configured in `src/utils/sheetsAPI.js`):

```js
const SHEET_ID = '1Jrw9Slc0N8SrP5C1lUgeV_t6kcXY6HmFbeodXiuY3yk';
```

## Expected Sheet Schema

### `Users`

| Username | Password | Role  | Region |
|----------|----------|-------|--------|
| admin    | admin123 | Admin | All    |

### `Incidents`

| ID | Date | Reporter | Region | Type | Description | Status | Priority | AdminNotes |
|----|------|----------|--------|------|-------------|--------|----------|-----------|

### `Config`

| Setting       | Value |
|---------------|-------|
| IncidentTypes | ...   |
| Regions       | ...   |

## Troubleshooting

### Incident data not displaying

If rows show IDs but the rest of the columns are blank/dashes:

1. Pull latest code from `main` (parser fix included).
2. Restart dev server:

```bash
npm start
```

3. Hard refresh browser (`Cmd + Shift + R` on macOS).
4. Verify `Incidents` sheet has valid column labels/headers.

### Network/CORS issues with Google Sheets

The app first tries `fetch()` and automatically falls back to JSONP if blocked by CORS.

## Scripts

- `npm start` - run development server
- `npm test` - run test suite
- `npm run build` - production build

## Future Improvements

- Add incident creation/edit workflows
- Add pagination and sorting
- Add stronger auth (replace plain-text sheet credentials)
- Move secrets/configuration to environment variables

---

Built for fast incident visibility and operations tracking.
