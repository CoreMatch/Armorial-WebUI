<div align="center">
  <h1>ha-ui</h1>
  <p><strong>A shared dark language for Armorial desktop tools.</strong></p>
  <p><a href="./README.zh-CN.md">简体中文</a></p>
</div>

ha-ui is a source-level design system for developers building MatchCoreArena-Client, SamuelClient, and Cupbearer WebUI. It keeps dense operator and player interfaces consistent without making each client rebuild the same foundations.

## Why ha-ui

- **Tokens with a contract.** Tailwind v4 tokens and stable `--ha-*` names keep visual decisions aligned.
- **Interaction primitives.** Radix-based components provide reusable controls, panels, tables, and dialogs.
- **Consistent iconography.** Lucide wrappers standardize sizing and stroke behavior across clients.
- **Graphics included.** Bundled SVG `Asset` and `patternStyle` APIs cover common illustrations and repeating patterns.

## Learn more

- [ha-ui on GitHub](https://github.com/CoreMatch/ha-ui) — canonical source repository
- [Design tokens](src/styles/tokens.css) — colors, spacing, type, and motion
- [Component primitives](src/components/) — shared interaction building blocks
- [Bundled SVG assets](src/assets/svg/) — illustrations and patterns

## Boundary

This is a private, source-consumed package, not a published npm theme, general-purpose theming system, or accessibility certification.

## License

No license is declared in this repository.
