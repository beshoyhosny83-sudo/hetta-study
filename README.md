# حتّة | Hetta

**Code Olympics Winter Championship 2026 · Freestyle**

[Open the live demo](https://beshoyhosny83-sudo.github.io/hetta-study/) · [Arabic code walkthrough](WALKTHROUGH.md)

Hetta is an Arabic, offline-first planner for Egyptian secondary students. It treats the study budget as a promise: when your day changes, finished work stays finished; when you need more recall, tomorrow shifts focus without quietly taking more of your time.

**Judges:** Click **2-min demo** in the banner for a guided English walkthrough. It runs the same code as the planner with a throwaway sample, without a login or touching saved data.

## Run from a fresh clone

From the checkout directory, run Python 3's built-in static server:

```sh
python3 -m http.server 8000
```

Open <http://localhost:8000/>. On Windows, `py -m http.server 8000` also works. No build, account, API keys, or dependency install. Do not open the file with `file://`: offline support requires HTTPS or localhost.

## Try it in under a minute

1. Choose physics, type `قوانين نيوتن`, select `أول مرة`, choose three days, and set a daily cap of 45 minutes. The full estimate is 115 minutes; the cap produces a 105-minute schedule (45, 35, 25).
2. Mark the first task done. The progress screen's minutes, active days, average, and best day update.
3. Click `ظبّط الباقي` and enter 12 minutes. The completed task keeps its original duration, today's remaining plan fits exactly 12 more minutes, and the next two days stay unchanged.
4. Tap `لسّه بنسى`. Tomorrow moves up to five minutes from practice to recall without increasing its total. Tap `محتاج تطبيق` to shift the focus the other way.
5. Wait for `جاهز أوفلاين`, switch the network off, and reload. The app still opens and saves changes in this browser.

## Main decisions

- **Explain the estimate.** Familiarity is self-reported: new, somewhat familiar, or revision. They have heuristic workloads of 115, 80, and 50 minutes respectively. In a three-day plan, the sequence is understanding and practice today, retrieval and practice tomorrow, then a new problem and recall on day three. Each day is independently capped by the entered minutes. When the cap leaves insufficient time, the schedule reports the gap instead of quietly calling the whole workload complete. These thresholds are intentionally visible and are not curriculum claims or an AI prediction.
- **Spend the time, don't guess it.** Plans are limited to 5–180 whole minutes for each scheduling action. The planner starts each chosen activity at five minutes, gives more weight to practising, and gives the rounding remainder to the last activity. It puts a five-minute break into a plan of at least 50 minutes if there are at least two activities and a break was not already completed. Short plans emphasize practice and may omit other activities. These are transparent product defaults, not predictions about learning outcomes.
- **Keep completed work.** Replanning splits tasks into done and open, then resizes only the open study tasks. If an activity no longer fits, it stays visible as deferred rather than disappearing. If more time becomes available later in the same day, the planner can bring it back, with no credit until it is finished. If you explicitly replace the whole plan, unstarted days are replaced but completed study minutes remain in the weekly chart. The chart counts marked-off study only, not breaks or timer measurements.
- **Close the feedback loop.** After marking some work complete, the learner picks what needs more time tomorrow, recall or practice. Feedback shifts up to five minutes between the unfinished activities, never dropping one below five minutes, or switches the sole recall/practice activity to the chosen focus on a very short day. Applying the same choice twice recalculates from the original plan; it doesn't stack changes. The recorded day total never changes. This is a fixed heuristic, not a memory model or claim of improved grades.
- **Offline by design.** `index.html` holds the Arabic UI and logic. `manifest.webmanifest` and the two icons are for installation. `sw.js` caches those static files and serves the cached page when a navigation cannot reach the network. The student's data is separate: `localStorage` uses one record per day, keyed to the device's local date. There is no server account or cross-device sync. Clearing browser site data removes the plan and history.
- **No curriculum claims.** Subject-specific prompts guide what to do with a student's own class notes. Hetta doesn't embed a named curriculum or store the student's name.

## Checks

Run the logic checks with Node.js 20 or later, no packages needed:

```sh
node planner.test.cjs
```

Browser checks: create and complete a task, replan without losing it, change tomorrow’s focus without adding minutes, replace and keep weekly totals, reload online/offline, and use a narrow RTL viewport. The guided demo is isolated from the live diary. The app supports browser installation where offered; browsers that do not supply an install prompt show manual instructions.

## AI disclosure

An AI assistant proposed the product concept and authored the initial implementation end to end: Arabic interface copy and design, HTML/CSS, planner and state logic, SVG artwork and generated app icons, manifest and service worker, tests, and this documentation. The assistant also authored the second design, spaced-review estimates, progress dashboard, next-day feedback, deferred-task recovery, and judge demo, then ran local and browser checks. No AI service is part of the running application. This disclosure does not claim that the entrant personally wrote the generated code.

## Scope and limits

One lesson can be active at a time, schedules use the device's local date, and future sessions are not credited until completed. Hetta does not send reminders, sync devices, estimate grades, or claim to implement Anki's FSRS. The distinct choice here is to make both kinds of revision visible and auditable in minutes: today's work can shrink while yesterday's work stays fixed, and tomorrow's focus can change while its time stays fixed.

An Arabic explanation of the implementation is in [WALKTHROUGH.md](WALKTHROUGH.md).
