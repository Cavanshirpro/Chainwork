# Chainwork

[![CI](https://github.com/Cavanshirpro/Chainwork/actions/workflows/ci.yml/badge.svg)](https://github.com/Cavanshirpro/Chainwork/actions/workflows/ci.yml)
[![Latest Release](https://img.shields.io/github/v/release/Cavanshirpro/Chainwork?include_prereleases&label=release)](https://github.com/Cavanshirpro/Chainwork/releases)
[![License](https://img.shields.io/badge/license-AGPL--3.0--only-blue)](LICENSE)

Chainwork is a daily word-chain puzzle for the browser. Connect the start and goal words by filling four intermediate rungs. Each step changes one letter and forms a valid four-character word. Tile feedback, three hint tiers, and alternate chains give you different ways to solve the puzzle.

Practice puzzles are separate from the daily game. Daily progress and statistics are stored in the browser, and completed attempts can be shared as a spoiler-free grid.

## Languages

Chainwork includes localized UI, rules, statistics, hints, and curated 4-character word chains in 10 languages:

- English (`en`), Español (`es`), Türkçe (`tr`), Azərbaycan (`az`), Français (`fr`), Русский (`ru`), Deutsch (`de`), العربية (`ar`, RTL interface with LTR word tiles), Português (`pt`), 中文 (`zh`)

## Development

Install [Bun](https://bun.sh/) and Node.js 24, then run:

```sh
bun install --frozen-lockfile
bun run dev
```

Open `http://localhost:3000`. The game runs in the browser and needs no API key or backend.

```sh
bun run lint
node --import tsx --test src/game/rules.test.ts src/game/i18n.test.ts
bun run build
bun run preview
```

Vite writes the production site to `dist/`. Serve that directory over HTTP at the root of a site.

## Releases

Chainwork follows pre-1.0 Semantic Versioning (`v0.x.x`). Download the web or source ZIP from [GitHub Releases](https://github.com/Cavanshirpro/Chainwork/releases). To host the web ZIP, extract it and serve the directory that contains `index.html` at the site root. Use `SHA256SUMS.txt` to verify the download.

[RELEASES.md](RELEASES.md) documents CI checks, automated `v*` tag releases, and the manual artifact build, validation, and publication workflows.

## License

Copyright © 2026 Cavanşir Qurbanzadə (@Cavanshirpro). Chainwork is distributed under the [GNU Affero General Public License v3.0 only](LICENSE).
