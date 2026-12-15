<div align="center">
  <img src="public/apple-touch-icon.png" alt="Shenfo Atlas seal emblem" width="56" height="56" />
  <h1>Shenfo Atlas (神佛图鉴)</h1>
  <p>A field guide to Chinese temple deities—step into a hall, look up at a statue, and tell who it is in ten seconds.</p>
  <p>
    <strong><a href="https://shenfo.laifuyou.com">Open Shenfo Atlas</a></strong>
    &nbsp;·&nbsp;
    <a href="README.md">简体中文</a>
  </p>
  <p><em>The live site and internal docs are currently in Simplified Chinese.</em></p>
</div>

![Shenfo Atlas multi-device preview: homepage look-alike comparison and visual cues in the center, Buddhist temple roof-ridge layout on the back left, and the mobile Guanyin deity guide on the right](docs/images/showcase.jpg)

## What's Inside

| Guide | What it helps you do |
| :-- | :-- |
| **Feature Finder** (认一尊) | Identify unfamiliar statues by attributes, crowns, mudras, or mounts (87 visual traits) |
| **Catalog & Scroll** (图鉴 · 长卷) | 49 Buddhist, Taoist, and folk deities with annotated *baimiao* plates and 129 real photos |
| **Altar Groups** (组合) | 11 standard seating charts (Three Buddhas, Three Pure Ones, etc.), strictly viewer's left/right |
| **Temple Layouts** (逛寺观) | Clickable roof-ridge axis maps for typical Buddhist monasteries and Taoist abbeys |
| **Essays & Search** (专题 · 搜索) | 8 cultural essays, a 12-zodiac Buddha dial (marked folk custom), and instant `⌘K` / `Ctrl+K` search |

Built as a static site with Astro, React islands, and Tailwind CSS v4—no backend, database, or tracking.

## Local Development

Requires Node.js ≥ 22.23.4 and the pnpm version specified in [package.json](package.json):

```sh
pnpm install --frozen-lockfile
pnpm dev        # local preview
pnpm verify     # lint, typecheck, unit tests, content validation & static build
```

All entries and essays live as YAML / Markdown in [src/content/](src/content/). Schema rules are in [src/content.config.ts](src/content.config.ts); editorial and verification guidelines are in [AGENTS.md](AGENTS.md) and [docs/research/protocol.md](docs/research/protocol.md) *(in Chinese)*.

## Stance & Licensing

A non-profit cultural education project—neither promoting nor disparaging any faith, with no commercial fortune-telling links. Non-canonical traditions are explicitly labeled as folk custom.

- **Code**: [MIT License](LICENSE).
- **Text & illustrations**: Open for study and sharing with attribution and a link back. All *baimiao* illustrations are AI-generated, checked against real statues for iconographic accuracy, and labeled on site.
- **Photographs & museum images**: Copyright stays with the original photographers or institutions, credited behind each photo's `ⓘ` icon. Rights holders may open an issue on [GitHub Issues](https://github.com/JS-banana/shenfo-atlas/issues) for prompt correction or removal.
