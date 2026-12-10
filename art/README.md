# Artwork: Partidă dublă

Only the olive marble behind the contact block and footer (`public/assets/art/cta.webp`) is generated. The rest of the site uses photos (`public/assets/foto/`) and vector illustrations (`public/assets/vector/`: Streamline Lagos illustrations recoloured by `lagos.py`, and the owl token), and vase medallions (`public/assets/tondo/`). The algorithm and its idea are in this folder:

- `philosophy.md`: the idea behind the artwork.
- `ledger.js`: the Partidă dublă algorithm (p5.js).
- `patterns.js`: Cadastru (parcels), Marmură (marble, after the first design) and other patterns. Palettes include `olive`.
- `viewer.html`: an interactive viewer. Open it in a browser (it loads p5.js from cdnjs), step through seeds, change the sliders, switch paper, and download a PNG.

This folder is not part of the built site. Astro only publishes `src/` and `public/`.

## Which seed made which image

The same seed and settings always produce the same image. Everything not listed uses the defaults in `ledger.js` (including `refWidth: 0`; rows that say `refWidth 1200` were made with that instead).

For new artwork, use `refWidth: 1200` (the viewer does this). Then a seed looks the same at any render size, so a small preview matches the final.

| File | Used for | Seed | Paper | Other settings | Size |
| --- | --- | --- | --- | --- | --- |
| `public/assets/art/cta.webp` | Olive marble behind the contact form and footer | 3 | olive | patterns.js drawMarmura, refWidth 1200 | rendered 1600×900, q66 |

To replace an image: open `viewer.html`, find a seed you like, download the PNG (or copy its settings and render at full size), convert it to WebP at the size above, and save it over the file in `public/assets/art/`.

## Photos and vector illustrations

| File | Used for | Source |
| --- | --- | --- |
| `public/assets/foto/orheiul-vechi.webp` | Home, behind the two file cards | posters/template1/99b49275….jpg, upscaled 4× with Real-ESRGAN x4plus, saved 2560×1440 |
| `public/assets/foto/cascada.webp` | Home folder tab 1 and the Produse informative page | posters/template1/fbe54569….jpg |
| `public/assets/foto/catedrala.webp` | About page cover | posters/template1/9ab9dad2….jpg |
| `public/assets/vector/ajutor.svg` | Home folder tab 2 | owl_token_olive.svg from logo_colorways.zip, recoloured olive and cream |
| `public/assets/vector/nota-1.svg` | Article: primul răspuns gratuit | Streamline Lagos "Documents 1", via `lagos.py` |
| `public/assets/vector/nota-2.svg` | Article: preț fix | Streamline Lagos "Collaboration 6", via `lagos.py` |
| `public/assets/vector/nota-3.svg` | Article: înainte de firmă | Streamline Lagos "Documents 2", via `lagos.py` |
| `public/assets/tondo/pilos.webp`, `minotaur.webp` | Medallions above "Trei pași" and "Note scurte" | marketing folder image-1794843896923.png and image-1794843883903.png |
| `public/assets/tondo/bufnita.webp` | Medallion above the FAQ | owl_token_olive.svg with the vase ground #C25618 |
| `public/assets/foto/covor.webp` | Woven carpet strip along the foot of the home photo, tiled | posters/template1/Generated Image November 30, 2026 - 8_55PM.jpg, cut at x 598 to one seamless 1324 px repeat |

Check that you have the rights to the three photos before publishing: they came from the poster folder with no licence attached.
`lagos.py` maps the Lagos colours to the palette (yellow #F2B266, orange #E8731F, maroon #2C2E22, white #FCF8F2) and traces them with vtracer. To add another, put the 400×400 PNG in `art/lagos/src/`, add it to the list at the bottom of `lagos.py`, and run `python3 art/lagos.py` from the site folder. Streamline's free illustrations need a credit on the site (CC BY 4.0); a paid Streamline licence does not.
