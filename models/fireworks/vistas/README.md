# Castle Fireworks night scenery assets
These are original authored Virtual Kingdom assets, not extracted Disney
game assets, photographs, or copyrighted music.

* `castle-lod.bin/json`: distance model derived from the project's own
  `models/castle/castle.js` mesh and original procedural textures. It was
  extracted in an isolated Babylon scene, welded and simplified in Blender,
  then its corners' original paint, normals, and UVs were recovered from
  nearest original triangles using barycentric interpolation. The final
  mesh has 26,800 vertices and 36,237 triangles. Retains main street-facing
  château architecture and distinctive rose window/roof profiles.
* `carousel-lod.bin/json`: distance model derived from the project's own
  Lancelot carousel builder (`models/fantasyland/carrousel.js`,
  `carousel-mesh.js`, `carousel-horses.js`). It preserves the separate
  rotating turntable, hand-painted original sign and fascia, fixed striped
  roof, flags, lamp details and horse silhouettes. 14,866 vertices and
  20,579 triangles. The original procedural painted textures are resized to
  compact WebP textures for the night scenery.
* Each JSON group contains count/triangle count, byte range pairs for
  position (`p` int16 × 1024), normal (`n` int8 × 124), UV (`u` int16 ×
  256), RGBA (`c` uint8 × 252) and index (`i` uint16/uint32).
  Runtime readers validate ranges and array lengths.
* Total packed geometry under 1.05 MiB; textures are small original WebPs.
  The 3D night-scene engine opens separately only when Fireworks starts;
  the park rendering loop pauses. The original fixed score/target clock
  remains in the foreground canvas. Low-performance software rendering uses
  lower background update frequency and hardware resolution, not different
  scoring. Hardware is antialiased. No live account or audio data is in
  these assets.

The existing walkable rooftop lobby remains unchanged by this distance
scene and is disposed before a show starts; all night-show resources are
disposed on completion or exit.

* `backdrops/*.webp`: original 3D views rendered from this exact scene at
  1280×550 wide and 640×880 portrait, with transparent skies and separate
  finale balcony foreground. Used only when software rendering, recovery
  mode, or lost/unsupported WebGL makes live 3D unreliable. A slow landscape
  drift, separate sky haze/twinkle, anchored balcony, particle trails, and
  gentle burst color reflection animate the cached view. Normal hardware
  always uses the actual live 3D scene. Twelve compact files total.
