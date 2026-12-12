# HANDOFF – CoffeeCalculator

Állapot: **v1.0.7**, a legutóbbi funkció-commit `ede45bf` (v1.0.6), a GitHub Actions workflow sikeres, minden élesben van. A `main` azóta csak e fájl frissítésével lép tovább.
Élő oldal: <https://pusztaia.github.io/coffeecalculator/> · Repó: `pusztaia/coffeecalculator`

A tulajdonos magyarul ír és magyar válaszokat vár (jelentések is). A kód és a README angol.

## Munkaszabályok (a tulajdonostól)

- **Commit és push csak kérésre** ("commit és push"). Előtte mutasd meg, mi változott, és kérdezz rá.
- **Minden commit előtt emeld a patch verziót**: `npm version patch --no-git-tag-version` (a `package-lock.json`-t is frissíti), és ugyanabba a commitba tedd. A verzió a Beállítások "About" sorában látszik.
- **Commit üzenetben nincs `Co-Authored-By: Claude`** (a PreToolUse hook is blokkolja). A korábbi ilyen sorokat a történetből kiírtam (force push), a GitHub közreműködői lista gyorsítótára késhet.
- Kódban **nincs komment**, kivéve ha kérik. Szigorú TypeScript.
- Push után ellenőrizd a workflow-t: `gh run list --limit 1` (a build előtt fut `npm test`).
- Takarítás böngészős teszt után: `.claude/launch.json` törlése, preview leállítása, a tesztelt oldalon service worker + cache + localStorage törlése.

## Parancsok

| Parancs | Mit csinál |
|---|---|
| `npm run dev` | Vite dev szerver (5173) |
| `npm run build` | `tsc -b` + Vite build |
| `npm test` | `scaleGrams`, `scale` (BOOKOO csomag) és `grinders` tesztek, Node 22.18+ |
| `npm run lint` | oxlint (4 régi figyelmeztetés van: `Date.now` x2, set-state-in-effect, exhaustive-deps) |

## Felépítés

```
src/App.tsx                    számológép, alkalmazásállapot, beállítások (localStorage: coffeecalc-settings)
src/components/BrewTimerModal  időzítő: fázisonként arányos sáv, lépéskártya, BOOKOO mérleg kijelzés
src/components/RoastGrindGuide pörkölés, vízhőfok, őrlés, daráló beállítás
src/components/SettingsModal   nyelv, szín, daráló, egység, hang, téma, About (verzió)
src/components/GrinderPickerModal  daráló lista, az őrlési kártyán a daráló nevére koppintva nyílik
src/data/brewers.ts            főzők, receptek, scaleGrams, getTempDisplay
src/data/grinders.ts           daráló táblák és átváltás (lásd lent)
src/data/translations.ts       HU/EN szövegek
src/utils/scale.ts             BOOKOO Themis Mini Web Bluetooth + csomagfeldolgozás
public/sw.js                   service worker (cache: coffeecalc-v4), offline mód
vite.config.ts                 __APP_VERSION__ a package.json verziójából
docs/screenshots/              a README képei (375 px, angol felület)
```

## Ami a legutóbbi munkamenetben elkészült

1. Bal felső logó = alkalmazás frissítése (service worker + cache törlés, újratöltés).
2. **BOOKOO Themis Mini** mérleg: élő súly az időzítőben, a lépés célsúlya mellett; Indításkor tárázás (folytatáskor nem). Web Bluetooth: Chrome/Edge, iPhone-on **Bluefy** (Safari nem támogatja). A Bluefy csak a teljes 128 bites UUID-t érti, ezért a `scale.ts` ezeket használja. Kapcsolati hiba esetén a lépés neve + hiba látszik a gomb alatt.
3. Nagyobb betű a futó időzítő lépéskártyáján.
4. Verziókijelzés (Beállítások → About), csak a szám, pl. `v1.0.7`.
5. Részletes angol README képernyőképekkel.
6. **Több daráló**: Timemore C2 (alap), Comandante C40 MK4, 1Zpresso JX, JX-Pro, K-Plus, K-Ultra. A beállítás teljes kattintásszámként tárolt, a 1Zpresso `rotation.number.tick` jelölést a `parseDial`/`formatSetting` alakítja. Új daráló = egy `build(...)` sor a `grinders.ts`-ben a 13 módszer tartományával. A számok az Honest Coffee Guide oldalról jönnek (egy forrás).
7. A daráló kiválasztható a főoldalon is: az őrlési kártyán a daráló nevére koppintva a `GrinderPickerModal` nyílik, a Beállításokban lévő lista is megmaradt.

## Ismert nyitott pontok és kockázatok

- **Valódi eszközön nem ellenőrzött**: a BOOKOO negatív súly előjele (a protokoll nem adja meg, `0x2D` = `-` feltételezés), az offline mód élesben iPhone-on, a mostani kinézet iPhone-on, a hideg főzés szegmensek szélessége.
- **1Zpresso JX / JX-Pro tick-beosztás** (10 szám × 4 tick) következtetés a táblázatokból és gyártói adatokból, a JX-nél bizonytalanabb. A K-Plus (9 × 10) és a K-Ultra (10 × 10) gyártói adat.
- A K-Ultra hideg főzés / cold drip tartománya a forrásban csak "1" (nincs tartomány).
- Az időzítő "következő lépés" gombja nem indítja automatikusan az órát (a tulajdonos így kérte).
- A skálázott felöntéseknél 1 g kerekítési eltérés előfordulhat (szándékosan hagyva).
- A rövid (< 1 óra) időzítő nem marad meg, ha a frissítő logóra nyomsz; a hosszú (>= 1 óra) cold brew igen.
- A frissítés internet nélkül a régi mentett verziót törli, ezért csak online nyomd meg.
- A Reddit-kutatás ("reddit aeropress", elmúlt 30 nap) **nem sikerült**: a webes eszközök és a beépített böngésző nem éri el a Redditet, a közvetlen `curl`-t az engedélykezelés tiltotta. Opciók voltak: Chrome-bővítmény, bemásolt szálak, vagy a Bash jogosultság engedélyezése. A jegyzetek a scratchpadben vannak, nem a repóban.
- A `main` történetét átírtam (6 commit üzenete), a régi azonosítók már nem érvényesek. Másik klónban: `git fetch origin && git reset --hard origin/main`.

## Hogyan ellenőrizz böngészőben

1. `.claude/launch.json` létrehozása (`npm run preview -- --port 4317 --strictPort`), `preview_start`.
2. Telefon nézet: `resize_window` mobile (375x812).
3. Hamis BOOKOO mérleg: `navigator.bluetooth` felülírása egy `requestDevice`-szal, ami eseményeket küldő karakterisztikákat ad vissza (a `scale.test.ts` csomagformátumát használva: 20 bájt, `03 0B`, súly x100 a 8-10. bájtban, előjel a 7.-ben, utolsó bájt az XOR).
4. Használd a `localStorage` `coffeecalc-settings` kulcsát a nyelv/téma/daráló beállításához (`lang`, `darkMode`, `grinder`).

## Ötletek, amiket még nem kértek

- Súly alapú automatikus lépésváltás a mérleggel.
- Magyar README vagy kétnyelvű változat.
- További darálók (pl. KINGrinder K6, Baratza Encore) – az adatokat külön forrásból kell ellenőrizni.
