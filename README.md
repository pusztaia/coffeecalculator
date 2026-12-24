# ☕ CoffeeCalculator

A kitchen-scale style **coffee ratio calculator** and **step-by-step brew timer** for AeroPress, Moka pot, cold brew, V60 and French press. It runs in the browser, installs as an app on your phone, works offline after the first visit and can talk to a **BOOKOO Themis Mini** Bluetooth scale.

**Live app:** <https://pusztaia.github.io/coffeecalculator/>

<p align="center">
  <img src="docs/screenshots/calculator-light.jpg" alt="Calculator, light theme" width="250">
  &nbsp;
  <img src="docs/screenshots/timer-with-scale.jpg" alt="Brew timer with a connected scale" width="250">
  &nbsp;
  <img src="docs/screenshots/calculator-dark-cold-brew.jpg" alt="Calculator, dark theme, cold brew" width="250">
</p>

---

## Contents

- [Features](#features)
- [Screenshots](#screenshots)
- [How to use it](#how-to-use-it)
- [Brewers and recipes](#brewers-and-recipes)
- [Brew timer](#brew-timer)
- [Grind guide](#grind-guide)
- [BOOKOO scale](#bookoo-scale)
- [Install and offline use](#install-and-offline-use)
- [Settings and versions](#settings-and-versions)
- [Development](#development)
- [Project structure](#project-structure)
- [Acknowledgements](#acknowledgements)

---

## Features

| Area | What you get |
|---|---|
| **Calculator** | Type the coffee dose and get the water, or type the water and get the dose. Four strength presets per brewer and a fine ratio control in 0.5 steps. |
| **Recipes** | Famous recipes from James Hoffmann, Tim Wendelboe, Tetsu Kasuya, Alan Adler and more. Every gram in the instructions is rescaled to your dose. |
| **Brew timer** | Phase-by-phase timer with a bar split by phase duration, water targets, chimes and confetti at the end. Long cold brews keep running when you close the app. |
| **Grind guide** | Roast level, water temperature and grind size in one place, with settings for your grinder: **Timemore C2**, **Comandante C40**, a **1Zpresso** JX, JX-Pro, K-Plus or K-Ultra, or the **DF64V2**. |
| **Moka pot** | Cup size selector that sets the basket dose, boiler water and the expected yield. |
| **BOOKOO scale** | Live weight from a Themis Mini, shown next to the water target of the current step. Tares automatically when you start. |
| **Look and feel** | Light and dark theme, three display glow colors, grams or millilitres, English and Hungarian interface. |
| **PWA** | Installs on the home screen and works offline after one visit. |

---

## Screenshots

<table>
  <tr>
    <td align="center"><img src="docs/screenshots/calculator-light.jpg" alt="Calculator" width="260"><br><sub><b>Calculator</b><br>AeroPress, light theme</sub></td>
    <td align="center"><img src="docs/screenshots/moka-pot.jpg" alt="Moka pot" width="260"><br><sub><b>Moka pot</b><br>Cup size selector</sub></td>
    <td align="center"><img src="docs/screenshots/calculator-dark-cold-brew.jpg" alt="Cold brew in dark theme" width="260"><br><sub><b>Cold brew</b><br>Dark theme</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/grind-guide.jpg" alt="Grind guide" width="260"><br><sub><b>Grind guide</b><br>Roast, temperature, clicks</sub></td>
    <td align="center"><img src="docs/screenshots/timer-ready.jpg" alt="Brew timer ready to start" width="260"><br><sub><b>Brew timer</b><br>Ready to start</sub></td>
    <td align="center"><img src="docs/screenshots/timer-with-scale.jpg" alt="Brew timer with scale" width="260"><br><sub><b>Timer with scale</b><br>Live weight and target</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/settings.jpg" alt="Settings" width="260"><br><sub><b>Settings</b><br>Language, theme, version</sub></td>
    <td></td>
    <td></td>
  </tr>
</table>

---

## How to use it

1. **Pick a brewer** with the tabs at the top: AeroPress, Moka, ColdBrew, or *More* for V60 and French press.
2. **Pick a recipe** with the *Recipe* button. Tap the recipe name to read all its steps before you start.
3. **Enter a dose.** Drag the ruler under the numbers like a scale beam, or tap the highlighted number to open the keypad. The first digit you type replaces the current value.
4. **Read the other side.** The water (or coffee) updates instantly. Tap the water number first to set the water and get the coffee dose.
5. **Adjust the strength** with *Mild*, *Balanced*, *Strong* or *Concentrate*, or nudge the ratio with the − and + buttons above the numbers.
6. **Pick roast and grind** in the guide below the recipe.
7. **Start the brew timer** with the floating button at the bottom and follow the steps on the full-screen timer.

The app remembers your last recipe and dose. In the evening it offers a cold brew for the next day.

### Keypad and keyboard

The keys are large so you can use them with wet hands. On a computer the keyboard works too:

| Key | Action |
|---|---|
| `0`–`9` | Enter digits |
| `.` or `,` | Decimal point |
| `Backspace` | Delete the last digit |
| `Esc` or `C` | Clear (AC) |
| `S` | Swap coffee and water |

Shortcuts are switched off while a dialog (timer, settings, brewer picker) is open.

### Strength presets

Each preset sets the ratio (grams of water per gram of coffee).

| Brewer | Mild | Balanced | Strong | Concentrate |
|---|---|---|---|---|
| AeroPress, V60, French press | 1:17.5 | 1:15.5 | 1:13.5 | 1:8 |
| Moka pot | 1:10.5 | 1:9.4 | 1:7 | 1:6 |
| Cold brew | 1:15 | 1:10 | 1:8 | 1:5 |

---

## Brewers and recipes

Every recipe has its own default dose, brew time and steps. Dose and water amounts mentioned in the steps follow what you typed on the calculator.

| Brewer | Recipe | Author | Dose / water | Time |
|---|---|---|---|---|
| **AeroPress** | James Hoffmann Ultimate | James Hoffmann | 11 g / 200 g | 3:00 |
| | Tim Wendelboe Nordic Style | Tim Wendelboe | 14 g / 200 g | 2:00 |
| | Intense Short Shot / Concentrate | Alan Adler | 18 g / 100 g | 1:00 |
| **AeroPress inverted** | Classic Championship Inverted | AeroPress champions | 15 g / 210 g | 2:00 |
| **Moka pot** | Specialty Technique | James Hoffmann | 16 g / 150 ml | 3:00 |
| | Classic Italian Household | Bialetti tradition | 16 g / 150 ml | 4:00 |
| **V60** | 4:6 Method | Tetsu Kasuya | 20 g / 300 g | 3:30 |
| **French press** | James Hoffmann French Press | James Hoffmann | 30 g / 500 g | 8:00 |
| **Cold brew** | 18h Concentrate | James Hoffmann | 80 g / 800 g | 18 h |
| | Classic Toddy Ready-to-Drink | Toddy 1964 recipe | 60 g / 900 g | 12 h |
| | AeroPress 2-Min Cold Brew | Alan Adler | 16 g / 120 g | 2:00 |

### Moka pot

<img src="docs/screenshots/moka-pot.jpg" alt="Moka pot cup selector" width="260" align="right">

Choose the size of your pot and the app fills in the basket dose, the water for the boiler and what you can expect in the cup.

| Cups | Coffee | Boiler water | Yield |
|---|---|---|---|
| 1 | 7 g | 60 ml | ~40 ml |
| 2 | 11 g | 100 ml | ~70 ml |
| 3 (standard Bialetti) | 16 g | 150 ml | ~110 ml |
| 4 | 20 g | 190 ml | ~140 ml |
| 6 | 30 g | 300 ml | ~220 ml |
| 9 | 45 g | 450 ml | ~330 ml |

Fill the boiler below the safety valve and never tamp the coffee.

<br clear="right">

### Cold brew

The 18 hour concentrate and the Toddy recipes are timed in hours. The timer remembers when you started, so you can close the app and come back later. The water temperature guide shows **4–20 °C** (cold or fridge) instead of a hot water range.

---

## Brew timer

<img src="docs/screenshots/timer-ready.jpg" alt="Brew timer" width="260" align="right">

Closing the timer keeps its position, running or paused, and the screen stays awake while it runs (where the browser supports wake lock).

Press **Start brew timer** to open the timer.

- **Step clock.** The big number counts the time inside the current step. The line above it shows the step length and the total time.
- **Phase bar.** Each phase is one segment whose width is proportional to its duration, and it fills while the phase runs. Hover a segment for its title and length.
- **Step card.** Title, instruction and the **water target** for the step. Targets are cumulative, so *200 g* means the scale should read 200 g after the pour.
- **Controls.** Start, pause and resume, jump to the previous or next step, reset. The next step button moves the clock to the start of that step.
- **Sound.** A chime on every step change and a fanfare with confetti at the end. The speaker button mutes everything (confetti respects reduced motion).
- **Step list.** Tap the recipe name on the calculator to read every step, its timing and water target without starting the clock. The list also shows the water temperature, unless a recipe prescribes its own (Hoffmann's moka and French press, Wendelboe's AeroPress). If you have no thermometer, it tells you how long to wait after boiling, depending on the roast.
- **Long brews.** Timers of one hour or more keep running in the background. Reopen the app and the clock has the right time, with an estimated completion time.
- **Accurate when throttled.** The clock uses the wall time, so it stays right when the phone locks or the tab is in the background.

<br clear="right">

---

## Grind guide

<img src="docs/screenshots/grind-guide.jpg" alt="Grind guide" width="260" align="right">

The grind guide contains:

- **Roast level and water temperature.**

  | Roast | Water temperature |
  |---|---|
  | Light | 94–96 °C |
  | Medium | 90–93 °C |
  | Dark | 84–88 °C |

- **Grind size** from fine to coarse, as a read-only scale that follows your brewer and roast.
- **Your grinder.** Tap the grinder name on the card to pick another one, or choose it in the settings (see [Supported grinders](#supported-grinders)). The card shows the recommended setting for your brewer and roast, a counter you can fine tune with − and +, and a bar showing where you are on the dial. Zero is fully closed. For the Timemore C2 the app also warns you against going below 6 clicks to protect the burrs.
- **Honest Coffee Guide.** A dropdown with the settings of your grinder for all 13 methods: Turkish, espresso, V60, AeroPress, Moka pot, pour over, siphon, filter machine, French press, cupping, cold brew, cold drip and steep-and-release.

<br clear="right">

### Supported grinders

| Grinder | Setting format |
|---|---|
| Timemore Chestnut C2 (default) | clicks from zero |
| Comandante C40 MK4 | clicks from zero |
| 1Zpresso JX | `rotation.number.tick` |
| 1Zpresso JX-Pro | `rotation.number.tick` |
| 1Zpresso K-Plus | `rotation.number.tick` |
| 1Zpresso K-Ultra | `rotation.number.tick` |
| DF64V2 (SSP Sweet Lab burrs) | grind scale steps 0–90, plus an RPM recommendation |

For a 1Zpresso grinder, `1.3.2` means one full rotation from zero, then the 3rd number on the dial, then the 2nd tick. The **−** and **+** buttons move one tick at a time.

Every grinder has its own table for the 13 methods, taken from the [Honest Coffee Guide](https://honestcoffeeguide.com). The roast level picks the lower, middle or upper third of the range for your method. **DF64V2.** A single-dose flat-burr grinder with variable speed. The guide gives the setting in scale steps (0–90) and names the RPM it assumes: **900 RPM** for light, **1200** for medium and **1400** for dark roasts. The range you can set is 800–1800 RPM, and the app only recommends values inside it. 800–1000 RPM gives fewer fines and more clarity (light roasts, turbo shots), 1200 and above gives more fines, more body and a syrupy texture.

Treat the numbers as **starting points**: burr wear, the zero calibration of your grinder and your beans move the result, so taste and adjust.

---

## BOOKOO scale

The brew timer can connect to a **BOOKOO Themis Mini** over Bluetooth Low Energy.

<img src="docs/screenshots/timer-with-scale.jpg" alt="Timer with a connected scale" width="260" align="right">

**What it does**

- Shows the live weight in the timer, next to the water target of the current step (for example `200.0g / 200g`).
- Tares the scale when you press **Start**. Resuming after a pause does not tare, so the water you already poured is kept.
- Keeps the connection while you close and reopen the timer.

**What it does not do**

- It does not start or stop the scale's own timer, and it does not advance the steps by weight.

**How to connect**

1. Switch the scale on and close the official BOOKOO app, because the scale talks to one app at a time.
2. Open CoffeeCalculator in a browser that supports Web Bluetooth (see below).
3. Open the timer and tap **Connect scale**, then choose the scale in the list.

If the connection fails, the reason is shown under the button.

**Browser support**

| Platform | Works? |
|---|---|
| Android, Chrome | Yes |
| Windows, macOS, Linux, Chrome or Edge | Yes |
| iPhone and iPad, **[Bluefy](https://apps.apple.com/app/id1492822055)** browser | Yes |
| iPhone and iPad, Safari or the home screen app | No, Safari has no Web Bluetooth |

The button is hidden where Web Bluetooth is not available. The app uses the open protocol that BOOKOO publishes: service `0FFE`, weight notifications on `FF11`, commands on `FF12`. See the [BOOKOO protocol description](https://github.com/BooKooCode/OpenSource).

<br clear="right">

---

## Install and offline use

CoffeeCalculator is a Progressive Web App.

- **iPhone:** open the site in Safari, tap *Share*, then *Add to Home Screen*.
- **Android:** open the site in Chrome and choose *Install app* from the menu.
- **Desktop:** use the install icon in the address bar of Chrome or Edge.

After the first visit the app files are cached by a service worker, so it opens and works without a network.

**Refresh the app.** If you think you are running an old version, tap the **logo in the top left corner**. It clears the service worker and the cache and reloads the page, so the newest version is downloaded. Your settings stay. Do this while you are online.

---

## Settings and versions

<img src="docs/screenshots/settings.jpg" alt="Settings" width="260" align="right">

Open the menu (☰, top right) for dark mode, language, sound and Settings. In Settings you can change:

- **Language:** English or Hungarian.
- **Grinder:** the grinder the guide shows settings for (you can also tap the grinder name in the guide).
- **Display glow color:** amber, phosphor green or pearl white.
- **Sound effects:** switch the sounds on or off (the menu and the speaker button in the timer do the same).
- **Appearance:** light or dark theme, also reachable from the menu.
- **About:** the app version, for example `v1.0.2`.

All settings are stored in your browser (`localStorage`) and restored on the next visit.

The version number comes from `package.json` and is raised with every change. If the number in *About* is lower than the latest release, tap the logo to refresh.

<br clear="right">

---

## Development

You need **Node.js 22.18 or newer** (the tests run TypeScript directly).

```bash
npm install
npm run dev
```

Open <http://localhost:5173>.

| Command | What it does |
|---|---|
| `npm run dev` | Start the Vite dev server |
| `npm run build` | Type check (`tsc -b`) and build into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Run oxlint |
| `npm test` | Run the unit tests (gram scaling, ratio math, the scale packet parser, the grinder tables and timer restore) |

The `dist/` folder can be served by any static host (GitHub Pages, Netlify, Vercel).

### Deployment

Every push to `main` runs the GitHub Actions workflow in `.github/workflows/deploy.yml`: install, test, build, then deploy to GitHub Pages.

### Tech stack

- [React](https://react.dev) 19 and TypeScript (strict)
- [Vite](https://vite.dev) 8
- [Tailwind CSS](https://tailwindcss.com) 4
- [lucide-react](https://lucide.dev) icons and [canvas-confetti](https://github.com/catdad/canvas-confetti)
- Web Audio API for sounds, Web Bluetooth for the scale, a service worker for offline use
- Font: Space Grotesk, served from `public/fonts` (SIL Open Font License)

### Design

A calm, modern look: soft glass-free surfaces (no blur, to stay smooth on iPhones), an amber accent, light and dark themes, large touch targets and high contrast. Motion is reduced when the system asks for it (`prefers-reduced-motion`).

---

## Project structure

```
src/
  main.tsx                 entry point, registers the service worker
  App.tsx                  calculator screen and app state
  components/
    BrewTimerModal.tsx     step timer, phase bar, scale display
    BrewerPickerModal.tsx  extra brewers (V60, French press)
    DigitalDisplay.tsx     coffee and water display
    Keypad.tsx             on-screen keypad
    KeypadSheet.tsx        bottom sheet that holds the keypad
    Ruler.tsx              drag-to-set dose ruler
    MokaPotCupSelector.tsx moka cup sizes
    RoastGrindGuide.tsx    roast, temperature, grind and grinder setting guide
    SettingsModal.tsx      language, theme, grinder, units, sound, version
    GrinderPickerModal.tsx grinder list opened from the guide
    BrewerArtwork.tsx      brewer illustrations
  data/
    brewers.ts             brewers, recipes, gram scaling
    grinders.ts            grinder tables, setting conversion and RPM advice
    translations.ts        English and Hungarian texts
  types/coffee.ts          shared types
  utils/
    scale.ts               BOOKOO Bluetooth connection and packet parser
    audio.ts               sound effects
    useModal.ts            dialog focus and Escape handling
public/
  sw.js                    service worker (offline cache)
  manifest.json            PWA manifest
scripts/
  scaleGrams.test.ts       tests for gram scaling
  scale.test.ts            tests for the scale packet parser
  grinders.test.ts         tests for the grinder tables
  timerState.test.ts       tests for restoring a closed timer
docs/screenshots/          images used in this README
```

---

## Acknowledgements

- Recipes by James Hoffmann, Tim Wendelboe, Tetsu Kasuya, Alan Adler and the AeroPress championship community.
- The cold brew ratios follow the ideas of [calculate.coffee](https://calculate.coffee).
- BOOKOO publishes the scale protocol as open source, which made the scale support possible.

Brew times and ratios are good starting points, not rules. Taste, adjust, enjoy. ☕
