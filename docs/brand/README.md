# Brand

<img src="../../public/brand/icon.svg" width="96" height="96" alt="A white A whose legs run off the edge of a blue circle">

What rossi.nz looks and sounds like, and why. The short version for visitors is at [`/brand`](../../src/pages/Brand.tsx).

![The brand page](../screenshots/brand.webp)

## Icon

The A comes from antoinerossi.nz. Antoine asked to keep it and change it slightly:

| Changed | Why |
|---|---|
| Blue sky behind it instead of off-white | The site is a white sheet on a blue sky, so the icon is a white letter on the same sky |
| Blue on top, paler lower down | How a clear sky looks, and how the background of every page runs |
| Legs 16 wide instead of 14, in a circle of 96 | The old ones went grey at 16 px |
| Crossbar from 60 to 72 | That's whole pixels at 16, 32 and 48, so the edge is sharp in a browser tab |
| A true circle | The old one was 90 by 89 |

The legs still run off the edge. That's what makes it his A and not any A, so never shrink the letter to fit inside the circle.

Use:

- Smallest size: 16 px.
- Empty space around it: a quarter of its width.
- Don't tilt it, outline it or give it another colour. Only stickers tilt.

### Files

In [`public/brand`](../../public/brand), all with an SVG and a PNG:

| File | For |
|---|---|
| `icon` | Nearly everything. The A is filled with white, so it also works on dark |
| `icon-ink`, `icon-white` | One colour, for print or next to a colour that clashes. The A is see-through |
| `icon-square` | Places that cut their own shape: profile pictures, home screens |
| `name-ink`, `name-white` | The name, for big sizes |
| `icon-192`, `icon-512`, `icon-square-192`, `icon-square-512` | Only PNG, for places that ask for a size |

`share.jpg`, for links that get shared, is drawn from `brand/share.html` with `node brand/share.mjs`.

`favicon.svg`, `favicon.ico` (16, 32 and 48) and `apple-touch-icon.png` are one folder up, where browsers look for them. Browsers hold on to an icon for weeks, so the build puts a piece of its contents in its address (`/favicon.svg?v=…`): a new icon has a new address, and gets fetched.

All of them are drawn by one script. Change the shape there, never in a file:

```sh
node brand/build.mjs
```

If he ever makes an app under his own name, it needs an Icon Composer `.icon` with the sky and the A as layers, not one of these PNGs.

## Name

"Antoine Rossi" in Sentient Medium Italic when it's big, like in the footer. Next to the icon, or small, IBM Plex Sans Bold.

## Colours

They are variables in [`globals.css`](../../src/globals.css). A test checks that the brand page shows the same ones.

| | Day | Night | For |
|---|---|---|---|
| Blue | `#0054DB` | `#0054DB` | Buttons, stickers |
| Link | `#0054DB` | `#8FB9FF` | Links |
| Light blue | `#5D9BFF` | `#5D9BFF` | The end of a sticker, the low part of the icon. Never behind white text on its own (2.8 to 1) |
| Ink | `#26214D` | `#ECEAF9` | Text |
| Paper | `#F9FBFF` | `#19163A` | The sheet |
| Card | `#FFFFFF` | `#231F4B` | The top bar and boxes on the sheet |
| Sky | `#91B3E9` | `#24468C` | Top of the background |
| Background | `#E1E7F0` | `#0F0D1F` | Bottom of it |

Text on paper is 14.4 to 1 by day and 14.5 to 1 by night, links are 6.2 and 8.7. All of that is well over the 4.5 that WCAG AA asks for.

The day colours are the ones of vincelinise.com, which the site is built on. The night ones, the icon and its gradient were made for this site. A project's page takes its colour from the project, see `accent` in [`projects.ts`](../../src/projects.ts).

## Type

| Font | For | Licence |
|---|---|---|
| IBM Plex Sans | Everything | SIL Open Font License |
| Sentient Medium Italic | Stickers and the name, nothing else | ITF Free Font License, from Fontshare |

Big titles are light (300), smaller titles semibold (600), text regular (400). Titles are set a bit tighter (`tracking-tight`). Used everywhere, Sentient would stop meaning anything.

## Stickers

The one thing that makes a page look like this site. A word in a title goes on a blue label that lands with a bounce and ends up one degree to the left.

- One loud one per title (white on blue), and at most one quiet one with it (blue on pale blue).
- On the word that matters, one to three words long.
- Never on normal text, buttons or the icon.

In the code: [`Highlight`](../../src/components/Highlight/Highlight.tsx).

## Pictures

- The portrait stands in a blue circle and his head sticks out of the top. Nothing about his face, body or clothes is changed, only the background and a small white balance correction.
- Photos are his own, with no text or logo on top. Small ones look like polaroids and lean a few degrees.
- Project covers are made from the real thing: screenshots, the app's own icon, the app running. See [Covers](../development/site.md#covers).
- No stock photos, and no generated ones.

## Words

- Normal capital letters. New Zealand spelling: colour, licence.
- Say what it does first, then how it's made. "Gets a video under 10 MB, so you can send it on Discord."
- Short words, short sentences, "I" and not "we". Tachyon Studios is the one with a brand voice, this is a person.
- A joke is fine when it's about himself.
- Nothing he can't back up: no numbers without a source, no "blazing fast", no "passionate about".
- No em dashes.
- Left out on purpose: his age, his school, where he works, his phone number and other people's names.

## Not to be confused with

Tachyon Studios has its own brand, in `tachyon-studios/brand`. Its apps use that one, also when they're listed here.
