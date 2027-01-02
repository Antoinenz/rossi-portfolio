# Check

The antislop delivery gate for the whole site, run again on 2 January 2027. Tested against the served build in headless Chromium, Firefox and WebKit.

Overrides, asked for by Antoine: an identical clone of vincelinise.com. That covers R-30 (clone), R-10 and R-12 (his cards and shadows), the pill buttons, and the icons and map pins that keep moving for longer than 5 seconds.

## Hard gate

| Rule | Result |
|---|---|
| R-02 em dashes | PASS, none in the page's own text. One is in a picture, in what OpenAir itself prints |
| R-03 mobile | PASS, no sideways scrolling, clipped text or small targets, and the top bar fits at 320, 375, 600, 768, 1024, 1440 and 1920 wide. Small links have a bigger invisible area around them |
| R-17, R-36 numbers and claims | PASS, figures on the project pages come from each project's README |
| R-18 testimonials | PASS, there are none |
| R-23 assets | PASS, icons and covers come from each project's repo, its live site or the app running. A project without an icon gets its first letter. The portrait is Antoine's own photo, with the background removed and the white balance corrected |
| R-24, R-26 links and controls | PASS, three pages in the top bar, 68 links inside the site and the ones that leave it all answer, no control is dead |
| R-25 contrast | PASS, measured against what's painted behind the text. Faded text is at least 4.79:1, in both themes |
| R-27 states | PASS, every page is ready-made HTML. Designed pages for a wrong address, an error and the site being down, looked at from 320 to 2560 wide, in both themes and on a phone held sideways. Moving to another page keeps the old one until the new one is in, and if that fails the browser loads it the normal way. An empty list of projects says so |
| R-28 FAQ | PASS, there isn't one |
| R-32 keyboard | PASS, 46 stops on the home page, 23 on a project and 42 on the brand page, all with a ring and in view. Esc closes the photos, and the focus goes back to where it was |
| R-33 patch scripts | PASS, everything is in the source |
| R-34 themes | PASS, both looked at on every kind of page. The choice stays after a reload and on other pages |
| R-35 run and clicked | PASS, list below |
| R-37, R-38 direction and content | PASS, direction from Antoine, words from his README, CV, old sites and projects |
| R-39 semantics | PASS with the override. One h1 per page, all images have alt, all controls have a name. With reduced motion on, nothing moves by itself |
| R-40 performance | PASS, every image has its size, the first ones load first, no outside scripts. Web Vitals not measured |

## Purpose gate

| Rule | Result |
|---|---|
| R-01 gradients | PASS, the sky is the idea of the page, and behind a cover it's the project's own colour |
| R-04 icons | PASS, each names a real thing or a link |
| R-06 type | PASS, reasons in [site.md](site.md) |
| R-07 background | PASS, no grid or dots |
| R-08 arrows | PASS, only on the map and on links that leave the site |
| R-09 badges | PASS, the date, the kind and "In progress" on a project |
| R-10, R-13 glass and glow | PASS, none |
| R-12 shadows | PASS, on cards, the top bar, pictures and project icons |
| R-14 cards | PASS, three projects with different pictures on the home page, the rest is a list |
| R-19 motion | PASS, listed in [site.md](site.md) |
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
| R-11 radius | PASS. Frames in frames share a centre: the outer corner is the inner one plus the room between them. Measured on all 22 pages at 1440 and 390 wide, rule in [site.md](site.md) |
| R-15, R-16 words | PASS, buttons say where they go, no buzzwords |
| R-20 identity | PASS, his portrait, rabbits, cat, moon and map |
| R-21 dark mode | PASS, follows the system, with a switch in the footer |
| R-29 palette | PASS, ink and blue, orange for Podesentar, and one colour per project on its own page |
| R-30 clone | Owner's override, see the top |

## Clicked

At 1440 wide in light and 390 wide in dark:

- Every link on all 21 pages
- Top bar: each page opens at the top with the right tab lit, and back returns to the same place in the list
- Theme switch, then a reload, then another page
- Photos: open, next, close with esc, by mouse and by keyboard
- Skills: each one opens its panel
- Brand page: copy a colour, every download, and the stickers again
- The old address: a browser that remembers the redirect from `rossi.nz` to `/mine` ends up on the home page, and `/mine/clock` on the clock in the archive
- Notes tool: shows only the notes of the page it's on
- Console errors: none

On 2 January 2027, for the phone covers, the download button and the new lists:

- Back and forward in WebKit, as an iPhone, from the home page, the projects and the archive: 1500 pixels down before, 1500 after, also with a reload in between
- The polaroids on a touch screen in WebKit: hidden and to the side before, in place after
- Download: the right file for Mac, Windows and Linux, and the page with all files for a phone. "Send to your computer" gives the page's address to the share sheet, tried with a stand-in for the sheet
- Sizes, tap areas and overflow of 9 pages from 320 to 2560 wide, 4 in light and 5 in dark: one date was cut off at 320, which is fixed

On 2 January 2027, for the French pages, the filters, what's new, the counting of visits, the privacy page and the covers that grow:

- Filters: each one shows its own projects and lights up, also by keyboard, after a reload, and after going back from a project (1100 pixels down before, 1100 after)
- Language: the link in the footer opens the same page in the other language at the same place. A French browser gets the French page on its first visit, and the language somebody picked stays
- Portrait: 216 pixels wide at the end, also when the picture comes late, with reduced motion and without JavaScript, in Chromium and WebKit
- Lists: the lines come up while scrolling in Chromium and WebKit, also with slow pictures. After going back, with reduced motion and without JavaScript everything on the screen is there at once
- Visits: three pages by one visitor were counted as one visitor and three pages, with the site they came from. A browser that asks not to be tracked wasn't counted
- Sizes, tap areas and overflow of the English and French pages from 320 to 2560 wide, in light and dark: the "All" filter was 2 pixels too narrow to tap, which is fixed. The captions of the tilted polaroids hang out a little at 320 and 360, as before

On 3 January 2027, for the growing covers, the filter buttons, Stems and the admin page:

- Covers: the corners and the icon looked at frame by frame in Chromium and WebKit, opening a project and going back. The cover keeps round corners all the way, and the icon springs up instead of being there at once
- Filters: three buttons, centred on a phone. Each one fills when it's picked, and a second click shows everything again. By mouse, by touch and by keyboard
- Stems: the grey button says "Not available yet", isn't a link, and can't be reached with a click or the keyboard
- Admin page, with a made-up passkey in Chromium: a wrong code, the setup code, a password, adding a passkey, adding it again, signing in with it, changing the password, removing the passkey, and signing in with the new password. No overflow at 320 and 375, in light and dark
- A script on another page of the same address couldn't fetch the admin page, frame it or hold on to its window

Later on 3 January 2027, for more admin pages and the end of the growing covers:

- Opening a project and going back: the cover and the icon don't move any more, because Antoine didn't like it. What's said above about growing covers was true until then
- Every admin page with 80 days of made-up visits, at 1100, 375 and 320, in light and dark: no overflow, no errors in the console, and every link on them answers
- Cloudflare had started to add its counting script to the pages, which the privacy page says isn't there. Pages go out with `no-transform` now, compressed by the server itself
- Settings: the windows for a passkey, the password and removing a passkey close with Escape and Cancel, and say what's wrong inside them. Signing out one other device, and the switch that leaves a browser out: a visit after it wasn't counted
- The chart has one colour, a tip on each day, and a table with the same numbers under it. The sums, the chart and the table come from the same totals
- Opening a project while the page was still gliding from the wheel ended up at the bottom of it. Seen in Chromium, fixed, and looked at again: opening, going back and clicking the page you're on, all in the middle of a glide

## Security of the admin page

Another agent tried to break in on a copy, with and without https, before it went public. It found no way in without the password or a passkey, and no way to read the visits from another page. What it did find is fixed, except for the first:

- A script in the archive can sign the owner out, sign out their other devices, and switch the counting of that browser. It can't read a page, or change the password or the passkeys
- Removing a passkey took only a session. It takes the password now
- Tries while the server was too busy to check them were counted, which could lock the owner out for 15 minutes. They aren't counted now, and a setup code isn't used up by them
- `>` and `'` are escaped too, which nothing needed yet

## On the server

Both servers give the same pages. With the program on the first one stopped, the second answered within 0.2 seconds. With neither, a copy of the proxy sent the page that says so, with a 503, and left the other sites alone.

A whole site was put up, asked for, taken off and brought back, on both servers. Every page and every old site has its own title and a picture of 1200 by 630 when it's shared, which `npm test` checks. rossi.nz has been this site since 2 January 2027. Every address in the sitemap was asked for on the public name, with http, `www` and the old `/mine` too.

## Not tested

- A real iPhone, iPad or Mac, a real passkey, and swiping through photos. How smoothly the polaroids slide can only be judged on a real phone
- The French by somebody other than Antoine
- A screen reader
