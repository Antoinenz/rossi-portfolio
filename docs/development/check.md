# Mock-up check

The antislop delivery gate for `.`, 1 January 2027. Run again with the project pages and the archive in it. Tested in headless Chromium, WebKit and Firefox against the served build.

Override, asked for by Antoine: copy vincelinise.com. That covers R-30 (clone), the pill buttons, and the photo mosaic.

## Hard gate

| Rule | Result |
|---|---|
| R-02 em dashes | PASS, none in the rendered text |
| R-03 mobile | PASS, no sideways scrolling or clipped text from 320 to 1920 wide on the three main pages, and from 320 to 1440 on each project, sizes listed in [site.md](site.md). Targets are at least 44 px |
| R-17, R-36 numbers and claims | PASS, 18,905 km is worked out from the two coordinates. Figures on the project pages come from each project's README |
| R-18 testimonials | PASS, there are none |
| R-23 assets | PASS, pictures and icons come from each project's repo or its live site. A project without an icon gets its first letter, one without a picture gets its own colours. The portrait is Antoine's own photo, with the background removed and the white balance corrected |
| R-24, R-26 links and controls | PASS, three pages in the top bar, 176 own links and 81 outside links all answer, and no control is dead |
| R-25 contrast | PASS, measured on the home page, list, archive, 404 and six projects. The lowest is 3.35:1, on large sticker text |
| R-27 states | PASS, every page is ready-made HTML. The project list is fetched only when moving there from another page: the old page stays until it is in, and if it fails the browser loads the page the normal way. Pictures have a coloured placeholder |
| R-28 FAQ | PASS, there isn't one |
| R-32 keyboard | PASS, 39 stops on the home page, 31 on the list, 27 on the archive, all with a ring. Arrow keys in the skills and photos, esc closes photos |
| R-33 patch scripts | PASS, everything is in the source |
| R-34 themes | PASS, one theme |
| R-35 run and clicked | PASS, list below |
| R-37, R-38 direction and content | PASS, direction from Antoine, words from his README, CV, old sites and project list |
| R-39 semantics | PASS, one h1, no skipped levels, all images have alt, all controls have a name, film pauses, reduced motion respected |
| R-40 performance | PASS, every image has its size, the portrait loads first, no outside scripts. Web Vitals not measured |

## Purpose gate

| Rule | Result |
|---|---|
| R-01 gradients | PASS, the sky is the idea of the page, the sticker marks one word per title |
| R-04 icons | PASS, each names a real thing or a link |
| R-06 type | PASS, reasons in [site.md](site.md) |
| R-07 background | PASS, no grid or dots |
| R-08 arrows | PASS, only on the map and in the photo viewer |
| R-09 badges | PASS, only the years in the education part |
| R-10, R-13 glass and glow | PASS, none |
| R-12 shadows | PASS, only on things lying on the sheet or floating over it |
| R-14 cards | PASS, three projects with different pictures on the home page, the list is a timeline of rows |
| R-19 motion | PASS, each one listed with its reason in [site.md](site.md) |
| R-22 illustrations | PASS, a map of the two places he has lived |

## Liveliness

PASS. ENERGY 2, RHYTHM 3, MOTION 2. Each screen has one focal point, blue is the accent, the slapped-on sticker is the motif, and no two neighbouring sections share a layout.

## Craft

| Rule | Result |
|---|---|
| C-1, R-31 reasons | PASS, table in [site.md](site.md) |
| C-2, C-4 works everywhere | PASS, also readable without JavaScript |
| C-3, R-05 structure | PASS with the override, the order follows vincelinise.com |
| C-5 evidence | PASS |
| R-11 radius | PASS with the override, pills for buttons only, 10 to 24 px elsewhere |
| R-15, R-16 words | PASS, buttons say where they go, no buzzwords |
| R-20 identity | PASS, his portrait, rabbits, cat, moon and map |
| R-21 dark mode | PASS, a light page on a blue sky is the idea, so there is one theme |
| R-29 palette | PASS, ink, blue and orange |
| R-30 clone | Owner's override, see the top |

## Clicked

- Nav: name, home, projects, archive, GitHub and LinkedIn each land in the right place, and the right tab lights up
- Projects: a card, a row, previous, next and all projects, and back returns to the same place in the list
- Archive: the old home pages, the small sites, and the pill that leads back
- Hero: Projects, My CV
- `cv.pdf` opens from the experience section and the footer, without the phone number in its text
- Skills: all five by mouse, left arrow wraps around, home key goes to the first
- Photos: open, next, previous, arrow keys, close, esc, swipe on a phone, and the focus goes back to the photo
- Phones: start by themselves, pause, play again, stop at the end, dragging one moves all three
- Notes tool: a note saves with a pin and deletes again
- Console errors: none
