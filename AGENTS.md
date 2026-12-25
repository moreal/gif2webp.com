# AGENTS.md

## Commands
- **Build**: `yarn workspace @gif2webp/image-converter build && yarn workspace @gif2webp/frontend build:prod`
- **Lint**: `yarn workspace @gif2webp/frontend lint`
- **Format**: `yarn fmt`
- **Dev**: `yarn workspace @gif2webp/frontend dev`
- **Test**: `yarn workspace @gif2webp/frontend test --run`
- **Visual test**: `yarn workspace @gif2webp/frontend test:visual` (see README.md)
- **Storybook**: `yarn workspace @gif2webp/frontend storybook`

## Architecture
Yarn workspaces monorepo:
- `packages/frontend`: SolidJS 2 + Vite app with client-side GIF→WebP conversion
- `packages/image-converter`: TypeScript wrapper around wasm-vips for image processing
No backend; all conversion happens in browser using WebAssembly.

## Code Style
- **TypeScript**: Strict mode, ESNext target, noEmit for frontend, NodeNext for library
- **SolidJS**: v2, signals and split effects, context for state (Theme, Language); props are never destructured. See `node_modules/solid-js/CHEATSHEET.md`
- **Linting**: ESLint with recommended + Solid 2 rules
- **Formatting**: Biome (biome.json config)
- **Imports**: ES modules, workspace protocol for internal deps
- **Naming**: camelCase for vars/functions, PascalCase for components/types
- **Error Handling**: Try/catch in async operations, ErrorBoundary for rendering

## Rules
See CLAUDE.md for detailed project constraints and architecture notes.
