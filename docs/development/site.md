# Mock-up, "the sheet"

A copy of the look of [vincelinise.com](https://vincelinise.com), asked for by Antoine, with his own words, photos and projects. It lives in `.`.

![The home page](../screenshots/sheet.webp)
![The list of projects](../screenshots/sheet-projects.webp)
![A project's page](../screenshots/sheet-project.webp)
![The archive](../screenshots/sheet-archive.webp)

> Reading this as: a personal site for people who just met Antoine, in the style of vincelinise.com, ENERGY 2 / RHYTHM 3 / MOTION 2.

## Run it

```sh
npm run build:sheet
systemd-run --user --unit=rossi-mockup-2 --working-directory="$PWD" \
  -E HOST=<tailscale ip> -E PORT=5231 \
  -E SITE_DIR="$PWD/dist" -E NOTES_DIR="$PWD/notes/sheet" \
  "$(which node)" server/mockup.mjs
```

## Pages

| Address | What | Where |
|---|---|---|
| `/` | Home | `src/pages/Home.tsx` |
| `/projects` | Timeline of every project | `src/pages/Projects.tsx` |
| `/projects/<slug>` | One project | `src/pages/Project.tsx` |
| `/archive` | Old versions of the site and small old pages | `src/pages/Archive.tsx` |
| `/archive/<name>/` | The old sites themselves, plain files | [`archive/`](../../archive/README.md) |
| anything else | 404 | `src/pages/NotFound.tsx` |

`src/routes.ts` has the titles and descriptions. `scripts/pages.mjs` writes one finished HTML file per page. In the browser, `src/router.tsx` swaps the page on a click so the top bar stays where it is. Every link is a plain link, so it all works without that too.

### Add a project

1. Get its pictures ready: `node scripts/project-picture.mjs` prints how. They go to `projects/media/<slug>/`.
2. Add it to `projects/projects.json`. The fields are described in `src/projects.ts`.
3. `npm test` checks the fields, pictures, links and colours.
4. `npm run build:sheet`.

## What is copied and what isn't

The [comparison](compared.md) lists every part. The layout, proportions and the order of the sections follow his site. The code is written from scratch: [his repo](https://github.com/ecnivtwelve/vincelinise.com) is GPL-3.0 and its content is all rights reserved, so nothing from it is in here. The footer credits him.

Antoine is happy with how close it is. Copying his code would be allowed too, but then this whole site has to be GPL-3.0 and its source offered to anyone who asks.

## Reasons

| Choice | Why |
|---|---|
| White sheet on a blue sky | The idea being copied. The blues are the ones in Antoine's CV, so the site and the CV match |
| IBM Plex Sans | Light weights look good large, and it reads well small. Same as the original |
| Sentient italic, only in stickers, map labels and the footer name | It is the handwriting of the page. Used everywhere it would stop meaning anything |
| Cards, photos and polaroids hang over the edge of the sheet | It makes the page feel put together by hand |
| Pill buttons and nav | From the original. Cards, photos and the skill panel use 10 to 14 px corners instead |
| Orange only in the podesentar part | It is podesentar's own colour |
| The film on three phones | It shows what podesentar does instead of describing it |
| Map with two pins | Auckland and France explain most of the rest of the page |
| Projects as a timeline | Asked for. The dates say how much he makes, and the line gives the page one thing to follow |
| Archive in the top bar | The old sites are part of the story, and it's the only way to them |
| Icons behind the portrait | Things he actually uses or photographs: camera, sd card, servers, cat, boats, croissant |
| No smooth-scroll library | The browser's own scrolling is fine, and it keeps working with every input device |

## Motion

- The hero springs in once, in CSS, so it doesn't wait for JavaScript.
- Polaroids slide in with the scroll, stickers land once, the route draws itself, the pins ring three times.
- The film plays once (3.2 seconds), ends on the moon beside the tower and has a pause button. Nothing else runs for longer than that. The original's icons drift forever, these follow the mouse instead.
- With reduced motion on, only fades are left and the film waits for the button. Without JavaScript the whole page is still there.

## Words

Normal sentence case.

## Portrait

- `assets/source/portrait-cut.png` is the full-size cut-out. The background was removed on our own machines, and the white balance is the only other change: red x0.95, blue x1.14, in linear light. A full correction to the shirt (blue x1.34) made the skin pink.
- `pictures/portrait.webp`, `pictures/avatar.webp` and `source/cv-photo.png` are crops of it.

## CV

`public/cv.pdf` is Antoine's own CV, the same file he sends out, without his phone number. Nothing is covered up: the number and its icon are deleted from the page, the rows under it move up, and the cover letter page is gone. His age, school and workplace are in it, which is his choice.

When the CV changes:

```sh
python3 -m venv /tmp/cv && /tmp/cv/bin/pip install pikepdf
/tmp/cv/bin/python scripts/public-cv.py <his.pdf> public/cv.pdf
```

The script stops if the contact part of the CV has a different layout, instead of guessing. Open the result before publishing it.

## Worth knowing

- **No CSS `filter` on the logos.** Each has a grey file of its own in `assets/brand`, and the two are faded over each other. The filter once looked like it crashed Safari's engine, but that was the test browser on the Pi (see below).
- **Things that change place are piled up, not swapped.** Skills and photos are all in the page, and the next one fades in over the last one. Nothing goes blank in between and the height never jumps. Words fade out first, because two texts on top of each other look broken.
- **The route on the map is measured** from where the two pins are, so it meets them at every width.
- **The footer needs `display: flow-root`.** Without it the big name's negative margin leaks out and the letters float above the edge.
- **Hover styles are inside `@media (hover: hover)`,** otherwise they stick after a tap on a phone.

## Checked on 1 January 2027

| Engine | What | Sizes |
|---|---|---|
| Chromium | every page | 320, 393, 820 and 1440 wide, the home page, list and archive at 11 widths from 320 to 1920 |
| WebKit (Safari's engine) | every page | 13 widths for the projects, 393, 820 and 1440 for the archive, 393 and 1674 for the home page |
| Firefox | home, list, Kestrel, archive | 393, 820 and 1440 for the list and Kestrel, 1280 for the rest |

- No sideways scrolling, no clipped text and no console errors at any of them. Buttons and links outside running text are at least 44 px by touch.
- Moving between pages, back and forward, the place in the list, pictures, the archive and the way back from an old site were clicked through in all three.
- All 176 links to our own pages and files and 81 to other sites answer 200.
- Normal text is above 4.5:1. The light end of the blue sticker is 3.35:1, on large text.
- Tab stops, all with a ring and in view: 39 on the home page, 31 on the list, 27 on the archive, 24 on Kestrel.

Not checked on a real iPhone, iPad or Mac.

Running Playwright's WebKit on the Pi: set `WEBKIT_SKIA_ENABLE_CPU_RENDERING=1`. Without it the page dies now and then with "Could not negotiate a suitable buffer format", which is the Pi's video driver and not the site.

Map outlines: Natural Earth, public domain. Icons: Material Symbols (Apache 2.0) and Simple Icons (CC0).
