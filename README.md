# Success365 v4.0

Every day counts. A lightweight personal success planner for iPhone, iPad and desktop.

## Features
- Today: weighted accomplishments, editable priorities, date selection and daily reflection.
- Goals: annual, quarterly, monthly and weekly goals, life categories and links from daily tasks. Progress counts completed linked tasks within the goal's date range; parent goals do not automatically aggregate child goals.
- Planner: optional start times, durations, overlap warnings, and priority-based suggested time blocks. Review suggestions before applying them. Calendar (.ics) export supports task alerts and planning/reflection events for the selected date.
- Progress: 7/30/90/365-day metrics, current and best streaks, priority completion rates and weekly review. Average scores use recorded days; daily bars show at most 30 days. The default success target is 80%, configurable in Settings. Current streak allows the current day to remain unfinished until tomorrow.
- Settings: reminder times, daily templates and JSON backup/restore.
- Firebase email/password authentication and synchronization with the existing project and user-specific Firestore rules.

## Upgrade from v3.0
1. Sync and export a JSON backup on every device with unsynchronized changes. Keep the backup private.
2. Upload all four release files (index.html, cloud.js, sw.js, README.md) into the repository root, replacing the older files. Keep manifest.json and the two icons already in the repository.
3. Commit to main and confirm GitHub Pages deployment succeeds. Open https://ayoolaabe.github.io/Success365/ in a fresh browser session to verify v4.0. Close and reopen installed apps online. Do not clear site data or uninstall if there are local records to preserve.
4. Sign in to the existing account. Check existing tasks, goals, history and synchronization before editing. If there is a conflict, export a backup before choosing either version; choosing one version replaces the other.
5. Update all devices before using the new features. Avoid editing from older versions because they may not preserve new fields.

## Reminders and assistant
In-app reminders require the app to be open; they are not background push notifications. For system alerts, export the selected day's calendar (.ics) file and import into Apple Calendar or another calendar that supports event alarms. Enable calendar notifications and verify alerts. Calendar events are snapshots, not an ongoing calendar sync. Avoid duplicate imports. The planning assistant is deterministic and private, not a generative AI service: it uses task priority, weight, goal deadlines and available time. No paid AI API is needed.

## Data and limitations
Existing local storage keys and Firebase document structure are retained. Cloud sync requires connectivity; the existing 850 KB application-level document limit and conflict resolution behavior remain. JSON import replaces active records and may propagate to cloud. Keep periodic backups. No changes to Firestore rules or Firebase project are required. Firebase configuration is a public web-client configuration, not a service-account credential. Do not commit private exports or passwords.

## Verification
JavaScript syntax checks passed. Browser end-to-end testing was blocked by the environment's navigation policy. Test weighted scoring, goal linkage, scheduling, analytics, calendar import, backup/restore and live Firebase sync after deployment. This release is not independently verified on iOS.
