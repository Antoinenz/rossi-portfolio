# Projects over MCP

Antoine's coding agents change what's on `/projects` themselves. When something goes live, the agent that built it can put it on the site. How the server behind it works is in [The server](server.md).

## Connect an agent

```sh
claude mcp add --scope user --transport http rossi-nz <admin>/mcp
```

`<admin>` is the address of the server's admin side, on the tailnet or the LAN. It has to be in `ADMIN_HOSTS`, otherwise the server answers 403. Requests from web pages are refused too, so a site that's open in a browser at home can't use it.

## Add a project

Ask the agent in its own words: "put this on rossi.nz". The tools explain the rest to it, also how to write. By hand it goes like this:

1. `list_projects` to see if it's there already, and `get_project` on one that looks like it.
2. `add_project` with the text, links and a colour.
3. `add_picture` for the icon, a banner, the banner for phones (place `phone`) and a screenshot or two, from a file on disk, a link or a file in a public GitHub repo.
4. Send the French along in `fr`: the English text on the left, the French on the right. The answer says which ones are still missing.
5. Look at the page. Every change is live as soon as the answer comes back.

| Tool | What it does |
|---|---|
| `list_projects`, `get_project` | Read |
| `add_project`, `update_project`, `remove_project` | Change the data. An update only needs the fields that change |
| `add_picture`, `remove_picture` | Pictures. One with the same name replaces the old one |
| `visits` | How many people came by, and [what is counted](server.md#visits) |
| `history`, `undo` | Every change has a number, and undo puts that project back to how it was before it |
| `list_sites`, `undo_site`, `remove_site` | [Whole sites](server.md#put-up-a-whole-site) at `rossi.nz/<name>/` |

Most repos are private, so a picture from one is sent as a file. The answer has a name that `add_picture` takes as `upload`:

```sh
curl --data-binary @docs/screenshots/main.png <admin>/upload
```

A change that breaks a rule is refused with what to do about it, and nothing changes. The rules and the longest texts that fit are in `server/check.ts`. `src/projects.test.ts` checks the colours, links and pictures in the same way, so change both. A project with nothing to open or download yet gets `not_yet`, which shows a grey button that says so. A link to `https://github.com/<owner>/<repo>/releases` also gives the page a [download button](server.md#downloads). Links that don't open for a stranger, like a private repo, only give a warning.
