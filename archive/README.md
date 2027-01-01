# Archive

Old versions of rossi.nz and small pages from 2023 to 2025, as plain files. `scripts/pages.mjs` copies this folder to
`/archive/` on the site. The page that lists them is `designs/sheet/src/pages/Archive.tsx`, and its words are in
`designs/sheet/src/archive.ts`.

The originals are in `Antoinenz/rossi-nz-archive` (private) and `Antoinenz/Antoine-Rossi`. These are copies that were
changed so they work here, load nothing from other sites where that could be helped, and show nothing private.

Changed on every page: `noindex`, and a button back to the archive (`back.css`).

| Folder | From | What was changed |
| --- | --- | --- |
| `homepage/2020` | CMSimple backup of 20 December 2020 | Static pages instead of PHP. Out: email address, school link, ringtone file, search box, legal links. |
| `homepage/2023` | CMSimple content from 2023 | The same. Also out: phone number, Discord, playlists, a form, a page about somebody else, one sentence about other people, two photos that are missing. |
| `homepage/2025` | `public_html/mine/index.html` | Out: age, home IP address. The list of projects comes from `projects.tsv` instead of a live Google Sheet, with only the ones that still open. Email is hello@rossi.nz. |
| `homepage/2026` | antoinerossi.nz | The same list treatment. Out: age, privacy link. The page no longer scrolls sideways on a phone. |
| `change-log` | `mine/change_log` | Out: Google Analytics, Discord link, two entries about other people. |
| `clock` | `mine/clock` | Font and icons are local. |
| `time-alive` | `mine/time_alive` | Nothing else. |
| `image-styler` | `mine/image_styler` | jQuery is local. |
| `checkbox` | `mine/checkbox` | Nothing else. |
| `invite` | `invite` | jQuery is local, smaller background. |
| `multiple-windows` | `mine/multipleWindow3dScene` | Nothing else. By [bgstaal](https://github.com/bgstaal/multipleWindow3dScene), MIT. |
| `page-not-found` | `404.shtml` | Icons are local. The system font instead of PolySans Trial, which can't be handed out. |
| `video-compressor` | `mine/videocompressor` | It had stopped working. ffmpeg.wasm's small part is local now and the big part (`@ffmpeg/core`, 32 MB) still comes from jsDelivr when somebody picks a video. |

## Left out

- `mine/amazon`: copies Amazon's sign-in page. Browsers and hosts treat that as phishing, whatever it was for.
- `mine/spotify-videos`: has a Google API key in it.
- `mine/mindreader`: downloads a Windows program, and quotes real people who never said that.
- `mine/surface`: 22 MB of Microsoft's own videos.
- `mine/blackmarket`, `mine/gender_calculator`, `mine/newproject`, `mine/roblox`: jokes that don't read well next to a CV.
- `mine/guess-the-song`, `mine/energymonitor`, `mine/bustimetable`, `surf`, `shortlink`: need a server or a feed that's gone.
- Pages made for family.

## Fonts and libraries

`lib/fonts`: DM Sans, Instrument Serif, Inter, Source Code Pro and Gmarket Sans (SIL Open Font License), Second Quotes by
Brandsemut (free for personal use). `lib/fontawesome`: Font Awesome Free 6.7.2. `lib/jquery*`: MIT.
`homepage/style`: the fhs-simple template for CMSimple_XH by fhs, with Open Sans.
