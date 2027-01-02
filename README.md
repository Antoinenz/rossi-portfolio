<div align="center">

<img src="public/brand/icon-192.png" width="96" height="96" alt="A white A on a blue circle">

# rossi.nz

**My website: what I make, the photos I take, and every older version of the site.**

<img src="docs/screenshots/home.webp" width="49%" alt="The home page, with my portrait and name on a white sheet in front of a blue sky"> <img src="docs/screenshots/project.webp" width="49%" alt="The page of one project, with its cover and icon">

</div>

Live at [rossi.nz](https://rossi.nz).

## Features

- A page for each project, with real screenshots and links to the code
- Agents can add and change projects over MCP, and every change can be undone
- Every older version of rossi.nz back to 2020, still working
- In English and French
- Light and dark, readable without JavaScript
- No cookies and no trackers. It counts visits itself, [as totals only](docs/legal/privacy.md)

## Setup

Needs Node 22.12 or newer.

```sh
npm install
npm run dev      # development
npm test
npm run build    # into build/
npm run site     # the server, on port 43130
```

To look at it with a button for leaving notes: `npm run build:mockup`, then `npm run mockup`.

More in [docs](docs/README.md).

## License

GPL-3.0, because the design and much of the code come from [vincelinise.com](https://github.com/ecnivtwelve/vincelinise.com) by Vince Linise. [NOTICE](NOTICE.md) says who made what. My photos, words, icon and name are all rights reserved.
