# GIIS Research Society website

A homepage demo built around an interactive research desk. Browse sample department posts, open the calendar and yearbook, or use Focus mode to read and write side by side.

## Run locally

Use Node.js 24 and npm.

```sh
npm ci
npm run dev
```

Open [the local desk](http://localhost:5173). Use `npm run build` to type-check and build, and `npm run preview` to check the production bundle locally.

## Edit the demo

- `src/content.ts` holds the sample articles, department names, events, yearbook and contact details.
- `src/tokens.css` holds the fonts and colours.
- `src/components/Preloader.tsx` owns the entrance overlay and its `onDone` callback. The text treatment is temporary until the existing pen-with-wings artwork is available.
- Notes and comments live in memory for the current visit. The contact form shows a demo confirmation.

## Deploy a preview

When hosting is approved, sign in to the correct Vercel workspace from the CLI and run `vercel` from the repository root. Vercel builds with `npm run build` and serves `dist`. Verify access to the preview URL before sharing it with the core team.

See [session logs](./session-logs/) for the handoff.
