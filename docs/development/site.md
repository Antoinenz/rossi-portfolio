# The site

A clone of [vincelinise.com](https://vincelinise.com), asked for by Antoine, with his own words, photos and projects, and a dark theme.

![The home page](../screenshots/home.webp)
![The list of projects](../screenshots/projects.webp)
![A project's page](../screenshots/project.webp)
![The archive](../screenshots/archive.webp)

> Reading this as: a personal site for people who just met Antoine, in the style of vincelinise.com, ENERGY 2 / RHYTHM 3 / MOTION 2.

## Run it for review

```sh
npm run build:mockup
systemd-run --user --unit=rossi-mockup-2 --working-directory="$PWD" \
  -E HOST=<tailscale ip> -E PORT=5231 "$(which node)" server/mockup.mjs
```

This build has a button for leaving notes on anything on the page (`src/mockup`). `server/mockup.mjs` keeps them in `notes/notes.json`, which isn't in git. Set `"done": true` on a note once it's dealt with, and it's hidden. None of this is in `npm run build`.

## Folders

| Folder | What |
|---|---|
| `src` | The pages and their parts |
| `assets` | Pictures, icons and fonts the pages import |
| `public` | Files with a fixed address: the CV, the icons, the [brand](../brand/README.md) files |
| `projects` | The list of projects and their pictures |
| `covers` | What the projects' covers are drawn from |
| `archive` | The old sites |
| `server` | The server of the real site, and the small one for reviews |
| `scripts`, `deploy` | Writing the pages, preparing pictures, sending it to the server |

## Pages

| Address | What | Where |
|---|---|---|
| `/` | Home | `src/pages/Home.tsx` |
| `/projects` | Every project, newest first | `src/pages/Projects.tsx` |
| `/projects/<slug>` | One project | `src/pages/Project.tsx` |
| `/archive` | Old versions of the site and small old pages | `src/pages/Archive.tsx` |
| `/brand` | Icon, name, colours and fonts, with files | `src/pages/Brand.tsx`, [the guide](../brand/README.md) |
| `/privacy` | What is counted and kept | `src/pages/Privacy.tsx`, [the facts](../legal/privacy.md) |
| `/fr`, `/fr/projects`… | The same pages in French | [French](#french) |
| `/archive/<name>/` | The old sites themselves, plain files | [`archive/`](../../archive/README.md) |
| `/<name>/` | Whole sites of other projects, not in this repo | [The server](server.md#put-up-a-whole-site) |
| anything else | 404 | `src/pages/NotFound.tsx`, and [other errors](server.md#when-something-goes-wrong) |

`src/routes.ts` has the titles and descriptions. `scripts/pages.mjs` writes one finished HTML file per page. In the browser, `src/router.tsx` swaps the page on a click so the top bar stays where it is. Every link is a plain link, so it all works without that too.

The finished site is served by [a small Node program](server.md) that also lets agents [change the projects](projects-mcp.md).

### Add a project

On the real site an agent does it [over MCP](projects-mcp.md). In the repo:

1. Get its pictures ready: `node scripts/project-picture.mjs` prints how. They go to `projects/media/<slug>/`.
2. Add it to `projects/projects.json`. The fields are described in `src/projects.ts`.
3. `npm test` checks the fields, pictures, links and colours.
4. `npm run build:mockup`.

### French

Every page is also at `/fr`. A component asks `useLanguage()` for `t("English", "Français")`, and `to("/projects")` for a link that stays in the same language. What a project says is in its `fr` field in `projects.json`: the English on the left, the French on the right. Words that most projects have, like "Desktop app", are in `src/usual.ts`. Anything without French is shown in English.

- It's written the way Antoine talks: tu, short sentences, `« »` for quotes. `pick` in `src/language.ts` puts in the spaces that may not break.
- A browser that's in French gets the French page, until somebody picks a language in the footer. The script for that is in `index.html`.
- The CV, the old sites and the notes of a release stay as they are, and the page says so.
- Shared links have French pictures: the second half of `brand/share.html`.

### Filters

The list of projects has three buttons: Desktop, Web and Phone. Pressing one fills it and shows only those, and pressing it again shows everything. They're centred on phones. `src/filters.ts` decides by a project's `kind`, so there is nothing to fill in. The choice is in the address (`?show=web`), and going back finds the list as it was.

### What's new

A project with a link to its GitHub releases shows the version and up to five changes at the end of its page. The server takes the first sentence of each bullet in the notes of the newest release (`newsFrom` in `server/downloads.ts`), and leaves out how to install it. Without bullets there is no such part.

### Frames in frames

When a picture or a box sits in another one, they share a centre: **outer corner = inner corner + the room between them**, border included, and the room is the same on every side.

| | Outer | Room | Inner |
|---|---|---|---|
| Photos on the home page | 20 | 15 + 1 border | 4 |
| Panel of a skill | 20 | 11 + 1 border | 8 |
| Cards with a cover | 12 | 1 border | 11 |
| Top bar, and the photo in it | 24, or 28 before you scroll | 6, or 10 | 18 |

Screenshots of windows and phones with see-through corners get `"cut": true` from `scripts/project-picture.mjs`. They keep their own shape, and the line and the shadow go around that (`vl-own-shape` in `src/globals.css`). Covers follow the same rule.

### Covers

The picture on top of a project's page is also the one in the list, and for three of them on the home page. They are drawn in `covers/covers.html`, one section per project, from real material: screenshots, the layers of an app's own icon, or the app itself running. To change one, edit its section and run

```sh
PLAYWRIGHT=<folder with playwright installed> node covers/shoot.mjs <slug>
```

It writes the WebP files and prints the `banner` and the `phone` for `projects.json`. `phone` is the same cover drawn again for a narrow screen, 432 by 288, with fewer and bigger things on it. It's shown up to 519 pixels wide, and a project without one shows its `banner` there. Its section is called `<slug>-phone`. The top bar hangs over the top of the cover and the icon over the bottom, and the comment in `covers.html` says how much room to leave. Phones go in Apple's own frame.

OpenAir's terminal comes from `cargo run -p openair-tui --example screens` in its repo, with the colours kept. Still Here's popup is the extension in Chromium. SwiftDenon and remoteapps only run on a Mac, so theirs are made from the layers of their icons.

### Downloads

A project that links to its releases on GitHub gets a download button by itself. It starts the file for the visitor's computer, and the server [finds out which one](server.md#downloads). The line under it has the version, the size and a link to all the files.

None of these apps run on a phone, so there the button is "Send to your computer", which opens the phone's own share sheet with the address of the page.

`src/components/Project/Actions.tsx` has the buttons. In a review build they ask the real site.

## What is copied and what isn't

The layout, components, animations and styles are his code, from [his repo](https://github.com/ecnivtwelve/vincelinise.com), moved from Next.js to Vite. It's GPL-3.0, so this repo is too: see [LICENSE](../../LICENSE) and [NOTICE.md](../../NOTICE.md). Once the site is public, its source has to be available under the same licence, because visitors get the code in their browsers.

His photos, texts, map, logos and the drawing of his name are all rights reserved and aren't in here. The [comparison](compared.md) lists what differs and why.

## Reasons

| Choice | Why |
|---|---|
| White sheet on a blue sky | The idea being copied. The colours are his |
| IBM Plex Sans, and Sentient italic only in the stickers and the footer name | The same as the original. Sentient is the handwriting of the page, and used everywhere it would stop meaning anything |
| Dark theme | Asked for. It follows the system, and the button in the footer changes it. The night sky is the same gradient in the blue of the stickers |
| Orange only in the Podesentar part | It is Podesentar's own colour |
| Map with two pins | Auckland and France explain most of the rest of the page. The line starts in Auckland, where he lives |
| Archive in the top bar | The old sites are part of the story, and it's the only way to them |
| Icons behind the portrait | Things he does: photos, video, code, design, sound, food |
| Katsu on the error pages | The sheet becomes the wall he sat on in Antoine's own photos. Three poses for three pages: looking around, head down, waiting. At night the moon is what he stands out against |

Each project page takes its colours from the project's `accent`, in both themes.

## Motion

All of it comes from the original: things spring in once when they come into view, polaroids turn a little with the scroll, the route draws itself, the top bar narrows once the page moves, and [Lenis](https://lenis.dev) smooths the scrolling.

On a touch screen the polaroids don't follow the scroll. They slide in once, as a CSS transition that starts when the photo is ready to draw. Following the finger took a calculation for every frame, and that looked choppy on a phone.

The lines in the lists of projects and old sites come up when you scroll down to them, in `src/appear.ts`. Each one waits up to half a second for its picture, and a picture that takes longer fades in after it. The ones on the first screen are just there.

A project's cover grows from the list into its page, and shrinks back when you go back. `src/grow.ts` lays copies over the page for that: of the old page, which fades, of the cover, whose size and corners change together, and of the icon, which springs up a moment later. The real ones wait out of sight until the copies have landed on them. A view transition can't do it, because that stretches a picture of the cover, corners included. It only happens when the cover is on the screen, and with reduced motion the page just changes.

The portrait comes in with plain CSS keyframes. It was animated from a script before, and a phone once left it at half its size.

The icons behind the portrait and the pins on the map keep moving, as on his site. With reduced motion on they stand still, nothing slides and scrolling is the browser's own. Without JavaScript the whole page is still there.

## Words

Normal sentence case, his choice. How they should sound is in the [brand guide](../brand/README.md#words).

## Portrait

- `assets/source/portrait-cut.png` is the full-size cut-out. The background was removed on our own machines, and the white balance is the only other change: red x0.95, blue x1.14, in linear light. A full correction to the shirt (blue x1.34) made the skin pink.
- `pictures/portrait.webp` and `source/cv-photo.png` are crops of it, and so is `pictures/avatar.webp`, which `node scripts/avatar.mjs` makes. The head sits a little above the middle, on purpose.

## Katsu

`katsu-looking`, `katsu-sniffing` and `katsu-waiting` in `assets/pictures` are cut out of three photos in the [gallery](https://portfolio.rossi.nz/c/katsu). They are level with the wall he sat on and end exactly at its top, so he sits on anything with a straight edge.

## CV

`public/cv.pdf` is Antoine's own CV, the same file he sends out, without his phone number. Nothing is covered up: the number and its icon are deleted from the page, the rows under it move up, and the cover letter page is gone. His age, school and workplace are in it, which is his choice.

When the CV changes:

```sh
python3 -m venv /tmp/cv && /tmp/cv/bin/pip install pikepdf
/tmp/cv/bin/python scripts/public-cv.py <his.pdf> public/cv.pdf
```

The script stops if the contact part of the CV has a different layout, instead of guessing. Open the result before publishing it.

## Search and shared links

`scripts/pages.mjs` adds these to every page, so a project added over MCP gets them too:

- Title, description and canonical address. Embeds get a shorter title, because they already say whose site it is
- A picture for shared links. `brand/share.mjs` draws the ones of the home page, the lists and the brand page from `brand/share.html`. A project gets its cover as a 1200 by 630 JPEG, because not every chat app reads WebP
- The same for every old site in the archive, with its screenshot. They ask search engines to stay away, but a shared link looks right. The tags are only in the copy that's served, not in `archive/`
- A colour for the browser's own bar and the edge of an embed: the sky, or the project's accent
- Facts for search engines, from `src/search.ts`: who the site is about, its name, the list of projects, and what each one is. They only say what the page itself says
- `sitemap.xml` and `robots.txt`. The error pages and the archive's old sites ask not to be indexed

## Old addresses

The old site was at `rossi.nz/mine/`. Its small pages move to the archive, see `before` in `server/public.ts`. `/mine` itself is the home page and doesn't move: `/` used to send people there for good, and a browser that remembers that would otherwise go back and forth forever. `src/main.tsx` then puts `/` in the address bar, and the server sends `Clear-Site-Data` so the browser forgets the old redirect.

## Worth knowing

- **Going back** returns to where you were on the page. `src/router.tsx` keeps the height for each step in the browser's history, and it survives a reload.
- **Colours** are variables with `light-dark()` in `src/globals.css`, and `color-scheme` picks the side. `index.html` sets `data-theme` before the first paint, so the wrong theme never flashes.
- **`src/components/Image.tsx`** does what `next/image` does for him: sizes, a placeholder, and no jump when the picture arrives.
- **Tap areas** are made bigger with `after:` on small links, so nothing looks different.
- **The photo viewer** is lightGallery, in the page from the start. Without JavaScript a photo opens as a file.

What was tested is in the [check](check.md).

Running Playwright's WebKit on the Pi: set `WEBKIT_SKIA_ENABLE_CPU_RENDERING=1`. Without it the page dies now and then with "Could not negotiate a suitable buffer format", which is the Pi's video driver and not the site.

Where the map, icons and logos come from is in [NOTICE.md](../../NOTICE.md).
