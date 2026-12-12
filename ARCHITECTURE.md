# Chainwork · architecture

Inspected [5355be75c2](https://github.com/Cavanshirpro/Chainwork/commit/5355be75c27986e1ac4373bc132a472637102eba) on main. Read [agent rules](AGENTS.md) before editing. Use the IDs in the [roadmap](ROADMAP.md#verification-plan) to select the relevant section.

## System boundary

The React board uses a curated puzzle set and rule functions. Browser storage separates daily progress from practice. Localization affects words, hints and presentation.

**Local references** — [RELEASES.md](RELEASES.md).

**Verification entry point** — Run bun run lint, node --import tsx --test src/game/rules.test.ts src/game/i18n.test.ts and bun run build.

Each section identifies the implementation or distribution surface and the behavior to preserve. The two checks are acceptance criteria. They do not certify the baseline.

## 1. Chain validity

[src/game/rules.ts](src/game/rules.ts) · [src/game/rules.test.ts](src/game/rules.test.ts)

A valid solution has four intermediate words and one changed letter per step. Alternative chains can be valid.

### 1.1 Baseline

Validate a known alternate chain against its endpoints.

### 1.2 Boundary case

Reject a two-letter jump even when both words exist in the dictionary.

## 2. Daily history

[src/game/storage.ts](src/game/storage.ts) · [src/App.tsx](src/App.tsx)

Daily attempts feed the activity heatmap. Practice must leave daily records untouched.

### 2.1 Baseline

Complete a daily puzzle and compare the heatmap after reload.

### 2.2 Boundary case

Play practice across a day boundary and check no daily win is credited.

## 3. Language layout

[src/i18n](src/i18n) · [src/game/i18n.test.ts](src/game/i18n.test.ts)

Arabic interface direction and word-tile direction differ. Shared output must conceal the answer.

### 3.1 Baseline

Check localized hints and tile ordering in the Arabic interface.

### 3.2 Boundary case

Share an alternate solution and verify neither the answer nor intermediate words appear.
