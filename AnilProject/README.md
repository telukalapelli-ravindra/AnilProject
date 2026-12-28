# Shri Someshwara Constructions — Frontend

React + Vite storefront for selling home construction materials (**Bricks & Blocks**, **Steel Rods & TMT Bars**, and **Cement & Binders**).

## Features
- **3D Brick Opening Intro**: A single clay brick emerges from the center, rotates in 3D, expands to cover the viewport with one face, and reveals the Home page.
- **Category-Wise Scroll Catalog**: Products grouped into Bricks, Steel Rods, and Cement with product details on the left and product photography on the right.
- **Material Estimator**: Quick residential quantity and cost estimator for bricks, TMT steel, and cement.
- **Cart & Checkout**: Variant/pack selection, quantity steppers, saved delivery site selection, and order placement.
- **Orders & Tracking**: Filterable order history with a 4-stage delivery timeline and one-click reorder.
- **Profile & Auth**: Editable customer profile, delivery sites, and stateful Login/Logout modal.

## Run Locally
```bash
bun install
bun run dev
```

## Build & Lint
```bash
bun run build
bun run lint
```

## Connecting Your Backend
All product, cart, order, profile, and authentication data flows through `src/services/api.js` (currently backed by sample data in `src/data/` and `localStorage`). Replace the methods inside `src/services/api.js` with your REST/GraphQL API calls when your backend is ready.
