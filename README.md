# Weekwise

Weekwise is an Android-first meal planning and pantry prototype. It helps you choose dinners for the week, keep track of ingredients at home, and generate a shopping list grouped for Lidl and Sainsbury's.

The core journey is:

**Choose meals → Calculate ingredients → Subtract pantry stock → Generate supermarket-specific shopping list → Shop → Cook.**

This prototype does **not** connect to live Lidl or Sainsbury's stock, prices, accounts or checkout. Supermarket names are used only as user-managed shopping groups.

## Architecture

- **Expo SDK 58 / React Native 0.88 / TypeScript**
- **Expo Router** for tabs and secondary screens
- **Zustand** for in-memory application state
- **Expo SQLite** for local persistence, with a versioned schema
- Calculation logic lives in `src/services`, not in screen components

Main folders:

| Path | Purpose |
|---|---|
| `src/app` | Screens and navigation |
| `src/components` | Reusable UI |
| `src/models` | TypeScript data models |
| `src/data` | Seed recipes, ingredients and starter pantry |
| `src/services` | Unit conversion, meal planning, pantry coverage and shopping-list generation |
| `src/db` | SQLite persistence |
| `src/store` | Zustand store |
| `src/__tests__` | Business-logic tests |

The same calculation service is used by My Week, Explore, Recipe Details and Shopping:

- `calculateScaledIngredients`
- `aggregateWeeklyIngredients`
- `calculatePantryCoverage`
- `generateShoppingList`
- `groupShoppingItemsByStore`

Supported automatic conversions are grams/kilograms and millilitres/litres. Pieces, packs and tins are never converted into grams.

## What is included

- Four main tabs: My Week, Explore, My Pantry, Shopping
- Recipe details, favourites and cook mode
- 24 seeded UK-style recipes with local food photography
- Pantry add/edit/remove, search, expiry and low-stock indicators
- Automatic shopping-list generation with pantry subtraction
- Lidl, Sainsbury's and Other / Not assigned grouping
- First-use setup and settings
- Persistent local storage
- Illustrative nutrition estimates, labelled as such in the app

A small starter pantry is loaded on first launch so pantry subtraction is visible immediately. You can edit or remove those items at any time.

## Requirements

- Node.js 22.13 or later
- npm
- For Android device testing: Expo Go for SDK 58, or Android Studio if you later create a native build
- No API keys are required

## Run the app

```bash
npm install
npx expo start
```

Then:

- Press `a` to open an Android emulator, if one is running
- Or scan the QR code with Expo Go on a physical Android phone

Useful scripts:

```bash
npm test
npm run typecheck
npx expo start --android
npx expo start --web
```

## Test on a physical Android device

1. Install **Expo Go** from the Google Play Store. Use a version that supports Expo SDK 58.
2. On your computer, open this project and run `npm install`.
3. Run `npx expo start`.
4. Make sure the phone and computer are on the same Wi-Fi network.
5. Open Expo Go and scan the QR code shown in the terminal or browser.
6. If the QR code cannot connect, run `npx expo start --tunnel` and scan again.
7. Complete the short setup, then try this path:
   - Explore a recipe and add it to a day in My Week
   - Check My Pantry and change a quantity
   - Open Shopping and confirm the remaining amount has changed
   - Move an item between Lidl and Sainsbury's
   - Tick an item as purchased, then optionally add it to the pantry
8. Close Expo Go fully and reopen the project. Meals, pantry items and shopping ticks should still be there.

To install a standalone Android build later:

```bash
npx expo prebuild --platform android
npx expo run:android
```

That step needs Android Studio, an Android SDK and a connected device or emulator. It is not required for Expo Go testing.

## iOS

The same codebase is intended to remain iOS-compatible. On a Mac you can run `npx expo start` and open the project in Expo Go or the iOS Simulator. This repository does not contain a separate iOS app.

## Tests

```bash
npm test
```

The automated tests cover:

- Combining ingredients from multiple meals
- Portion scaling
- Pantry subtraction, including a zero shopping quantity
- Kilogram/gram conversion
- Incompatible units such as tins and grams
- Moving a shopping item between retailers without duplication
- Persistence of meals, pantry items and shopping ticks

## Known limitations

- No live supermarket stock, prices or checkout
- No user accounts or cloud sync
- Dinner is the only meal type in the planner, though the data model already includes breakfast and lunch
- Nutrition values are illustrative estimates
- Expo Go is the intended way to try this prototype on a phone
- Cook-mode timers are simple in-app countdowns

## Next development cycle

A sensible next stage would be:

1. Breakfast and lunch slots
2. Stronger pantry matching for branded pack sizes
3. Optional official supermarket integrations, only if documented APIs become available
4. Native Android release build and Play Store packaging
5. iOS TestFlight build from the same codebase
6. Accessibility pass on a wider range of physical devices and font sizes
