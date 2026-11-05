# Contributing to Roam

Thanks for helping make Roam better.

## Ground rules

- Be kind. See the [Code of Conduct](CODE_OF_CONDUCT.md).
- Open an issue before large changes so we can agree on the approach.
- Keep pull requests small and focused on one thing.

## Development

```sh
bun install
bun run dev
```

Before opening a pull request:

```sh
bun run lint
bunx vitest run
bun run build
```

## Conventions

- Routes live in `src/routes` (TanStack file-based routing). Don't edit `src/routeTree.gen.ts`.
- Server-only code goes in `*.server.ts`; client-callable server logic uses `createServerFn` in `*.functions.ts`.
- Use the semantic colour tokens in `src/styles.css` — no hard-coded colours.
- Add a Vitest test next to any rule you change (limits, settle-up, code parsing).
- Never commit secrets or real people's names in sample data.

## Commit messages

Short, present tense: `Add remix limit message`, `Fix offline sync on reconnect`.

## Licence

Roam is released under the [MIT License](LICENSE). By opening a pull request you
agree your contribution is offered under the same licence.
