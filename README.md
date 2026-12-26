# ChordGen

Look up guitar chords, write progressions with them, and practice playing them.

## Features

- Choose a root note and chord type to view its notes, intervals, and guitar voicings.
- Know a shape but not its name? Tap it onto the fretboard, or type it like `x32010`, to find out.
- Switch fretboard labels between finger numbers, note names, and scale degrees.
- Strum any diagram by dragging across its strings, and browse alternate fingerings.
- Find keys that use the selected chord and explore the other chords in each key.
- Learn each chord's triad in all three inversions on any set of three neighbouring strings.
- Switch a key's chords between full shapes and triads.
- Build a progression, set the beats and tempo, and loop it with a metronome. It's saved in your browser.
- Start from a key, a well-known progression, or randomly suggested chords that fit the key.
- Practice your progression with the current and next chord shown large.
- Toggle light and dark themes; your theme preference is saved in your browser.

## Run locally

**Requirements:** Node.js 20.19+ or 22.12+.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite in your terminal.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Type-check and create a production build in `dist/` |
| `npm run preview` | Preview the production build locally |

## Built with

React, Vite, and TypeScript.
