# Character sheet

The Vaesen character sheet, written in Svelte 5 over the Encounter+ sheet SDK
(`/_app/js/ep.js`, typed by `../../cache/ep.d.ts`, which the app writes when it loads the system). Opened for a character at
`/sheets/default/?id=<character-id>`, in the app and in a browser; the GM card
(`views/character.html`) links to it.

This folder is the sheet's own Node project. The app serves only the build, `dist/`
(`sheet.json`), so `dist/` is committed and the system needs no Node; `node_modules/` is not.

```sh
npm install        # once
npm run build      # dist/
npm run watch      # rebuilds dist/ on every change; reload the sheet to see it
npm run dev        # Vite with live reload, forwarding to the app's web server
npm run check      # svelte-check: types, including the model's from cache/schemas/character.d.ts
```

`npm run dev` serves the sheet at `http://localhost:5173/?id=<character-id>` and forwards the SDK,
system files, content and the API to the app's web server, `EP_SERVER` (default
`http://localhost:8080`, the beta app on this Mac); the SDK's web socket goes there directly. To sign in to that server, set
`EP_ACCESS_TOKEN` (`EP_ACCESS_TOKEN=… npm run dev`) or open the sheet with `#accessToken=…`; the
build never includes the token.

- `src/lib/` — the store (`character.ts`), labels, the rules the sheet applies (`rules.ts`: dice
  pools, Conditions, what modifies a test), the rolls (`actions.ts`: tests, pushing, critical
  injuries), library copies (`library.ts`), the roll dialog's and outcome card's state.
- `src/components/` — the header, the stats panel, the boxes of the paper sheet, the roll dialog
  and the outcome card.

Inputs write model paths (`data.skills.learning`); the view adds what `views/transforms/character.json`
derives (living standard, bargaining bonus, Capital). The app checks every write against
`schemas/character.json`. The styles are the system's, `styles/default.css` and `styles/sheet.css`.
