# The server

One small Node program serves the finished site, lets Antoine's agents change the projects, and hosts whole sites for projects that don't need a domain of their own.

| Side | Port | Who | What |
|---|---|---|---|
| Public | 43130 | Visitors, through a Cloudflare tunnel | Finished files, and the [admin page](#the-admin-page) behind a sign-in |
| Admin | 43131 | Agents, on the LAN and the tailnet | [MCP](projects-mcp.md) at `/mcp`, uploads, and the [visits](#visits). No login |

**Never give port 43131 a tunnel route.** Anyone who can reach it can change the site.

`<admin>` below is the admin side's address, like `http://192.0.2.10:43131`. That and the other real names and numbers are in `deploy/.env`, which isn't in git. [`deploy/example.env`](../../deploy/example.env) says what goes in there.

## Put up a whole site

Something that needs a website but no server, like a page that shows off an app, goes at `rossi.nz/<name>/`. Subdomains are for services.

1. Build it for that address. With Vite: `base: "/<name>/"` in its config. Links without a slash in front work too.
2. Give it a title, a description, a canonical address and an `og:image`.
3. Send the folder that has `index.html` in it:

```sh
tar -C dist -czf - . | curl -T - <admin>/sites/<name>
```

It's live when the answer comes back. The same command again replaces it. The answer says what's missing, like a file that a page asks for, and nothing changes when the site couldn't work.

- At most 100 MB packed, 250 MB unpacked and 5000 files. Big downloads belong in a GitHub release.
- `404.html` in it is shown for addresses it doesn't have. Without one, visitors get the site's own.
- `/about` finds `about.html`, and a folder finds its `index.html`.
- Names the site uses itself, like `projects` and `cv`, are refused.
- It's in `sitemap.xml` by itself, unless its page asks not to be indexed.
- Then put the address in the project's links with `update_project`.

A program with a server of its own can be at `rossi.nz/<name>/` too, when the proxy sends that path to it. It isn't uploaded here. It shows up in `list_sites` and on the admin page by itself once a project links to it.

Agents have `list_sites`, which also explains all this, `undo_site` and `remove_site`. The last five uploads are kept.

It shares its origin with the rest of rossi.nz, so only put up your own code.

## Downloads

| Address | What |
|---|---|
| `/download/<slug>` | Sends the browser to the file for the computer it's on |
| `/download/<slug>?for=mac` | For one in particular: `mac`, `windows` or `linux` |
| `/download/<slug>.json` | The version, and the file and size for each system |

It works for every project with a link to its GitHub releases, and follows the newest release. A phone, or a system without a file, goes to the page with all the files.

The server asks GitHub at most once every 30 minutes for each project, without a login, so it stays far under the limit of 60 an hour. When GitHub doesn't answer, it uses what it knew before. `server/downloads.ts` picks the files by their names.

The `.json` also has what's new in that release, for the project's page.

## Visits

Each page tells the server that it was opened (`src/visits.ts` sends its address and the one before it to `/visit`). `server/visits.ts` adds that to the totals of the day and forgets the rest. What is kept is in [the privacy notes](../legal/privacy.md).

- To look at them: [`/admin`](#the-admin-page) on the site, `<admin>/visits`, or the `visits` tool over MCP.
- Robots aren't counted, and neither is the mock-up. A browser can be left out under Settings on the admin page: it gets the cookie `uncounted`.
- An address that doesn't exist is counted as that, and not as a page. At most 20 different ones from one address a day, so a scanner can't fill the file.
- Cloudflare would add its own counting script to every page. `public.ts` sends pages with `no-transform` against that. Cloudflare doesn't compress them then, so the server does.
- The second server counts its own, so what it saw while the first was down isn't in there.

## The admin page

`rossi.nz/admin` is for one person, who signs in with a password or a passkey. Changing projects isn't possible there, that goes over MCP.

| Page | What's on it |
|---|---|
| `/admin` | Today, the last week, and what's worth a look: errors, a full disk, projects with something missing |
| `/admin/visits` | 7 days to a year, next to the time before. Pages, countries, devices, browsers, hours, and addresses that don't exist. `?page=` shows one page by itself |
| `/admin/projects` | Views, downloads and the newest release of each project, with a page for each one, and the whole sites |
| `/admin/changes` | Everything that changed in the projects, with its number |
| `/admin/server` | Memory, disk, when the site was built, and the last 20 errors since the start |
| `/admin/settings` | Passkeys, the password, signed-in devices, leaving a browser out of the visits, and what happened with the sign-in |

- **A setup code** lets you choose the password. It works once, within a week. Using one signs out every device and removes the passkeys, so it's also the way back in after losing the password. On the server, in the folder of the program and as its user: `DATA_DIR=data node scripts/setup-code.ts`
- **Passkeys** are added under Settings, which asks for the password again. They belong to the host in `SITE_URL`.
- The password (only a scrypt hash), passkeys and sessions are in `data/owner.json`. It isn't backed up and doesn't go to the second server, so there's no signing in while the first one is down.
- It only exists for requests that come from `PROXY_ADDRESSES`, for the site's own host. Nobody on the LAN can make up where they come from.
- The old sites in the archive and the sites of other projects are on the same address, so their scripts don't get to read it. The page is only given to a browser that opens it as a page (`Sec-Fetch-Dest`), not to a script, a frame or a window that a script holds on to.
  Their scripts can still send the requests that don't need the password: sign the owner out, sign out the other devices, and leave the browser out of the counting.
- Limits for each IP address (a /64 for IPv6): 8 wrong tries in 15 minutes.

`server/auth.ts` has the rules, `server/owner.ts` says who gets what, `server/admin-pages.ts` and `server/visits-page.ts` are the pages, and `server/owner-page.js` is what runs in the browser.

## When something goes wrong

| What | Page | Where |
|---|---|---|
| The address doesn't exist | "There's nothing here", 404 | `src/pages/NotFound.tsx` |
| The program hits an error | "Something broke", 500 | `src/pages/Broken.tsx` |
| Neither server answers | "The site is down", 503 | `deploy/down.html`, sent by Caddy |
| The tunnel itself is down | Cloudflare's own page | Changing that one needs a paid plan |

The third one can't load anything from the site, so `scripts/down.mjs` puts the font and the icon in the file. `deploy/push-down.sh` sends it to both proxies. This goes in the same block as the routes in their Caddyfile:

```
handle_errors {
	@rossi-down {
		host rossi.nz
		expression `{err.status_code} in [502, 503, 504]`
	}
	handle @rossi-down {
		header Cache-Control no-store
		header Retry-After 120
		root * /etc/caddy
		rewrite * /rossi-nz-down.html
		file_server {
			status 503
		}
	}
}
```

It's a 503 because Cloudflare replaces a 502 or 504 with a page of its own.

## Run it here

```sh
npm run build   # into build/
npm run site    # http://127.0.0.1:43130 and http://127.0.0.1:43131/mcp
```

| Variable | Without it | |
|---|---|---|
| `HOST`, `PORT` | `127.0.0.1`, `43130` | Public side |
| `ADMIN_HOST`, `ADMIN_PORT` | `HOST`, `43131` | Admin side |
| `ADMIN_HOSTS` | nothing | Names and addresses agents use, with commas between them. `localhost` always works |
| `PROXY_ADDRESSES` | everybody | The machines in front of the public side. Only they get `/admin` |
| `DATA_DIR` | `data` | Projects, history, hosted sites and finished pages |
| `BUILD_DIR` | `build` | What `npm run build` made |
| `SITE_URL` | `https://rossi.nz` | For the page addresses in answers |

`npm test` starts the real server with a throwaway data folder. It builds the site too, so don't run it during another build: Vite only does one at a time.

## Where things are

```
data/
  versions/00001/     projects.json, media/ and change.json, one folder for each change
  sites/<name>/00001/ a hosted site, one folder for each upload
  visits/<day>.json   totals of each day
  owner.json          the sign-in of the admin page
  site/               the finished pages, made again at every start
  drafts/             half-made versions, emptied at every start
```

- The version with the highest number is what's on the site. An empty data folder starts with the projects in `projects`. After that the server's own are the real ones, and editing the repo changes nothing on the site.
- A version has the same layout as `projects`, so copying one over it brings the live projects back into the repo.
- Pictures that didn't change are hard links to the version before, so a change takes about 100 kB. Old versions aren't cleaned up.
- The same goes for hosted sites: the highest number is live, and an empty folder means it was taken off.
- **Back up `data/versions`, `data/sites` and `data/visits`.** The rest is made from them. To go back by hand, stop the program, delete the folders after the one you want, and start it.

| File in `server/` | What |
|---|---|
| `index.ts`, `site.ts` | Settings, and how the parts fit together |
| `public.ts`, `admin.ts` | The two sides |
| `mcp.ts`, `edits.ts` | The tools, and what they do |
| `store.ts` | Versions. A change is written out of sight and put in place at once, or not at all |
| `hosted.ts` | Whole sites |
| `downloads.ts` | The right file from a project's newest release, and what's new in it |
| `visits.ts`, `visits-page.ts` | Counting, and the page with the totals |
| `auth.ts`, `owner.ts`, `owner-page.js` | The admin page: who gets in, what they get, and its script |
| `admin-pages.ts`, `page-parts.ts` | The other admin pages, and the chart, tables and styles they share |
| `device.ts` | The kind of device and browser, from the browser's name |
| `check.ts` | The rules for a project |
| `uploads.ts` | Pictures sent from an agent's disk, kept in memory for an hour |
| `outside.ts`, `pictures.ts` | Getting pictures and checking links, on public addresses only |

`scripts/pages.mjs` writes the pages, `sitemap.xml`, `robots.txt` and `llms.txt`, here and in `npm run build:mockup`.

## The real one

`deploy/push-lxc.sh` builds here and sends it to a container, as user and service `rossi-nz`. `archive/lib/fonts/private` isn't in git, so [put those fonts back](../../archive/README.md) first on a new machine. A later deploy keeps `data/` and `.env`. So the design and the other pages come from the repo, but the projects, with their covers and pictures, only change over MCP.

- Visitors come in through the tunnel and then Caddy, which picks the first server and falls back to the second. It also sends `www` to the bare name.
- The second server copies the app, `data/versions` and `data/sites` every 5 minutes, and restarts when one of them changed. It makes its own pages.
- `data/versions`, `data/sites`, `data/visits` and `.env` are backed up every night.
- It uses about 160 MB of memory, 350 MB for a moment with a very large photo, and 600 MB is the limit.
