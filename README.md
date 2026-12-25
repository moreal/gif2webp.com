[gif2webp.com](https://gif2webp.com)
====================================

gif2webp.com is a simple webapp to convert GIF to WebP easily in user's browser without sending file to server.

![screenshot](docs/resources/screenshot.png)

## Build

First, you have to install dependencies:

```
yarn
```

Or with following options:

```
yarn install --immutable
```

------

Build `@gif2webp/image-converter` first with following command:

```
yarn workspace @gif2webp/image-converter build
```

Run `yarn dev` command in `packages/frontend` or run following command:

```
yarn workspace @gif2webp/frontend dev
```

## Storybook

To view and test UI components in isolation:

```bash
# Run Storybook development server
yarn workspace @gif2webp/frontend storybook

# Build Storybook for production
yarn workspace @gif2webp/frontend build-storybook
```

Storybook will be available at http://localhost:6006

## Visual regression tests

Playwright compares the built Storybook and the built app with the baselines in
`packages/frontend/visual/baselines`, and also checks how the app behaves:

```bash
# Build @gif2webp/image-converter first (see above), then once per machine:
yarn workspace @gif2webp/frontend playwright install chromium

yarn workspace @gif2webp/frontend test:visual

# After an intended change in appearance
yarn workspace @gif2webp/frontend test:visual:update
```

The baselines were captured on Linux. Web fonts come from npm, but buttons and
emoji use system fonts, so another machine may need its own baselines.
