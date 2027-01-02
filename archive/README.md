# Archive

Old versions of rossi.nz and small pages from 2023 to 2025, as plain files. `scripts/pages.mjs` copies this folder to
`/archive/` on the site. The page that lists them is `src/pages/Archive.tsx`, and its words are in
`src/archive.ts`.

The originals are in `Antoinenz/rossi-glow` (private) and `Antoinenz/Antoine-Rossi`. These are copies that were
changed so they work here, load nothing from other sites where that could be helped, and show nothing private.

Changed on every page: `noindex`, and a button back to the archive (`back.css`, and `back.js` so the list is where you left it).
Fonts only have the letters these pages use, as WOFF2.

| Folder | From | What was changed |
| --- | --- | --- |
| `homepage/2020` | CMSimple backup of 20 December 2020 | Static pages instead of PHP. Out: email address, school link, ringtone file, search box, legal links. |
| `homepage/2023` | CMSimple content from 2023 | The same. Also out: phone number, Discord, playlists, a form, a page about somebody else, one sentence about other people, two photos that are missing. |
| `homepage/2025` | `public_html/mine/index.html` | Out: age, home IP address. The list of projects comes from `projects.tsv` instead of a live Google Sheet, with only the ones that still open. Email is hello@rossi.nz. |
| `homepage/2026` | antoinerossi.nz | The same list treatment. Out: age, privacy link. The page no longer scrolls sideways on a phone. |
| `change-log` | `mine/change_log` | Out: Google Analytics, Discord link, two entries about other people. Inter is there now: the page asked for it, but the file was never online. |
| `clock` | `mine/clock` | Font and icons are local. |
| `time-alive` | `mine/time_alive` | Nothing else. |
| `image-styler` | `mine/image_styler` | jQuery is local. |
| `checkbox` | `mine/checkbox` | Nothing else. |
| `encryptit` | `mine/encryptit`, `Antoinenz/encryptit` | Fonts, icons, anime.js and JSZip are local. Picking files with the buttons, and the messages under the form, didn't work any more. |
| `invite` | `invite` | jQuery is local, smaller background. |
| `multiple-windows` | `mine/multipleWindow3dScene` | Nothing else. By [bgstaal](https://github.com/bgstaal/multipleWindow3dScene), MIT. |
| `mind-reader` | `mine/mindreader` | The download comes from the releases of `Antoinenz/mindreader` and not from here: browsers put domains that hand out an unsigned `.exe` on blocklists. Out: reviews "by" real people who never wrote them, and the thank-you page with a video of how to click past the Windows warning. |
| `surf` | `surf.rossi.nz` | Video.js is local. The forecast still comes from Windguru, and the camera from the company that runs it. Out: two cameras and a monthly PDF about the locks that are gone, and a script of Adobe's that did nothing. |
| `surface` | `mine/surface` | Videos from 22 MB to 0.5 MB. The close buttons and one video pointed at files that didn't exist. "Buy Now" goes to the Surface page, because the products are gone. Videos, pictures and descriptions are Microsoft's. |
| `page-not-found` | `404.shtml` | Icons are local. PolySans Trial may be used here but not handed out, so it isn't in the repo: `lib/fonts/private` is ignored by git, and has to be there when the site is deployed. The originals are at media.rossi.nz/fonts/polysans. Without them it's Host Grotesk, which looks almost the same. |
| `video-compressor` | `mine/videocompressor` | It had stopped working. ffmpeg.wasm's small part is local now and the big part (`@ffmpeg/core`, 32 MB) still comes from jsDelivr when somebody picks a video. |

## Here, but not in the list

`checkbox` and `multiple-windows` stay online at their addresses. Antoine doesn't want them promoted.

## Left out

- `mine/amazon`: copies Amazon's sign-in page. Browsers and hosts treat that as phishing, whatever it was for.
- `mine/spotify-videos`: has a Google API key in it.
- `mine/blackmarket`, `mine/gender_calculator`, `mine/newproject`, `mine/roblox`: jokes that don't read well next to a CV.
- `mine/guess-the-song`, `mine/energymonitor`, `mine/bustimetable`, `shortlink`: need a server or a key that's gone.
- `mine/tunetrace`, `mine/text-to-spotify`, `mine/spotify-assistant`: need to sign in with Spotify, through apps that were set up for the old addresses.
- `status.rossi.nz`, `mine/serverstatus`: a list of servers at home that are gone, with their address.
- `me.rossi.nz`: links to social media. The home page has the ones that matter.
- `downloadanything`: a first draft of downloadanything.nz, which is live.
- `mine/custom cursor`, `mine/php-form`, `mine/site_map`, `mine/music`, `mine/opentabs`: exercises with filler text.
- Monster Prod (`Antoinenz/monsterprod85.github.io`): the site of a group, so not only Antoine's to put here.
- Pages made for family.

Nothing here loads from `media.rossi.nz` any more, and nothing else of Antoine's does. Only old pages that are left out did.

## Fonts and libraries

`lib/fonts`: DM Sans, Host Grotesk, Instrument Serif, Inter, Source Code Pro and Gmarket Sans (SIL Open Font License), Second Quotes by
Brandsemut (free for personal use). `lib/fontawesome`: Font Awesome Free 6.7.2. `lib/jquery*`, `encryptit/anime.min.js`, `encryptit/jszip.min.js`: MIT.
`lib/video-js`: Apache 2.0.
`homepage/style`: the fhs-simple template for CMSimple_XH by fhs, with Open Sans.
