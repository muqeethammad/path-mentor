# Path Mentor – Student Website (FYP-203)

This is the student website of **Path Mentor**. The **mobile app (Flutter) is the main client**; the website is a companion client with the same main features. Both use the same backend REST API.

The website is plain **HTML5, CSS3 and JavaScript**. It has no framework and no build step.

## How to run

Any static web server will do. From this folder, run:

```bash
python3 -m http.server 8080
```

Then open <http://localhost:8080>. You can also open `index.html` directly in Chrome, Edge or Firefox.

## Demo mode

`js/api.js` has `MODE = 'demo'`. In demo mode:

- Accounts and progress are stored in the browser (`localStorage`). Each browser keeps its own data.
- The scoring and planning rules from Chapter 4 of the documentation run in the browser (`js/engine.js`). These are:
  - OCEAN/RIASEC scoring (Eq. 4.1–4.2)
  - the compatibility score with age-band weights (Eq. 4.3–4.6, Table 4.4)
  - MMR re-ranking (Eq. 4.7)
  - the roadmap planner: skill gap, Kahn's topological sort, weekly packing (Algorithm 4.3)
  - the daily task mix (Table 4.5)
  - interest-affinity updates (Eq. 4.8–4.9)
  - drift detection (Eq. 4.10)
  - workload pacing
  - bridge careers (Eq. 4.11–4.12)
  - skill mastery (Eq. 4.13)
- The career catalogue in `js/data.js` is a small **illustrative demo catalogue**: 19 occupations in 6 clusters. Its RIASEC profiles, skill levels and effort hours are demo values. The real catalogue is built from O*NET and ESCO (Section 5.4).
- Personality items are the 20-item **Mini-IPIP** (public domain). The 12 interest items are **sample items** written for the demo; production uses the O*NET Interest Profiler.
- The AI mentor gives **rule-based template replies**, with the self-harm safety rule. In production, replies come from the LLM through the server's LLM Gateway.
- Guardian consent can be simulated from the dashboard ("Simulate approval").
- Password hashing in demo mode is **not secure**. Real authentication (Argon2id, JWT) is done by the backend.

## Connecting the real backend

1. Set `MODE = 'live'` and `BASE` (the API URL) in `js/api.js`.
2. Login and registration already call `/auth/login` and `/auth/register`. Wire each other method of `PM.api` to its backend endpoint in the same way.
3. The screens in `js/app.js` call only `PM.api`, so they do not need to change.

## Files

| File | Purpose |
|---|---|
| `index.html` | Page shell |
| `css/style.css` | Styles (same colours as the mobile app designs; responsive down to phone width) |
| `js/data.js` | Demo knowledge base, questionnaire items, weights, interface strings (English, Urdu) |
| `js/engine.js` | Scoring, matching, roadmap, adaptation and bridge algorithms |
| `js/api.js` | API client (demo/live) |
| `js/app.js` | Screens and router |

## Screens

Landing page, Register, Log in, Dashboard, Assessment, Profile, Career Matches, Roadmap, Today, New Directions (bridge careers), Progress, AI Mentor and Settings (language, study plan, data export, account deletion).

## Adding a language

Add a block to `PM.I18N` in `js/data.js`. Set `dir: 'rtl'` for right-to-left scripts.

At present the Urdu block translates the navigation and the main labels only. Page content is still in English.
