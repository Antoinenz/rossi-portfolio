# Privacy

The page people read is [rossi.nz/privacy](https://rossi.nz/privacy), and [in French](https://rossi.nz/fr/privacy). Its words are in `src/pages/Privacy.tsx`, and this is what they have to match.

| What | Kept | Where |
|---|---|---|
| Totals for each day: visitors, page views, pages, referring sites (only the host), countries, phone or computer, kind of device (like iPhone or Windows), browser without its version, page views in each hour, language of the first page, addresses that don't exist, downloads | For good | `data/visits/<day>.json` on the server |
| A code for each visitor, made from the IP address and the browser's name with a random key | In memory until the day is over in Auckland, or the server restarts. Never written down | `server/visits.ts` |
| Theme and language, if picked | In the visitor's browser | `localStorage` |
| How far down each page was | In the visitor's browser, until the tab closes | `sessionStorage` |

- No cookies for visitors. The [admin page](../development/server.md#the-admin-page) sets one when its owner signs in, and another one if the owner leaves a browser out of the counting.
- No ads, accounts, or scripts from other sites.
- Do Not Track and Global Privacy Control are respected: those visits aren't counted.
- The totals stand on their own. Nothing says which page, hour, device and country belong together.
- Neither the Node server nor the proxies in front of it keep a log of requests.
- Cloudflare passes every request on, so it sees IP addresses. Its own analytics script isn't used: Cloudflare adds that to pages by itself, so every page is sent with `no-transform`, which stops it. A site on a path that Caddy sends to another program, like `/usb002/`, doesn't have that.
- Downloads come from GitHub. The old Surf page in the archive plays a camera from another site. A few old pages keep their own settings in the browser.

When the counting changes, change the page, this file and the date at the bottom of the page.
