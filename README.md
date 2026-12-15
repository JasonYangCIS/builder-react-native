# builder-react-native

Expo (SDK 58) + Expo Router app that renders content from [Builder.io](https://www.builder.io) using `@builder.io/sdk-react-native` (Gen 2).

| Package | Version |
| --- | --- |
| `expo` | ~58.1.3 |
| `expo-router` | ~58.1.0 |
| `react` / `react-dom` | 19.3.0 |
| `react-native` | 0.88.2 |
| `@builder.io/sdk-react-native` | ^5.4.14 (patched, see Notes) |
| `typescript` | ~6.0.3 |
| Node | 22 (`.nvmrc`) |

## Setup
1. `npm install` (runs `patch-package` via `postinstall`)
2. `npx expo start`

The public Builder API key is committed in `src/lib/builder.ts` (it only reads published content). Override it, or the page model name, via `.env`; see `.env.example`.

Other scripts: `npm run lint`, `npm run typecheck`, `npm run web`.

## Layout
- `src/app/` – Expo Router routes
  - `index.tsx` – renders the Builder `page` entry for `/`
  - `[...slug].tsx` – catch-all: any other path (e.g. `/about`) renders the `page` entry with that URL
  - `blog/index.tsx` – list of `blog-article` entries
  - `blog/[handle].tsx` – one `blog-article`; `/blog/preview` is the data model's preview URL
- `src/lib/builder.ts` – polyfills, Builder API key/model, and fetch helpers for pages and blog articles (imported once in `_layout.tsx`)
- `src/lib/custom-components.ts` – components registered for the Visual Editor
- `src/components/` – RN components (`Hero`, `ProductCard`, `Testimonial`, `ArticleList`, `FeaturedArticle`, plus `BuilderPage`, `ArticleScreen`, header/footer)

## Builder models
- **`page`** – visual pages, routed by their `urlPath` targeting. The header menu is built from published `page` entries, plus a static Blog link.
- **`blog-article`** (data model) – fields: `title`, `handle` (required), `author`, `publishedDate`, `summary`, `body`, and a `hero` object (`image`, `alt`, `textPosition` on a 3x3 rule-of-thirds grid, `aspectRatio`: `auto` = 4:3 on phones / 16:9 wider, `4:3`, `16:9`, or `9:16`). The hero renders with the **Image Overlay** component. Entries render at `/blog/<handle>`.

### Previewing the `blog-article` data model
A data model has no route of its own, so its **Preview URL** points at `/blog/preview` in the running app (currently `https://jasonyangcis.github.io/builder-react-native/blog/preview`). Opening an entry in the Visual Editor loads that screen with Builder's preview query params; `ArticleScreen` forwards them to the Content API (so unpublished entries load) and uses `subscribeToEditor` so edits appear live without publishing.

To preview against a local server, temporarily set the model's Preview URL (or use Developer Options' "Override preview URL host") to `http://localhost:8081/blog/preview`. See [Previewing data models](https://www.builder.io/c/docs/previewing-data-models).

### Custom components
- **Article List** – latest `blog-article` entries (`heading`, `limit` inputs).
- **Image Overlay** – image with headline/subtitle placed on one of nine positions, over a gradient scrim (opacity clamped to 0.6–0.9, so white text stays above WCAG AA 4.5:1).
- **Featured Article** – renders one entry chosen with a `reference` input.

## Deploy
Pushes to `main` build the web export (`expo export --platform web`) and deploy it to GitHub Pages (`.github/workflows/deploy-web.yml`) under the `/builder-react-native` base path.

## Notes
- The SDK supports React 18 and 19 (`peerDependencies`), which is why Expo SDK 58 / React 19 works.
- `patches/@builder.io+sdk-react-native+5.4.14.patch` swaps the SDK's block `FlatList` for a plain `View` so blocks can live inside our single `ScrollView`. Re-check or regenerate it when bumping the SDK.
- `.npmrc` sets `legacy-peer-deps=true`.
- Not yet supported in the RN SDK: animations, video/embed/form blocks, SSR/SSG.
- In the Visual Editor, the header menu is hidden so clicks don't navigate the preview away.
