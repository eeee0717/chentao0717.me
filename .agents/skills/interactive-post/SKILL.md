---
name: interactive-post
description: Build and embed interactive React Islands inside this site's MDX blog posts using Neobrutalism primitives. Use when adding an interactive demo, simulator, or visualization to a post, converting a .md post to .mdx for interactive UI, or wrapping embedded widgets in InteractiveStage.
---

# Interactive Post

Author interactive React 19 Islands inside `content/posts/*.mdx`, styled with this site's Neobrutalism tokens and isolated from article prose rules.

## Conventions

- **Component placement**: Put shared MDX primitives in `src/components/mdx/` (exported via `src/components/mdx/index.ts`); put post-specific widgets in `src/components/mdx/<post-slug>/<WidgetName>.tsx`.
- **Prose isolation**: Wrap every interactive root in `InteractiveStage` (`@/components/mdx`) or apply `.not-prose` on its outermost element. Both `src/styles/prose.css` and the code copy-button injector in `src/components/posts/PostDetailShell.tsx` skip `.not-prose` subtrees.
- **Island boundary and hydration**: Mount in-article widgets with `client:visible` (`client:load` only when above the fold). Pass serializable props only across the Astro-to-React boundary; keep state, effects, and timer cleanup inside React.
- **Visual consistency**: Compose from `src/components/ui/`, `lucide-react`, and theme tokens in `src/styles/globals.css` (`bg-background`, `bg-secondary-background`, `bg-main`, `text-main-foreground`, `border-border`, `shadow-shadow`, `rounded-base`) so light and dark themes switch automatically with zero new dependencies. Pass `onReset` to `InteractiveStage` whenever the widget holds stateful controls or playback.
- **MDX and frontmatter gotchas**: Use standard Markdown links `[label](url)` in `.mdx` because `{MagicLink}` syntax parses as a JSX expression. When converting an existing `.md` post to `.mdx`, rename in place and keep its existing `postId` and `date` unchanged. Set `draft: true` for local-only previews (routable at `/posts/<postId>` in `pnpm dev`, excluded from production builds, `/posts`, `/rss.xml`, and OG images).

## Workflow

### 1. Inspect and Scope

Read `src/components/mdx/InteractiveStage.tsx` and the target post. Confirm component path, props, state model, and whether an existing `.md` post is being renamed to `.mdx`.

Done when the target file path and widget state/controls are decided.

### 2. Build the React Island

Implement the component under `src/components/mdx/<post-slug>/` (or `src/components/mdx/` if shared), wrapped in `InteractiveStage` with theme tokens, `onReset` when stateful, and unmount cleanup for timers or listeners.

Done when the widget uses zero unrequested dependencies and supports both light and dark modes.

### 3. Embed in `.mdx`

Import the component via `@/components/mdx/...` and mount it with `client:visible` (or `client:load` above the fold). Ensure frontmatter has valid `postId` and `date` (preserved if renamed from `.md`).

Done when the post contains valid MDX and frontmatter.

### 4. Verify

Run `pnpm lint`, `pnpm check`, and preview at `http://localhost:3333/posts/<postId>` via `pnpm dev` in both light and dark modes, exercising every interactive control and reset flow.

Done when lint and typecheck pass with zero errors and every control renders and responds cleanly without console errors.
