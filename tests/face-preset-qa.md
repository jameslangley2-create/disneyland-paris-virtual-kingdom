# Overnight appearance and boutique QA

The integrated test candidate is **not a deployment**. It includes the six-ID contract,
creator/profile selectors, two hair LODs per baked style, the Storybook courtyard
revision, Sir Mickey’s Boutique, and three additive DB migrations. No production
accounts or database are used by these tests.

- `node tests/face-preset-ui.mjs` — canonical face IDs/labels and appearance
  normalization, profile/peer privacy, creator imports and retained optional features.
- `PGLITE_MODULE=/absolute/path/to/pglite/dist/index.js node tests/avatar-face-presets-db.mjs`
  and `... node tests/sir-mickeys-clothing-db.mjs` — local PostgreSQL migration
  chain and synthetic account ownership/price/face persistence/privacy checks.
  Alternatively install `@electric-sql/pglite` locally.
- With Playwright installed and a **local** Babylon.js bundle, run:
  `BABYLON_JS=/path/to/babylon.js CHROMIUM_EXECUTABLE=/path/to/chromium node tests/face-preset-browser.cjs desktop`
  and `... node tests/face-preset-browser.cjs mobile`. Set `SAVE_TEST=1` for the
  desktop guest-preview create/save/profile/edit/save flow. These launch an
  isolated localhost server and intercept all external requests; no real game
  account is used.
- `BABYLON_JS=/path/to/babylon.js CHROMIUM_EXECUTABLE=/path/to/chromium PGLITE_MODULE=/path/to/pglite/dist/index.js node tests/face-preset-auth-browser.cjs`
  uses a synthetic local authenticated account and actual local SQL procedures
  through a limited SDK test bridge. Start with `MOTORS_ONLY=1` on the checkpoint
  before the Sir Mickey visual assets have been merged. The full mode exercises
  the premium sorcerer set with long curls. It checks portal entry, old face
  preset load, edit, save through the real SQL RPC, unchanged wallet/ownership,
  page reload, persisted public character UI and actual front/back rendering.
  Files are written to `qa-output/` or the directory set by `QA_ARTIFACT_DIR`.

The local browser tests can take several minutes on software WebGL. They
explicitly use synthetic account data, block external network requests, and
never call the production database from the test. Browser/device performance
on players' real hardware is outside the scope of these checks.
