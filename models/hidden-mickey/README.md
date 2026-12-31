# Hidden Mickey photography hunt

The quest adds twenty low-relief architectural inlays in existing outdoor districts, with 17 in the initial park and three owned and disposed by the streamed Fantasyland courtyard. The stable IDs in `targets.js` are the authoritative migration correspondence; keep the server allowlist synchronized whenever positions or zones change. Do not expose these coordinates in hint text or release notes.

The player raises a camera without moving their avatar, drags the first-person view, and uses the shutter. The client checks the complete silhouette, facing, distance, viewfinder, and actual scene occlusion. The server checks authenticated room heartbeat proximity and owns progress/pin awards. On a successful photo, only the stable target ID is posted. The photo preview is temporary and is never uploaded. The journal shows 10/20 reward milestones. Explicit localhost `?guestLab=1` practice has temporary in-memory progress and never awards account items.

`openHiddenMickeyCamera()` and `openHiddenMickeyJournal()` are the world hooks. The latter may be called when NPC dialogue has already closed and restored the normal camera. The camera restores controls/mesh visibility when lowered; a disabled server returns an unavailable state without fake quest rewards.

Tests:

```sh
NODE_PATH=/path/to/node_modules node tests/hidden-mickey-client.mjs
node tests/hidden-mickey-account.mjs
node tests/online-account.mjs
BABYLON_JS=/path/to/babylon.js CHROMIUM_EXECUTABLE=/path/to/chromium NODE_PATH=/path/to/node_modules QA_ARTIFACT_DIR=/path/to/artifacts node tests/hidden-mickey-browser.cjs mobile
BABYLON_JS=/path/to/babylon.js CHROMIUM_EXECUTABLE=/path/to/chromium NODE_PATH=/path/to/node_modules QA_ARTIFACT_DIR=/path/to/artifacts QA_SUBSET=hm08,hm14,hm15 node tests/hidden-mickey-browser.cjs desktop
```

Browser QA runs the actual local game with the localhost guest-lab entry, a local Babylon bundle, no production accounts, and externally blocked network. Its server appends test-only observation and legal approach fixture access to the module; it is not production code. Browser QA positions the guest at legal approach samples to audit the fixed targets, drives the real camera and shutter, tests duplicate/off-target rejection, and triggers the real streamed courtyard seam by walking across it. This is Chromium WebGL, including simulated mobile touch/viewport, not physical iPhone Safari.
