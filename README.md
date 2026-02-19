# Mom-Friendly Healthy Scan App (MVP)

A simple mobile app concept for iOS/Android App Store deployment that helps families make healthier food choices by scanning product barcodes.

## What the app does

- Scan product barcode with phone camera.
- Fetch nutrition and safety data from trusted data sources.
- Show an easy **Health Score** with color coding:
  - 🟢 Green: good choice
  - 🟡 Yellow: moderate
  - 🔴 Red: poor choice
- Show:
  - Allergens
  - Eco score
  - Nutrition score
  - Additives
  - Ingredients quality flags
  - Helpful mom-friendly tips (e.g., "high sugar", "contains palm oil", "contains artificial colors")

## Data sources strategy

For production, combine multiple sources:

1. **Open Food Facts** (barcode-first, global packaged foods)
   - Great for Nutri-Score, Eco-Score, additives, ingredients, allergens.
2. **USDA FoodData Central**
   - Reliable nutrient profiles and metadata.
3. **FDA public datasets/APIs**
   - Recalls, warnings, and regulatory context.
4. Optional paid/commercial datasets for better coverage and SLAs.

> Note: Real-world products are inconsistent across sources. Production architecture should normalize data into one internal schema.

## Suggested architecture

- **Mobile app (React Native + Expo)**
  - Camera barcode scanner
  - Product result screen with score cards and color badges
- **Backend API (Node/FastAPI)**
  - Query multiple providers
  - Merge/normalize fields
  - Cache results by barcode
  - Apply scoring rules in one place
- **Database**
  - Store product snapshots, scoring versions, user scan history
- **Analytics & quality**
  - Unknown barcode tracking
  - Source mismatch alerts

## Health score approach (simple MVP)

Start with a transparent score out of 100:

- Base score: 50
- Nutri-Score impact (A/B up, D/E down)
- Penalties:
  - High sugar
  - High sodium
  - Many additives
  - High saturated fat
- Bonuses:
  - High fiber
  - High protein
  - Organic indicators
- Allergy risk handling (not a numeric penalty, but high-visibility warning)

Color mapping:

- 75–100: Green
- 45–74: Yellow
- 0–44: Red

## App Store-readiness checklist

- Privacy policy + Terms
- Explain data source limitations clearly
- Medical disclaimer (not medical advice)
- Accessibility: large text, high contrast, voice support
- Fast scan-to-result (<2 seconds from cache)
- Offline fallback and retry UX

## MVP included in this repo

This repository includes a lightweight Expo React Native starter that:

- Scans barcodes
- Fetches product info from Open Food Facts
- Displays nutrition/ecoscore/additives/allergens
- Shows color-coded health rating

See `app/App.tsx`.
