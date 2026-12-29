# aritrasarkar.com

Astro, React and MDX. Static output for GitHub Pages.

| Command | What it does |
|---|---|
| `npm install` | Install once |
| `npm run dev` | Live preview while editing |
| `npm run build` | Build into `dist/` |
| `npm run preview` | Serve the built site at http://localhost:4321 |
| `npm run verify` | Type check, build, then check every old URL, link, image and anchor |

## Where things are

- `src/content/` – all writing, one file per page. `permalink` in the front matter is the public address, so files can be renamed freely.
- `src/data/site.ts` – menu, social links, career timeline, comment settings.
- `src/styles/global.css` – colours and type. Light and dark values sit side by side at the top.
- `src/components/react/` – interactive figures, usable in any `.mdx` file.
- `public/` – images, PDFs, `CNAME`.

## Blocks for Markdown

Leave a blank line after the opening tag and before the closing one. Without JavaScript each block is ordinary text.

- `<x-deck label="Problem">` – a list shown one card at a time
- `<x-chips>` – `* *Theme* - a; b; ~~older~~` as tags
- `<x-steps labels="A|B">` – one paragraph per label
- `<x-tabs>` – sections under `####` headings (`zoom` for large images)
- `<x-filter mode="projects">` – year chart, tags and search over a list. The charts on the Research page count these same lists.
- `<x-tree>` – paragraphs numbered `[1.2.3]`

## Comments

Create a Giscus setup at https://giscus.app and put `repoId` and `categoryId` in `src/data/site.ts`. Until then no comment box is shown.
