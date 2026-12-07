# Changelog

All notable changes to this project will be documented in this file.

## [0.4.1] - 2026-12-07

### Added
- DWD oak processionary moth (Eichenprozessionsspinner, EPS) layer from the early-warning system „PHENTHAUproc“ (`cdc.dwd.de/geoserver/CDC-PHENO`) in the basemap section: development stages or control options, selectable date incl. 7-day forecast, opacity slider and legend

### Changed
- Premium basemaps are now flagged with `premium: true` and gated directly by the `PREMIUM` env var (`IS_PREMIUM` in `src/config/api.ts`)
- Dependencies updated to current versions: Vite 8, @vitejs/plugin-vue 6, vue-tsc 3, TypeScript 6, @vue/tsconfig 0.9, Tailwind CSS 4.3, OpenLayers 10.11, Turf 7.5, Vue 3.5.47, shpjs 6.2
- Docker build image switched to `node:26-alpine` (current LTS), reproducible installs via `npm ci`, added `.dockerignore`
- GitHub Actions updated (checkout v7, docker/* actions to latest major versions)

### Removed
- Remaining login leftovers: `authentication.ts` composable (group checks), group-based basemap gating (`requiresGroup`), mission-package API config (`API_CONFIG`, `getApiUrl`, `BASE_URL`), stale `index.html.template` (with `CLIENT_ID`) and `openapi.yaml` of the JWT-protected backend API
- Betriebsvolumen feature (Ground Risk Buffer / Contingency Volume): sidebar section, calculation, GRB/CV KML export and the `@turf/turf` dependency
- Unused dependencies: `shp-write` (legacy, replaced by `@mapbox/shp-write`), `node-fetch`, `autoprefixer`, `postcss`, `@tailwindcss/cli`, `@types/tailwindcss`

### Fixed
- All `npm audit` findings resolved (previously 15 vulnerabilities, incl. 1 critical)
- SHP export: ZIP blob now built from a correctly sized copy of the data instead of the underlying buffer

## [0.4.0] - 2026-02-11

### Removed
- OIDC authentication via Authentik (oidc-client-ts dependency removed)
- Login/logout UI (`Authenticated.vue` sidebar section)
- Mission files download feature
- `makeAuthenticatedRequest` helper and `AUTHENTIK_CONFIG`

### Added
- `PREMIUM` environment variable to gate premium features (Google Maps, Mapbox basemaps)
- `isPremium` computed export in `authentication.ts` composable

### Changed
- Basemap access now controlled by `PREMIUM` env var instead of Authentik group membership
- Runtime config injection updated: `CLIENT_ID` replaced with `PREMIUM`

## [0.3.0] - 2025-08-05

### Added
- KML export functionality for fields with Ground Risk Buffer (GRB) and Contingency Volume (CV) data
- Styled KML output with color-coded polygons matching the application's visual scheme:
  - Field polygons: Blue outline with light blue fill
  - Contingency Volume (CV): Orange outline with semi-transparent fill  
  - Ground Risk Buffer (GRB): Red outline with semi-transparent fill
- Smart label positioning system to prevent text overlap:
  - Field labels: Gold color, largest scale (1.1x)
  - CV labels: Orange color, medium scale (0.9x) with spatial offset
  - GRB labels: Red color, smallest scale (0.8x) with opposite spatial offset
- Unified prefix system - both shapefile and KML exports now use the same field name prefix
- Professional KML structure with proper metadata and descriptions
- Validation to ensure GRB/CV calculations exist before export
- Enhanced download button: "Als KML mit GRB/CV herunterladen" in the export section

### Changed
- Shapefile download button text updated to "Als ShapeFile für DJI herunterladen" for clarity

### Technical
- Created new `kmlDownloader.ts` composable for KML export functionality
- Implemented proper coordinate transformation from EPSG:3857 to EPSG:4326
- Added separate point-based label features with invisible icons
- Enhanced regex-based styling system for KML post-processing

## [0.3.0] - 2025-01-27

### Added
- Help tooltips for major sections in the right sidebar
- Interactive "i" icons that show contextual help on hover/tap
- Improved user guidance for all main features
- Better accessibility with explanatory tooltips
- Separated Export & Optimisation
- Redesign Sidebar
- Introduced Template to remove repeating code
- Show progress for dipul-check based on points to check

## [0.2.0] - 2025-08-05

### Added
- Ground Risk Buffer (GRB) and Contingency Volume (CV) calculation based on LBA guidelines
- Input fields for drone speed (v0 in km/h), characteristic dimension, and flight height
- Display of calculated values for horizontal and vertical distances
- Visualization of GRB and CV as buffer zones around fields
- Delete button to remove buffer visualizations
- Reference to LBA guidelines with assumptions used in calculations
- Progress bar for DIPUL feature checking
- Implementation assisted by Amazon Q AI



## [0.1.0] - 2025

### Added
- Initial release with basic map functionality
- Support for KML and SHP file import
- DIPUL layer integration
- Field optimization tools