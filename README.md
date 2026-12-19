# حتّة | Hetta

**Code Olympics Winter Championship 2026 · Freestyle**

Hetta is an Arabic, offline-first planner for Egyptian secondary students. Plans rarely survive a busy school day. Instead of treating a change as failure, Hetta lets the student enter the time they still have and recalculates the unfinished work without erasing what they completed.

## Run from a fresh clone

From the checkout directory, run Python 3's built-in static server:

```sh
python3 -m http.server 8000
```

Open <http://localhost:8000/>. On Windows, `py -m http.server 8000` also works. No build, account, API keys, or dependency install. Do not open the file with `file://`: offline support requires HTTPS or localhost.

## Try it in under a minute

1. Choose physics, type a topic such as `قوانين نيوتن`, and enter 75 minutes. Make the plan.
2. Mark the first task done. The plan and the seven-day chart update.
3. Click `ظبّط الباقي` and enter 12 minutes. The completed task keeps its original minutes; the remaining plan fits exactly 12 more minutes.
4. Wait for `جاهز أوفلاين`, switch the network off, and reload. The app still opens and saves changes in this browser.

## Main decisions

- **Spend the time, don't guess it.** Plans are limited to 5–180 whole minutes for each scheduling action. The planner starts each chosen activity at five minutes, gives more weight to practising, and gives the rounding remainder to the last activity. It puts a five-minute break into a plan of at least 50 minutes if there are at least two activities and a break was not already completed. Short plans emphasize practice and may omit other activities. These are transparent product defaults, not predictions about learning outcomes.
- **Keep completed work.** Replanning splits tasks into done and open, then resizes only the open study tasks. If you explicitly replace the whole plan, completed study minutes remain in the weekly chart. The chart counts marked-off study only, not breaks or timer measurements.
- **Offline by design.** `index.html` holds the Arabic UI and logic. `manifest.webmanifest` and the two icons are for installation. `sw.js` caches those static files and serves the cached page when a navigation cannot reach the network. The student's data is separate: `localStorage` uses one record per day, keyed to the device's local date. There is no server account or cross-device sync. Clearing browser site data removes the plan and history.
- **No curriculum claims.** Subject-specific prompts guide what to do with a student's own class notes. Hetta doesn't embed a named curriculum or store the student's name.

## Checks

Run the logic checks with Node.js 20 or later, no packages needed:

```sh
node planner.test.cjs
```

Browser checks: create and complete a task, replan without losing it, replace and keep weekly totals, reload online/offline, and use a narrow RTL viewport. The app supports browser installation where offered; browsers that do not supply an install prompt show manual instructions.

## AI disclosure

An AI assistant proposed the product concept and authored the initial implementation end to end: Arabic interface copy and design, HTML/CSS, planner and state logic, SVG artwork and generated app icons, manifest and service worker, tests, and this documentation. The assistant also ran local and browser checks. No AI service is part of the running application. This disclosure does not claim that the entrant personally wrote the generated code.

An Arabic explanation of the implementation is in [WALKTHROUGH.md](WALKTHROUGH.md).
