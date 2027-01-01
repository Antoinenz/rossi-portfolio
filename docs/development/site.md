# Mock-up, "the sheet"

A copy of the look of [vincelinise.com](https://vincelinise.com), asked for by Antoine, with his own words, photos and projects.

![The top of the mock-up](../screenshots/sheet.webp)

> Reading this as: a personal site for people who just met Antoine, in the style of vincelinise.com, ENERGY 2 / RHYTHM 3 / MOTION 2.

## Run it

```sh
npm run build:sheet
systemd-run --user --unit=rossi-mockup-2 --working-directory="$PWD" \
  -E HOST=<tailscale ip> -E PORT=5231 \
  -E SITE_DIR="$PWD/dist" -E NOTES_DIR="$PWD/notes/sheet" \
  "$(which node)" server/mockup.mjs
```

## What is copied and what isn't

The layout, proportions and the order of the sections follow his site. The code is written from scratch: [his repo](https://github.com/ecnivtwelve/vincelinise.com) is GPL-3.0 and its content is all rights reserved, so nothing from it is in here. The footer credits him.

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
| Icons behind the portrait | Things he actually uses or photographs: camera, sd card, servers, cat, boats, croissant |
| No smooth-scroll library | The browser's own scrolling is fine, and it keeps working with every input device |

## Motion

- The hero springs in once, in CSS, so it doesn't wait for JavaScript.
- Polaroids slide in with the scroll, stickers land once, the route draws itself, the pins ring three times.
- The film plays once (4 seconds) and has a pause button. Nothing else runs for longer than that. The original's icons drift forever, these follow the mouse instead.
- With reduced motion on, only fades are left and the film waits for the button. Without JavaScript the whole page is still there.

## Words

Normal sentence case.

## Portrait and CV

- `assets/source/portrait-cut.png` is the full-size cut-out. The background was removed on our own machines, and the white balance is the only other change: red x0.95, blue x1.14, in linear light. A full correction to the shirt (blue x1.34) made the skin pink.
- `pictures/portrait.webp`, `pictures/avatar.webp` and `source/cv-photo.png` are crops of it.
- `public/cv.pdf` is made from the private CV repo, which needs `npm ci` once, and takes about a minute on the Pi:

```sh
CHROME=/path/to/chrome node scripts/public-cv.mjs <checkout of Antoinenz/cv>
```

It leaves out the phone number, age, school names, the name of the bakery and every cover letter. Check the PDF before publishing when the CV changes: the script matches on those names.

## Checked on 1 January 2027

- 360, 390, 820, 1024, 1280x640, 1440 and 1600 wide: no sideways scrolling, no clipped text, every button and link outside running text is at least 44 px tall.
- Every link, tab, photo and button pressed, by mouse and keyboard. All 14 outside links answer 200.
- Lowest contrast on normal text is above 4.5:1. The light end of the blue sticker is 4.46:1, on text over 30 px.
- 37 tab stops, all with a visible ring. No console errors.

Map outlines: Natural Earth, public domain. Icons: Material Symbols (Apache 2.0) and Simple Icons (CC0).
