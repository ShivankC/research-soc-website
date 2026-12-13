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
- `src/components/Preloader.tsx` owns the entrance overlay and its `onDone` callback. The original seal is packed into [the editable Blender scene](./artwork/Research%20Society.blend). The web cut of `public/assets/seal-unfold.mp4` uses frames 13–50 with a pullback from the nib. It dissolves into the original JPEG before docking in the header. The same JPEG covers video playback failures. Reduced motion opens directly on the desk.
- `DeskTitle.tsx` contains the hand-lettered title. `FountainPen.tsx` follows the centre path of each stroke in order. Pointer or keyboard input finishes the lettering immediately.
- `PageTurn.tsx` animates an inert copy of the outgoing sheet. The new page accepts input immediately and reduced motion bypasses the copy.
- Notebook entries are saved to local storage in this browser and can be exported or deleted. Reader comments and drafts are private to the browser. Read continuously opens the long-form reader with a section index, text sizing and passage annotations. Notebook formatting uses Tiptap. Export remains plain text. The contact form shows a demo confirmation.

## Deploy a preview

The [live demo](https://research-soc-website.vercel.app) uses the `research-soc-website` project. For a preview, run `vercel deploy --project research-soc-website --scope dino8652s-projects` from the repository root. Vercel builds with `npm run build` and serves `dist`. Verify access to the preview URL before sharing it with the core team.

See [session logs](./session-logs/) for the handoff.
