# Resort skyline landmarks

Original authored 3D scenery based on the real Disney Adventure World entrance arch and Earffel Tower, and the World of Disney Art Deco rotunda at Disney Village. The scenery remains beyond the existing Esplanade perimeter: no new playable areas, shops, quest triggers or map markers.

References (visual architectural study only, not embedded in the asset):
- [Disney Adventure World official page and entrance-plaza photography](https://www.disneylandparis.com/en-int/destinations/disney-adventure-world)
- [Daytime entrance arch photograph](https://www.duchessofneverland.com/home/theme-parks/disney/champagne-disneyland-paris)
- [World of Disney official exterior photography](https://news.disneylandparis.com/world-of-disney/)
- [World of Disney daytime façade](https://www.dein-dlrp.de/disneyland-resort-paris/disney-village/shopping/world-of-disney.html)

The single optional GLB is batched by landmark and material. If loading fails, the previous lightweight scenery remains visible. Rebuild using `blender -b -t 2 --python-exit-code 1 -P models/resort-landmarks/sculpt.py`; verify with `node models/resort-landmarks/verify.mjs`. No copyrighted reference image or music is embedded.
