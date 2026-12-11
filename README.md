# LegalConsult.md: new website (MVP 1.5)

The informational website for LegalConsult.md, in Romanian. Built with Astro 7 as a static site.

```bash
npm install
npm run dev       # http://localhost:4321
npm run build     # static site in dist/
npm run preview   # serve dist/
```

Needs Node 22.12 or later.

## Pages

| Route | What it is |
| --- | --- |
| `/` | hero, products, three steps, latest blog posts, FAQ |
| `/produse` | Produse informative: the four services and prices, how pricing works, FAQ |
| `/despre` | about the firm, the consultant, principles, office |
| `/blog` | blog, with category filters |
| `/blog/[slug]` | one page per file in `src/content/insights/` |
| `/contact` | contact details, next steps, contact form, office |
| `/termeni`, `/confidentialitate` | legal pages |
| `/404` | not found |

## Where to edit

| What | File |
| --- | --- |
| All page copy, prices, contact details, menus, SEO | `src/content/site.json` |
| News articles | `src/content/insights/*.md` (one file per article; copy one to add a new one) |
| Article author | `src/content/lawyers/legalconsult.md` |
| Colours (incl. the orange accents and folder colours) and type scale | `src/styles/tokens.css` |
| Logo (`lc-icon.svg`) and favicon | `public/brand/`, `public/favicon.svg`, `public/favicon.png` (unused logo variants are kept in `art/brand/`) |
| Social share image | `public/og/legalconsult.png` |
| Images | Photos in `public/assets/foto/`, vector illustrations in `public/assets/vector/`, the generated marble in `public/assets/art/`; details in `art/README.md` |

To publish a new article: copy any file in `src/content/insights/`, change `slug` (also the file
name), `title`, `date`, `category` and the five sections. Use one of the categories in
`site.json` → `insights.filters`, or add a new one there. Set `featured: true` on the one article
that should lead the blog page (only one at a time).

## Before going live

- **Forms are not connected.** Both forms (contact page and the block above the footer) have an
  empty `action` in `site.json` (`contact.form.action`, `chrome.cta.form.action`). Empty, they show
  "Trimis" without sending anything. Connect them to your form or email service when ready.
- **Review the three news articles.** They are drafts built only from what the current site says.
- **Review `/termeni` and `/confidentialitate`.** They are short working versions and are marked as
  such. Add the firm's legal name and any required details.
- **Images.** The three photos came from the poster folder with no licence attached. Confirm you have the rights before publishing (see `art/README.md`).
- **Illustration credit.** The Streamline Lagos illustrations (`public/assets/vector/nota-*.svg`) need a visible credit on the site if you use them under the free CC BY 4.0 licence. No credit is shown yet (see `THIRD_PARTY_LICENSES.txt`).
- **Domain.** `site` in `astro.config.mjs` is `https://legalconsult.md`, used for canonical URLs, the
  sitemap and `robots.txt`.
- **Russian version** (`/ru` on the current site) is not built yet.

## Deploy

Any static host. On Vercel or Netlify, import the repository; the build command is `npm run build`
and the output is `dist/`. `vercel.json` turns on clean URLs (`/despre`, not `/despre.html`).

## Design notes

- Headings: Libre Caslon Display; small headings and prices: Libre Caslon Text; body: Geist; folder-tab labels: Cutive Mono. Set in `src/styles/fonts.css` and `src/styles/tokens.css` (`--display`, `--serif`).
- Accent colours come from the live site: `--orange` for buttons, `--orange-ink` for accent text. Folders use `--folder` and `--folder-off`.
- Olive (`--olive`, from the first design) is the colour of the dark blocks: the contact block and footer sit on generated olive marble. Folder-tab labels are typed in Cutive Mono, list dividers are double rules (`--rule`), and the orange seal (`public/brand/lc-seal.png`) marks the step where a price is confirmed in writing.
- Motion is limited to the home hero on load (`src/scripts/fx/appear.js`). Other sections no longer fade in on scroll.

## Commands

File management and cleanup (`make help` lists them):

| Command | What it does |
| --- | --- |
| `make status` | Branch, changed and untracked files |
| `make tree` | Project file tree, without build and dependency folders |
| `make clean` | Delete build output (`dist/`, `.astro/`), caches, logs and temp files |
| `make clean-deps` | Delete `node_modules/` (run `npm install` afterwards) |
| `make clean-os` | Delete `.DS_Store` and other OS junk files |
| `make reset-check` | Preview what `git clean` would delete (deletes nothing) |
| `make large-files` | List tracked files over 1 MB |
| `make check-secrets` | Fail if a `.env` or key file is tracked |

## Rules

1. This README is the source of truth. Build only what it describes; ask before anything else.
2. Never commit `.env`, keys, or client documents. Run `make check-secrets` before pushing.
3. Work on a branch and merge through a pull request. Keep `main` deployable.
4. Update this README when pages, commands, or the "Before going live" list change.

## Licence

Code: all rights reserved, no open-source licence. Fonts (Geist, Libre Caslon): SIL Open Font License 1.1, see `THIRD_PARTY_LICENSES.txt`.
