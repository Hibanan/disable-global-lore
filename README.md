# Disable Global Lore

A SillyTavern extension that adds a per-character toggle to exclude global lorebooks (world info) from that character's prompt context.

## Motivation

SillyTavern's lorebook/world info system merges global entries into *every* character's context. When a character shouldn't be influenced by certain global lore — an amnesiac, a character from a different time period, or a setting-specific NPC — you need per-character control. This extension provides exactly that: a visual toggle in the character editor.

## Features

- **Per-character toggle** — one click per character, persisted to the character card.
- **Sits inline** in the Creator's Notes panel, next to the Styles button.
- **Works mid-session** — toggling applies on the next message.
- **No settings page clutter** — the toggle lives on the character, not in global settings.

## Installation

### Via SillyTavern's built-in extension indexer (recommended)

1. Open SillyTavern.
2. Go to **Extensions → Install Extension**.
3. Search for "Disable Global Lore".
4. Click **Install**.

### Manual

1. Clone or download this repo into `SillyTavern/public/extensions/third-party/disable-global-lore/`.
2. Restart SillyTavern.
3. Enable the extension in the extension panel.

## Usage

1. Open a character's editor panel.
2. In the **Creator's Notes** section, find the **No Global Lore** button.
3. Click it to toggle. The icon highlights when active.
4. When active, no global lorebook entries are injected into that character's prompt.

## Technical Details

The extension listens for `WORLDINFO_ENTRIES_LOADED` and clears `data.globalLore` when the active character has the toggle enabled. The toggle state is stored per-character via `writeExtensionField`, which keeps it in the character card's `data.extensions` object — survives exports and re-imports.

## License

AGPL-3.0