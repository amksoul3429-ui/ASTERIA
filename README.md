# ASTERIA — Personal Intelligence System

**Explore anything. Understand everything.**

ASTERIA is a local-first personal operating system delivered as an installable Progressive Web App. It combines personal planning, learning, development, rewards, journaling and reporting in a responsive workspace.

## Workspaces

- Command Center — daily overview, progress and next actions
- Mission Control — missions, milestones and progression rewards
- Daily Planner — time-based task planning and execution
- Dream Life — goals, milestones and mission hand-offs
- Knowledge Library — structured learning paths, lessons and knowledge checks
- Learning Intelligence — learner signals, adaptive recommendations, time-boxed study sessions, diagnostic assessments and a lesson-aware tutor studio
- Video Learning Studio — curated video learning and optional YouTube discovery (requires a restricted YouTube Data API key)
- Personal Evolution — habits, skills, identity traits and reflections
- Rewards & Achievements — XP, ranks, achievements and personal rewards
- Personal Journal — private writing, prompts, archive and export
- System Reports — local cross-workspace metrics and CSV export
- Settings & Security — permissions, backups, restore and capability disclosures

## Learning Intelligence

The adaptive learning engine uses saved course completion, question attempts, accuracy and spaced-revision history to:
- prioritise due reviews and concepts with weak assessment evidence;
- recommend unfinished lessons in unlocked pathways;
- generate a study block within the time available;
- run diagnostic assessments from the available course question bank and update revision scheduling from attempted answers;
- provide local study guidance, or connect to a separately deployed remote tutor endpoint.

The local tutor is rule-based, not a generative model. A remote generative tutor requires deploying the dedicated Cloudflare Worker and configuring its access secret. See [ASTERIA_TUTOR_SETUP.md](./ASTERIA_TUTOR_SETUP.md). Optional account-backed cloud transfer is documented in [ASTERIA_CLOUD_SETUP.md](./ASTERIA_CLOUD_SETUP.md). Do not paste provider API keys into the browser or repository. When remote tutoring is enabled, selected lesson content and learner signals are sent to the configured Worker.

## Run locally

```bash
npm ci
npm run dev
```

## Verify and build

```bash
npm test
npm run build
npm run preview
```

GitHub Actions runs regression tests and the production build. The main branch is deployed through GitHub Pages when its deployment workflow succeeds.

## Install

Production URL: https://amksoul3429-ui.github.io/ASTERIA/

Open the URL in Chrome on Android or another supported browser and use **Install app** / **Add to Home screen**. The PWA caches the app shell for offline startup where browser support permits.

## Data, compatibility and privacy

- App records remain in browser-local storage under the backward-compatible `uls-data-v1` key.
- Cross-tab updates work in the same browser profile; this is not cloud or cross-device sync.
- Standard and encrypted portable backups are available in Settings & Security. Encrypted backups use AES-256-GCM and PBKDF2; protect the passphrase separately.
- Browser local storage itself is not encrypted at rest.
- Optional Supabase email accounts support private per-user cloud snapshot upload and restore between devices after owner setup. This is explicit transfer, not automatic background sync or live merge.
- Remote tutor requests are optional. When configured, course/lesson context and learner signals are sent to the endpoint you choose. Review the service's privacy terms before enabling it.
- YouTube discovery requires a restricted YouTube Data API key. Keep provider credentials out of source control and out of chat.

## Release status

The application source, automated regression suite and production build are verified through GitHub Actions. Manual desktop/Android acceptance is intentionally left for the owner to perform after deployment. External service activation (YouTube API and remote tutor Worker) requires owner-controlled credentials and account configuration. AERIS remains a separate application and is not an ASTERIA runtime dependency.
