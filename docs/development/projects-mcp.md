# Projects over MCP

One small Node program serves the finished site and lets Antoine's coding agents change what's on `/projects`. When something goes live, the agent that built it can put it on the site itself.

| Side | Port | Who | What |
|---|---|---|---|
| Public | 43130 | Visitors, through the Cloudflare tunnel | The finished files, nothing else |
| Admin | 43131 | Agents, on the LAN and the tailnet | MCP at `/mcp`, without a login |

**Never give port 43131 a tunnel route.** Anyone who can reach it can change the site.

## Connect an agent

```sh
claude mcp add --scope user --transport http rossi-nz https://server.example.ts.net:8448/mcp
```

That's the tailnet address. On the LAN it's `http://192.0.2.10:43131/mcp`. Any other address has to be in `ADMIN_HOSTS` first, otherwise the server answers 403. Requests from web pages are refused too, so a site that's open in a browser at home can't use it.

## Add a project

Ask the agent in its own words: "put this on rossi.nz". The tools explain the rest to it, also how to write. By hand it goes like this:

1. `list_projects` to see if it's there already, and `get_project` on one that looks like it.
2. `add_project` with the text, links and a colour.
3. `add_picture` for the icon, a banner and a screenshot or two, from a file on disk, a link or a file in a public GitHub repo.
4. Look at the page. Every change is live as soon as the answer comes back.

| Tool | What it does |
|---|---|
| `list_projects`, `get_project` | Read |
| `add_project`, `update_project`, `remove_project` | Change the data. An update only needs the fields that change |
| `add_picture`, `remove_picture` | Pictures. One with the same name replaces the old one |
| `history`, `undo` | Every change has a number, and undo puts that project back to how it was before it |

Most repos are private, so a picture from one is sent as a file. The answer has a name that `add_picture` takes as `upload`:

```sh
curl --data-binary @docs/screenshots/main.png https://server.example.ts.net:8448/upload
```

A change that breaks a rule is refused with what to do about it, and nothing changes. The rules and the longest texts that fit are in `server/check.ts`. `src/projects.test.ts` checks the colours, links and pictures in the same way, so change both. Links that don't open for a stranger, like a private repo, only give a warning.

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
| `DATA_DIR` | `data` | Projects, history and finished pages |
| `BUILD_DIR` | `build` | What `npm run build` made |
| `SITE_URL` | `https://rossi.nz` | For the page addresses in answers |

`npm test` starts the real server with a throwaway data folder. It builds the site too, so don't run it during another build: Vite only does one at a time.

## Where things are

```
data/
  versions/00001/   projects.json, media/ and change.json, one folder for each change
  site/             the finished pages, made again at every start
  drafts/           half-made versions, emptied at every start
```

- The version with the highest number is what's on the site. An empty data folder starts with the projects in `projects`. After that the server's own are the real ones, and editing the repo changes nothing on the site.
- A version has the same layout as `projects`, so copying one over it brings the live projects back into the repo.
- Pictures that didn't change are hard links to the version before, so a change takes about 100 kB. Old versions aren't cleaned up.
- **Back up `data/versions`.** The rest is made from it. To go back by hand, stop the program, delete the folders after the one you want, and start it.

| File in `server/` | What |
|---|---|
| `index.ts`, `site.ts` | Settings, and how the parts fit together |
| `public.ts`, `admin.ts` | The two sides |
| `mcp.ts`, `edits.ts` | The tools, and what they do |
| `store.ts` | Versions. A change is written out of sight and put in place at once, or not at all |
| `check.ts` | The rules |
| `uploads.ts` | Pictures sent from an agent's disk, kept in memory for an hour |
| `outside.ts`, `pictures.ts` | Getting pictures and checking links, on public addresses only |

`scripts/pages.mjs` writes the pages, here and in `npm run build:mockup`.

## On the server

`deploy/push-lxc.sh` builds here and sends it to LXC 114 `web`, as user and service `rossi-nz`. A later deploy keeps `data/` and `.env`. So the design and the other pages come from the repo, but the projects, with their covers and pictures, only change over MCP.

| What | Where |
|---|---|
| Site | `192.0.2.10:43130` |
| MCP | `192.0.2.10:43131`, and `https://server.example.ts.net:8448` through `tailscale serve` on LXC 118 |
| Visitors | Cloudflare tunnel, then Caddy on LXC 109 or 121 (`127.0.0.1:8088`), which picks 114 and falls back to 124. Caddy also sends `www` to the bare name |
| Standby | LXC 124 copies the app and `data/versions` every 5 minutes with `mirror-sync`, and restarts when a project changed. It makes its own pages, and its MCP only listens on the machine itself |
| Backup | `data/versions` and `.env`, nightly to R2 with the rest of LXC 114 |

It uses about 160 MB of memory, 350 MB for a moment with a very large photo, and 600 MB is the limit.
