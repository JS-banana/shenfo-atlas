<div align="center">
  <img src="public/apple-touch-icon.png" alt="Shenfo Atlas seal emblem" width="56" height="56" />
  <h1>Shenfo Atlas (神佛图鉴)</h1>
  <p>A field guide to Chinese temple deities—step into a hall, look up at a statue, and tell who it is in ten seconds.</p>
  <p>
    <strong><a href="https://shenfo.laifuyou.com">Open Shenfo Atlas</a></strong>
    &nbsp;·&nbsp;
    <a href="README.md">简体中文</a>
  </p>
  <p><em>The live site and internal editorial docs are currently in Simplified Chinese.</em></p>
</div>

Walk into a Buddhist monastery or Taoist abbey in China and it is easy to lose track of who stands on the altar: three nearly identical Buddhas side by side, armored guardians flanking the gate, or a figure holding a sword, pagoda, or willow branch. Shenfo Atlas is an open-source visual field guide covering the most common Buddhist, Taoist, and folk deities seen in Chinese temples today, built around what you can actually spot with your own eyes.

![Shenfo Atlas multi-device preview: homepage comparison and visual feature cues in the center, Buddhist temple roof-ridge layout on the back left, and the mobile Guanyin deity guide on the right](docs/images/showcase.jpg)

## How It Works on Site

- **Tell look-alikes apart first**: The homepage opens with three commonly confused pairs—Manjushri vs. Samantabhadra (lion vs. white elephant), Guanyin vs. Mahasthamaprapta (miniature Buddha vs. vase in the crown), and Guan Yu vs. Zhao Gongming (red face vs. black face)—with a one-click closeup toggle, followed immediately by eight visual cues that jump straight into filtered lookup.
- **Look up a statue by what you see**: When you do not know a figure's name, open the feature finder to filter by handheld attributes, headwear, facial or bodily traits, mudras, or accompanying animals. Combine multiple traits and compare line illustrations with temple photos in a quick-check drawer without leaving the list.
- **Verify details on the deity plate**: Every entry pairs a *baimiao* ink-and-wash line illustration—annotated with numbered callout pins and three quick recognition tells—with a one-click toggle to browse real temple photographs and museum artifacts, followed by look-alike comparisons, common hall placements, mini altar diagrams, background, and cited sources.
- **Read altar seating and temple layouts**: The altar-group guide charts 11 classic arrangements (such as the Three Buddhas, Three Sages of the West, and Three Pure Ones) strictly from the **viewer's perspective** (left and right as you face the altar), with regional variations noted side by side. The temple walkthrough maps typical Buddhist monastery and Taoist abbey axes onto clickable roof-ridge floorplans.
- **Browse, scroll, read essays, and search**: Explore the catalog by tradition and rank, unroll a continuous single-figure scroll view, or read eight essays on everyday temple questions (Buddha vs. Bodhisattva, *si* / *guan* / *gong* / *miao*, wealth gods, syncretism), plus a 12-zodiac guardian-Buddha dial clearly labeled as folk custom. Press `⌘K` (`Ctrl+K` on Windows/Linux) anywhere to search names, aliases, visual features, altar groups, hall names, and topics.

## What's Inside

| Section | Coverage |
| :-- | :-- |
| Deity entries | 49 common Buddhist, Taoist, folk, and cross-tradition figures |
| Visual plates & photos | 49 *baimiao* identification illustrations and 129 temple photos & museum artifacts |
| Feature finder | 87 controlled visual traits across attributes, headwear, body/face, mudras, and animals |
| Altar arrangements | 11 standard deity groups charted from the viewer's perspective |
| Temple walkthroughs | 2 interactive axis guides (Buddhist monastery and Taoist abbey) |
| Essays & lookup | 8 cultural essays + a 12-zodiac guardian-Buddha dial (marked as folk custom) |

The site builds to static HTML with Astro, React islands, and Tailwind CSS v4—no backend, database, or tracking scripts. Every build runs Zod validation to verify required recognition traits, source references, and image credits.

## Local Development & Contributing

Requires Node.js 22.23.4 or later and the pnpm version declared in [`package.json`](package.json) (`packageManager`).

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open the local URL printed in your terminal. Before committing, run `pnpm verify` to execute Biome linting/formatting checks, Astro type checking, Vitest unit tests, and a full static production build with content validation.

All site data lives directly in the repository:

- [Deity entries](src/content/deities/) (YAML, one file per deity or fixed group)
- [Altar groups](src/content/groups/) and [temple layouts](src/content/temples/) (YAML)
- [Cultural essays](src/content/topics/) (Markdown)

Schema rules live in [`src/content.config.ts`](src/content.config.ts). Editorial standards, art direction, and source-verification protocols are documented in [`AGENTS.md`](AGENTS.md) and [`docs/research/protocol.md`](docs/research/protocol.md) *(in Chinese)*.

## Editorial Stance, Licensing & Image Credits

Shenfo Atlas is a non-profit cultural education project. It neither promotes nor disparages any religion and contains no commercial fortune-telling or shopping links; traditions without canonical scripture (such as zodiac guardian Buddhas) are explicitly tagged as folk custom.

- **Code**: Licensed under the [MIT License](LICENSE).
- **Text & identification illustrations**: Available for study and non-commercial sharing with attribution and a link back to the original page. All *baimiao* identification illustrations are AI-generated, manually checked against real statues for accurate iconography (crowns, attributes, mudras, mounts, and handedness), and clearly labeled as AI-generated on site.
- **Photographs & museum images**: Copyright remains with the respective photographers or holding institutions. Source URLs, credits, and collection details are recorded in each entry and behind the `ⓘ` button on every photo. Rights holders with any concern can open an issue on [GitHub Issues](https://github.com/JS-banana/shenfo-atlas/issues) for prompt correction or removal.
