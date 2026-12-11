# Uplink CSS Studio for Bricks

Uplink CSS Studio is a code-first CSS workspace inside the Bricks builder. It edits Bricks' native Custom CSS field through the bi-directional CSS Sync service. It adds completion, recipes, query helpers, outline navigation, formatting, visual value tools, and a resizable editor.

Version 1.3 adds root-aware pixel-to-rem expansion. Type an abbreviation such as `tr80` in a CSS declaration and press Tab; CSS Studio reads the rendered Bricks HTML font size and inserts `5rem` for a `100%` root or `8rem` for a `62.5%` root.

The `tr` shortcut also works in media and container query thresholds, including nested queries and range syntax. For example, `@media (width >= tr800)` becomes `@media (width >= 50rem)` with a 16px browser initial font size. Media thresholds use that initial size as required by CSS; declarations inside the query still use the rendered HTML root font size.

Right-click a numeric length to open **Convert units**. Computable equivalents are labelled **converted**; replacements without a known basis are labelled **unit swap**. Select an option to replace only that value. The menu also works with numeric scrubbing disabled; Enter or Shift+F10 on a focused numeric token opens it from the keyboard.

Version 1.1 adds a constrained HTML view for the selected element. Its lightweight HTML code editor includes syntax highlighting, line numbers, matching tags, context-aware tag and attribute completion, and single-root Emmet-style Tab expansion. It can update supported tags, simple text, IDs, attributes including inline styles, links, image fields, and Bricks global classes while leaving nested structure and builder-only settings under Bricks' control. Opening and closing tags are linked for one-step renaming. Adding text to an empty Block converts it in place to Basic Text and preserves the existing element data. The CSS breadcrumbs can also switch directly between element CSS and every assigned global class.

[Product page and full introduction](https://plugins.uplink.press/project/css-studio-for-bricks/)

**Follow canvas width** controls query insertion: query icons use the current canvas width when enabled, or registered Bricks breakpoint choices when disabled. Visual tools and declaration shortcuts always edit the rule containing the cursor. A cursor outside a query never sends edits into it. The header shows the editing scope. CSS synchronization keeps root declarations in the base control settings regardless of the preview breakpoint.

CSS Studio does not edit Bricks' breakpoint-specific style-control values. It keeps responsive behavior in the Custom CSS stylesheet through `@media` and `@container` rules. Its query tools use registered Bricks breakpoint widths to help author those rules. The breakpoint label in the header reports builder context only.

Right-click a loop-capable element in the Structure panel and choose **Enable query loop** to turn on its native Bricks loop and open query settings. Existing loops offer **Edit query loop** and **Remove query loop**. Removing a loop switches off the native loop toggle and preserves its query settings. The **Query loop shortcut** preference is enabled by default and saved in this browser. The shortcut uses native Bricks controls and supports undo/redo.

## Requirements

- WordPress 7.0 or newer
- PHP 8.3 or newer
- Bricks 2.4 or newer
- "Bi-directional sync between Custom CSS and style controls" enabled in Bricks settings for the CSS Studio workspace

Under **Bricks → CSS Studio**, enable **Enhance the native Custom CSS editor** for formatting, bracket matching, and a larger editing area in **Style → CSS → Custom CSS**. This option works with CSS Sync off and requires Advanced Themer’s SuperPower CSS to be off.

ACSS is optional. If Advanced Themer is active, update it to version 3.5 or newer, which supports Bricks' bidirectional CSS sync, or disable its SuperPower CSS feature. Earlier versions must not run SuperPower CSS alongside CSS Studio.

## Data and privacy

CSS Studio does not send editor data off site. Element CSS stays in Bricks. Custom recipes are stored in the current WordPress user's metadata, and interface preferences are stored in that browser's local storage. Optional ACSS integration reads data from the locally installed ACSS plugin. WordPress periodically requests public release metadata from GitHub to check for plugin updates.

## Installation

Install the release ZIP in WordPress, activate the plugin, enable Bricks CSS Sync, and open a page in the Bricks builder. Select an element to open CSS Studio.

Starting with version 1.2.0, new releases appear in the normal WordPress Plugins screen. Updates are downloaded from the plugin's public GitHub Releases page. You can install them manually or use WordPress' per-plugin automatic-update setting.

The current release always has the same direct download URL: [Download the latest Uplink CSS Studio ZIP](https://github.com/stphnwlkr/uplink-css-studio/releases/latest/download/uplink-css-studio.zip).

## Development and licensing

The plugin is licensed under GPL-2.0-or-later. The bundled CSS property catalog includes data from `@vscode/web-custom-data` under the MIT license and draft entries from the W3C CSS Gaps Module Level 1. Plugin Update Checker is bundled under the MIT license. See `THIRD-PARTY-NOTICES.txt`.

The in-editor value tools were inspired in particular by Elliot Bear's Drypoint and Strange Tech's Etch Enhancements. Advanced Themer and Code2Bricks also influenced the broader in-builder workflow.

CSS Studio takes a different, code-first approach. It keeps Bricks Custom CSS as the source of truth instead of acting as an editor for Bricks' breakpoint-specific style values. It is an independent implementation and does not include or derive from the source code of the projects named above.

Media and container query shortcuts always nest inside the base `%root%` rule, even when the cursor is outside it or inside another query. If needed, CSS Studio creates the root wrapper. With **Follow canvas width** enabled, click the media or container query icon to insert a mobile-first query at the current canvas width. Shift-click opens the registered Bricks breakpoint choices. When disabled, both icons open those Bricks choices directly.
