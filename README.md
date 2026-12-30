# Critter Circuit • Bramble Island

Play the [public build](https://critter-circuit-bramble-island.vercel.app/) or open [Mac-safe mode](https://critter-circuit-bramble-island.vercel.app/?safe).

## Build the game

Use Node.js 22.12+ or 24.

```sh
npm ci
npm run dev
npm run check
```

`npm run build` produces the deployable site in `dist/`. Use `node offline.mjs` after assembly to generate the standalone `Bramble-Island.html` file.

The editable engine is assembled from the JavaScript modules at the repository root. The Blender project files and scripts are in `art/`, runtime assets are in `public/assets/`, and bundled dependencies are in `vendor/`.

The `artifacts/` folder contains screenshots, test recordings, diagnostics, and standalone game exports. Each `.html.gz` file decompresses into a playable HTML file. For example, run `gzip -dk artifacts/Critter-Circuit-Mobile-Village.html.gz`.

For historical build and art notes, see [Development history](Development-history.md).
