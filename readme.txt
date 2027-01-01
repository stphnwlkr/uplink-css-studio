=== Uplink CSS Studio for Bricks ===
Contributors: stphnwlkr
Tags: bricks, css, code editor, builder
Requires at least: 7.0
Tested up to: 7.2
Requires PHP: 8.3
Stable tag: 1.15.2
License: GPL-2.0-or-later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

A code-first CSS workspace inside Bricks with live sync, completion, visual value tools, recipes, and query helpers.

== Description ==

Uplink CSS Studio for Bricks adds an integrated CSS workspace to the Bricks builder. It keeps the native Bricks Custom CSS field as the source of truth while adding a larger editor, completion, recipes, design variables, visual value tools, and live canvas updates.

[View the CSS Studio project page](https://plugins.uplink.press/project/css-studio-for-bricks/)

Bricks 2.4 or newer is required. Enable Bricks' **Bi-directional sync between Custom CSS and style controls** setting to use the CSS Studio workspace. For the native editor enhancement, go to **Bricks > CSS Studio** and enable **Enhance the native Custom CSS editor**. The native enhancement works with CSS Sync off and requires Advanced Themer’s SuperPower CSS to be off.

**Compatibility note:** If Advanced Themer is active, update it to version 3.5 or newer, which supports Bricks' bidirectional CSS sync, or disable its **SuperPower CSS** feature. Earlier versions must not run SuperPower CSS alongside CSS Studio.

ACSS is optional. When it is active, CSS Studio can expose compatible ACSS variables and recipes. CSS Studio also includes a per-user recipe manager for sites without ACSS.

== Responsive CSS approach ==

CSS Studio is a code-first editor for the active Bricks Custom CSS field. It does not read or write Bricks' breakpoint-specific style-control values, and changing the active Bricks breakpoint does not open a separate CSS document.

With **Follow canvas width** enabled, query icons insert a mobile-first media or container query at the actual canvas width. Turn it off to use registered Bricks breakpoint choices, or Shift-click a query icon while enabled to access those choices.

Visual tools and declaration shortcuts always edit the rule containing the cursor. Outside a query, edits remain outside it even when its width condition matches the preview. Direct typing and selections also stay at the cursor. The header shows the editing scope. CSS synchronization keeps root declarations in base control settings regardless of the preview breakpoint. CSS Studio does not add a single-column grid template automatically.

For responsive styling, write `@media` and `@container` rules in the CSS itself. The query tools use the site's registered Bricks breakpoint widths to help create those rules. The breakpoint and state labels in the Studio header report the current builder context; they do not imply separate breakpoint storage.

This is intentionally different from tools built around Bricks' responsive style controls. CSS Studio is aimed at people who want to author and keep responsive behavior in CSS.

== Credits and inspiration ==

The in-editor value tools were inspired in particular by Elliot Bear's Drypoint and Strange Tech's Etch Enhancements. Advanced Themer and Code2Bricks also influenced the broader in-builder workflow.

Uplink CSS Studio is an independent implementation. It does not include or derive from those projects' source code. It is not affiliated with or endorsed by Bricks, Drypoint, Etch, Strange Tech, Advanced Themer, Code2Bricks, or ACSS.

== Features ==

* Choose All properties, Prefer logical properties, or Logical properties only for autocomplete, Tab shortcuts, and toolbar inserts. Logical modes use inline/block sizing, spacing, and offsets. The setting does not rewrite existing CSS or saved recipes, and any CSS can still be typed manually. All-side shorthands remain available: `b` + Tab inserts border, `i` inserts inset, `m` inserts margin, and `p` inserts padding, while `pb` and `pi` insert padding-block and padding-inline.
* Logical shortcuts use family + axis + edge: `pis`/`pie`/`pbs`/`pbe` for padding; `mis`/`mie`/`mbs`/`mbe` for margin; `iis`/`iie`/`ibs`/`ibe` for insets; and the same pattern with `b` for borders, `sm` for scroll-margin, or `sp` for scroll-padding. Omit the edge for both sides of an axis, such as `pi`, `mb`, or `ib`. Border shortcuts also accept `w`, `st`, or `c` for width, style, or color, such as `bisc`.
* Insert the built-in nested CSS Grid Stack recipe with `?grid-stack;` or from the recipe manager. Comments explain how to overlap direct children, align foreground content, and control layer order. Available with or without ACSS.

* ACSS color recipes follow the site's available color tokens, hiding disabled colors and their shades while preserving layout and custom recipes.

* Edit the selected element's CSS ID and plain CSS classes in the CSS target panel. View assigned global classes separately and click a class to edit its stylesheet. Plain CSS class edits do not create or rename reusable global classes.

* Clamp calculator beside the Style Manager button, with rem/px values, editable root size, viewport limits, and insertion at the CSS cursor or selection.
* Calculation previews use the browser to check resolved variable units. Invalid calculations show an explanation and are not applied by Tab; unresolved variables are reported as unverified.

* Optional browser-saved preference to hide the canvas element-actions toolbar.

* Edits the native Bricks custom CSS for the active element, global class, selector, state, or component variant.
* A selected-element HTML view can update supported tags, simple text content, IDs, reusable global classes, attributes (including inline styles), links, and image source or alt text without replacing the Bricks structure tree.
* The HTML view includes syntax highlighting, line numbers, matching tags, context-aware tag and attribute completion, and focused Emmet-style Tab expansion for one root element.
* Clicking an opening tag name selects it for linked renaming, so the closing tag updates as you type.
* Type `{` followed by a dynamic-tag name prefix to look up registered Bricks tags. Suggestions show the tag, label, and group and work in text and quoted attributes. Modifier suggestions are not included.
* Adding text or inline formatting to an empty Bricks Block or Div converts it in place to Basic Text while preserving its tag, ID, classes, attributes, position, and styling.
* Classes entered in the HTML view create or attach Bricks global classes; the raw CSS class input is left untouched.
* Dark CodeMirror workspace with soft line wrapping, formatting, search, comments, status, full-screen editing, and a searchable comment-based outline.
* Context-aware icon controls for flex, grid, alignment, states, colors, shadows, gradients, filters, and transforms.
* CSS-authored media and container query helpers based on registered Bricks breakpoint widths, including `<=`, `>=`, and between ranges.
* Clickable comparison operators in media and container queries flip between `<` and `>`, or between `<=` and `>=`.
* Per-declaration gutter checkboxes temporarily disable and restore individual CSS declarations.
* Optional horizontal numeric scrubbing, with a preference and Command/Control + Alt + X shortcut.
* Interactive angle, cubic-bezier easing with motion preview, multi-layer box-shadow/text-shadow, type-aware gradient, and color-alpha editors.
* Draggable value and tool panels with viewport constraints.
* Clickable `:hover`, `:focus`, `:focus-visible`, `:focus-within`, and `:active` selectors preview those states on the canvas.
* Native CSS nesting when states or queries are inserted inside an existing selector.
* Property and value completion from a bundled standards catalog, including modern and draft CSS properties.
* Bricks and ACSS variable discovery, relevant value suggestions, abbreviations such as `fs` and `tt`, and Tab completion.
* Root-aware `tr` conversion: type a pixel value such as `tr80` and press Tab to insert the equivalent rem value using the rendered Bricks HTML font size.
* CSS math completion that expands custom properties and wraps arithmetic expressions in `calc(...)`.
* `%root%` targeting plus Bricks global-class and element-ID assignment from the editor.
* Native editing of site-wide HTML selectors in the applicable Theme Style > Stylesheet, clickable HTML badges for matching active Theme Styles, plus a native Style Manager shortcut.
* ACSS recipe discovery and a per-user recipe manager with names, shortcuts, categories, search, editing, and `@shortcut;` expansion.
* Live Bricks structure breadcrumbs that navigate to ancestors, mark elements containing custom CSS, and switch between element CSS and every assigned global class.
* Automatic native element labels for changed HTML tags, while preserving labels entered by the user.
* Immediate two-way updates through Bricks' native CSS Sync service, with revert and remembered panel state.
* Optional open-on-selection and left/right canvas width handles, both enabled by default.
* Bricks' CSS group promoted to the top of the Style panel without replacing Bricks' native editor theme.
* GitHub Release update discovery through the normal WordPress Plugins screen, with optional WordPress-managed automatic updates.

== Keyboard shortcuts ==

* Command + Option + G on macOS or Control + Alt + G elsewhere: Open CSS Target and focus the global class name. Works from the canvas and editor, including when CSS Studio is closed or minimized.

* Command/Control + Shift + C: Toggle CSS Studio.
* Command/Control + Shift + O: Toggle the stylesheet outline.
* Command/Control + Alt + X: Toggle numeric scrubbing.
* Command/Control + /: Toggle comment.
* Command + ] on macOS or Control + ] elsewhere: Apply HTML changes to the current builder session. Save the Bricks page to persist them.
* Control + Space in the HTML editor: Show HTML tag, attribute, or Bricks dynamic-data completion for the current cursor position.
* Tab after a supported single-root HTML abbreviation such as `p.lead`, `a.button[href=/contact]`, or `span.label{New}`: Expand the abbreviation and place the caret in the element.
* Tab after a property abbreviation or partial property name: Complete the property and insert `: ;`, leaving the caret between the colon and semicolon.
* Arithmetic declaration values show a calculation preview beside the cursor. Tab applies the preview, expands bare custom properties, and preserves an existing semicolon. Escape dismisses the preview.
* Tab after `tr` plus a pixel number, such as `tr80`: Convert it to rem using the rendered Bricks HTML font size (`5rem` at `100%`, `8rem` at `62.5%`).
* Type `?recipe-shortcut;`: Insert the matching ACSS or user recipe at the cursor.
* Tab after an exact ACSS or user-recipe shortcut: Insert the recipe at the cursor.
* `R` + Tab in an otherwise empty editor: Insert `%root%`.
* `r` + Tab in an otherwise empty editor: Insert a `%root%` rule and place the caret inside it.
* Escape: Close the active Studio panel; when no panel is open, close CSS Studio.

== Typical workflow ==

1. Select an element in the Bricks canvas or Structure panel. CSS Studio opens automatically unless that preference is disabled.
2. Assign a global class or ID from Studio when needed. New classes receive a `%root%` rule with the caret inside it.
3. For a site-wide HTML tag such as `address` or `dl`, open the target panel and enter the tag. CSS Studio switches to the applicable site-wide Theme Style stylesheet and creates the rule when needed.
4. Write CSS, use the toolbar, or type `?recipe-shortcut;`. Changes update Bricks and the canvas while you type.
5. Press Tab after an expression such as `--space-s * 2` to produce `calc(var(--space-s) * 2)`.
6. Add media or container queries from registered breakpoints, then save the Bricks page normally.

The HTML tab is intentionally a constrained view of the selected Bricks element. Existing child elements remain in the Structure panel and cannot be created, deleted, or reordered from the HTML tab. Bricks-only settings that are not represented in the markup are preserved.

== Requirements ==

* WordPress 7.0 or newer.
* PHP 8.3 or newer.
* Bricks 2.4 or newer.
* In **Bricks > Settings > Builder**, enable **Bi-directional sync between Custom CSS and style controls**.

The CSS Studio workspace loads when the Bricks version and CSS Sync requirements are met. Administrators receive a setup notice when either requirement is missing. The optional native editor enhancement has no CSS Sync requirement.

== Data and privacy ==

CSS Studio does not send editor data off site. Element CSS stays in Bricks. Custom recipes are stored in the current WordPress user's metadata, and interface preferences are stored in that browser's local storage. Optional ACSS integration reads data from the locally installed ACSS plugin. WordPress periodically requests public release metadata from GitHub to check for plugin updates.

== Installation ==

1. Upload the `uplink-css-studio` folder to `/wp-content/plugins/`, or install the release ZIP from **Plugins > Add New > Upload Plugin**.
2. Activate **Uplink CSS Studio for Bricks**.
3. Confirm that Bricks 2.4 or newer is active.
4. Go to **Bricks > Settings > Builder**, enable **Bi-directional sync between Custom CSS and style controls**, and save the settings.
5. If Advanced Themer is active, update it to version 3.5 or newer or disable **SuperPower CSS**. Other Advanced Themer features can remain enabled.
6. Open a page in Bricks and select an element to start using CSS Studio.

Future releases are announced through the normal WordPress Plugins screen. WordPress remains in control of whether an available update is installed manually or through its per-plugin auto-update setting.

== Frequently Asked Questions ==

= Does CSS Studio replace Bricks' CSS storage? =

No. CSS Studio edits the native Bricks Custom CSS value and relies on Bricks' own bi-directional CSS sync.

= Does CSS Studio edit Bricks' breakpoint-specific style values? =

No. CSS Studio edits one Custom CSS stylesheet for the active target. Use its media and container query tools to write responsive rules in that stylesheet. The breakpoint label in the header is context only.

= Can I keep Advanced Themer active? =

Yes. Advanced Themer 3.5 or newer supports Bricks' bidirectional CSS sync and can remain active with SuperPower CSS enabled. With an earlier version, disable SuperPower CSS so that only one enhanced CSS editing layer controls the Bricks CSS sync workflow. Other Advanced Themer features may remain active.

= Is ACSS required? =

No. ACSS integration is optional. CSS Studio includes its own per-user recipe editor and works with native Bricks variables and palettes.

= Where is my data stored? =

Element CSS remains in Bricks. Custom recipes are stored in the current WordPress user's metadata, and interface preferences are stored locally in the browser. CSS Studio does not send site or editor data to an external service. WordPress periodically checks the plugin's public update metadata for updates.

The `tr` + Tab shortcut works in media and container query thresholds as well as declarations inside their bodies. Media-query thresholds use the browser's initial font size; declaration values and container-query thresholds use the rendered HTML root font size. With a 16px initial size, `@media (width >= tr800)` expands to `@media (width >= 50rem)`.

Right-click a numeric CSS length to open Convert units. Converted options preserve the length at the current canvas size. Unit swap options keep the number and change only its unit. Selecting an option changes only that token; Escape dismisses the menu. This works with numeric scrubbing disabled. On a focused numeric token, Enter or Shift+F10 also opens the menu.

== Changelog ==

= 1.15.2 =
Control Structure context menu shortcuts with one preference.
* Use the Structure context menu shortcuts switch to show or hide Add Interaction, Add Condition, and query loop actions together.
* Carry over the saved query loop shortcut preference when upgrading.

= 1.15.1 =
Make Structure menu shortcuts independent of CSS Sync.
* Use Add Interaction, Add Condition, and the query loop shortcuts with Bricks CSS Sync off.
* Manage the query loop shortcut and optional flyouts under Bricks → CSS Studio using the same browser preferences as the workspace.

= 1.15.0 =
Add Structure context menu shortcuts and optional flyouts.
* Add an interaction or condition directly from the Structure context menu using the matching Bricks icon.
* Enable Structure context menu flyouts in CSS Studio Preferences to group commands under Styling, Structure, and Element actions. Flyouts are off by default.
* Group available Advanced Themer styling commands when the plugin is active, and show a loop icon beside Enable query loop.

= 1.14.3 =
Refresh CSS property autocomplete.
* Add 78 CSS property names using current Chromium and Safari compatibility data.
* Suggest text-underline-offset when typing text-de or the full text-decoration-offset spelling.

= 1.14.2 =
Show enabled features and confirm settings saves.
* Show an Enabled badge beside each active feature under Bricks → CSS Studio.
* Display WordPress’s Settings saved confirmation after saving changes.

= 1.14.1 =
Refine native CSS autocomplete and clarify CSS Studio setup.
* Style native Bricks CSS suggestions with clearer spacing, a high-contrast selection, and a thin dark scrollbar.
* Prevent the native editor enhancement from loading when Advanced Themer’s SuperPower CSS is enabled.
* Separate full workspace requirements from the native editor setting. When CSS Sync is off, link directly to its checkbox in Bricks Settings.

= 1.14.0 =
Enhance the native Bricks Custom CSS editor.
* Enable the native editor enhancement under Bricks → CSS Studio. It works with bi-directional CSS Sync off and without Advanced Themer.
* Format CSS directly in the native editor as one undoable edit. The enhancement also adds bracket matching and a taller editing area with more line spacing.

= 1.13.0 =
Manage global class assignments from the CSS target panel.
* Remove a global class from the selected element using the × inside its class chip. Bricks updates the assignment and keeps the reusable class.
* Keep the CSS target panel open after assigning a class. Dismiss it with the close button, Escape, or a click outside the panel.
* Keep assigned class labels and removal controls readable on hover.

= 1.12.2 =
Fixed assigned class names in the CSS target popup.

* Size assigned global class buttons to their text and wrap long names without overlapping other fields.

= 1.12.1 =
Fixed synchronization during rapid CSS and style-control edits.

* Keep CSS Studio, Bricks inputs, and the canvas synchronized when quickly switching between CSS and style controls.

= 1.12.0 =
Added logical property preferences, logical CSS shortcuts, and a Grid Stack recipe.

* Choose All properties, Prefer logical properties, or Logical properties only for autocomplete, Tab shortcuts, and toolbar inserts. Preserve existing CSS and all-side shorthands.
* Add compact inline/block and start/end shortcuts for padding, margin, insets, borders, scroll-margin, and scroll-padding, plus b for border and i for inset.
* Add a built-in Grid Stack recipe with nested CSS and comments explaining child overlap, alignment, and layer order. Available with or without ACSS.
* Keep CSS properties and exact shortcuts ahead of matching recipes. Use the question-mark trigger to access recipes without interfering with property suggestions.

= 1.11.3 =
Fixed synchronization between Custom CSS and Bricks style controls.

* Restore CSS-to-input synchronization in Bricks 2.5 beta while retaining compatibility with Bricks 2.4.
* Keep CSS and style controls synchronized for elements with a custom CSS ID.

= 1.11.2 =
Fixed canvas overlap when Bricks refreshes the preview classes.

* Keep the bottom of the canvas reachable while CSS Studio is open or minimized.

= 1.11.1 =
Fixed canvas content being hidden beneath the CSS editor.

* Keep the canvas iframe within the space above the editor so bottom content remains reachable with element actions visible, including when the editor is minimized.

= 1.11.0 =
* Add Structure context menu actions to enable a query loop and open its settings, edit an existing loop, or remove a loop while preserving its query settings.
* Add a default-on Query loop shortcut preference.
* Arrange Preferences in two columns, with a single column on narrow screens.

= 1.10.1 =
* Follow ACSS's question-mark recipe trigger: type `?recipe;`, use `?` autocomplete, or expand `?recipe` with Tab. Reserve `@` for CSS at-rules.
* Hide ACSS color recipes whose required color tokens are unavailable on the site. Preserve layout recipes, user recipes, and available color shades.
* Read generated ACSS token availability when supported, with a fallback to the active variable catalogue on older installations.
* Keep recipe expansion out of comments, strings, and selections. Add 17 recipe compatibility and trigger regression checks.

= 1.10.0 =
* Add editable element CSS classes and CSS ID to the target panel, with save buttons, Enter to apply, and Escape to discard a field draft.
* Show global class assignment first, with assigned classes listed separately. Click an assigned class to edit its stylesheet.
* Group element fields under Element CSS & ID and move the target button first after the CSS/HTML tabs.
* Preserve plain class names and dynamic tag syntax without creating or renaming global classes. Allow clearing classes and ID without changing authored CSS.
* Keep field drafts during refreshes, refresh native changes, and reset fields on element changes. Add nine target-panel regression checks.

= 1.9.2 =
* Add the missing space-between, space-around, and cross-axis stretch alignment controls.
* Use solid-bar alignment icons with guide lines that follow the flex direction.
* Keep toolbar options in sync with CSS, Bricks, and class layouts, including display changes that do not resize the element. Show grid templates only for grid, and spacing alignment only for flex.
* Preserve the enclosing selector layout in nested queries without inheriting display from parent selectors. Add eight contextual toolbar regression checks.

= 1.9.1 =
* Fix autocomplete suggestion contrast in the Bricks light editor, including when Advanced Themer is active. Keep suggestion and selection colors readable in both editor themes.

= 1.9.0 =

* Add a right-click unit conversion menu for numeric CSS lengths, including media and container query thresholds. Distinguish calculated conversions from unit-only swaps.
* Expand tr + Tab in query thresholds, including nested queries, ranges, and multiline media conditions. Media thresholds use the browser's initial font size; declarations keep the rendered HTML root basis.
* Keep contextual conversion available when numeric scrubbing is disabled, and use the text cursor instead of the scrubber pointer.
* Add keyboard access, cancellation, and stale-value protection for contextual conversion.
* Add rem and conversion regression checks to release validation.

= 1.8.2 =

* Fix root CSS being moved into breakpoint control values when resizing the canvas. Keep root synchronization tied to base controls without changing the preview breakpoint.
* Keep visual tools and declaration shortcuts in the cursor's rule. A matching query no longer receives edits when the cursor is outside it.
* Keep Follow canvas width for inserting nested queries at the current canvas width, with Bricks breakpoint choices when disabled.
* Add regression coverage for breakpoint-independent synchronization and cursor-based query editing.

= 1.8.1 =

* Fix base styles being reset during viewport resizing or routine editor refreshes by preserving native alignment settings.
* Preserve grid, variable gaps, and nested responsive queries while keeping intentional native-control edits and CSS deletions synchronized.
* Add regression checks for passive refreshes, including pending editor writes.

= 1.8.0 =

Thanks to Mario Peischl for the reminder to include this.

* Insert mobile-first media and container queries at the current canvas width, nested inside the base root rule.
* Add Follow canvas width preferences. Disable it to restore registered Bricks breakpoint choices; Shift-click keeps those choices available while enabled.
* Route visual tools and declaration shortcuts to the last matching width query. Match container queries against the selected element's eligible ancestor container.
* Show the visual editing scope in the header and preserve cursor-based typing, selections, and child or pseudo selectors.

= 1.7.7 =

* Keep the canvas scrollable above the CSS panel at every zoom level, including after resizing, minimizing, or restoring the editor.
* Respect Bricks preview and full-screen modes when reserving canvas space.

= 1.7.6 =

* Restore bidirectional CSS synchronization in Bricks 2.4.3 by finding the sync engine when editor components match the same method names.

= 1.7.5 =

* Swap root shortcuts: lowercase r + Tab inserts the empty rule; uppercase R + Tab inserts only the selector.
* Restore CSS-to-control synchronization across Bricks builds with different internal module IDs.
* Clear native style settings when CSS is removed while the sync engine is starting.
* Refresh native input controls on every sync update, including rapid consecutive edits.

= 1.7.4 =

* Remove incompatible flex and grid container declarations when changing display presets.
* Sync complete layout edits immediately without competing native control events.
* Preserve display when editing grid templates, including compact CSS and declarations without a final semicolon.
* Handle repeated declarations and preserve nested rule scope when updating layout styles.

= 1.7.3 =

* Remove generated align-items: initial declarations after nested CSS blocks.
* Preserve other alignment values, comments, strings, and explicit !important declarations.

= 1.7.2 =

* Keep nested flex/grid toolbar edits from changing the parent element’s native Bricks controls.
* Scope layout declarations to nested media, container, and other conditional blocks.
* Avoid using the parent’s computed layout for nested selectors.

= 1.7.1 =

* Fetch update information from a public JSON file instead of GitHub API endpoints, avoiding API rate-limit failures.
* Continue installing the official release ZIP and checking versions through WordPress.

= 1.7.0 =

* Added a clamp calculator beside Style Manager with rem/px controls and insertion at the CSS cursor or selection.
* Detect the maximum viewport from ACSS content width or the active Bricks Theme Style container width, with editable values and compact inputs.
* Added calculation previews showing the result before pressing Tab to wrap arithmetic in calc().
* Flatten nested calc() expressions while preserving arithmetic precedence.
* Validate calculation units with the browser CSS engine and prevent Tab from applying confirmed invalid calculations.
* Set header spacing to 8px and header buttons to 32px, including their flex sizing.

= 1.6.0 =

* Added Command + Option + G on macOS and Control + Alt + G on Windows/Linux to open CSS Target with the global class field focused.
* Open or restore CSS Studio as needed, support the canvas and editor, and preserve an existing class-name draft when refocusing.
* Added the shortcut to the target-button tooltip and accessibility metadata.

= 1.5.2 =

* Added a browser-saved preference to hide the blue canvas element-actions toolbar.
* Apply visibility changes immediately and preserve the preference when the canvas reloads.

= 1.5.1 =

* Fixed canvas alignment after enabling and then disabling Bricks Scale.
* Keep resize handles from updating the disabled scale control and constrain the unscaled canvas to the available preview width.

= 1.5.0 =

* Added dynamic-data autocomplete in the HTML editor using the site’s registered Bricks tags, including third-party providers.
* Filter suggestions by tag-name prefix after an opening brace, in text and quoted attributes.
* Insert complete tags with Enter or Tab while preserving an existing closing brace.

= 1.4.0 =

* Convert an empty Bricks Div to Basic Text when text or inline formatting is added in the HTML editor, including Divs using a paragraph tag.
* Preserve the element tag, ID, classes, attributes, position, and styling during conversion.
* Keep elements with Bricks children managed in the Structure panel.

= 1.3.1 =

* Updated the Has me, container query, and media query icons and placed them immediately after the selector target.
* Made the middle toolbar scroll horizontally while keeping the CSS/HTML tabs and search, comment, and format controls fixed.

= 1.3.0 =

* Added root-aware `tr` Tab expansion for converting pixel numbers to rem from the rendered Bricks HTML font size.

= 1.2.0 =

* Added update discovery and optional WordPress-managed automatic updates from verified Uplink CSS Studio GitHub release packages.

= 1.1.3 =

* Updated Advanced Themer compatibility guidance for version 3.5 and its bidirectional CSS sync support.
* Disabled Grammarly and browser writing assistance inside the CSS and HTML code editors.

= 1.1.2 =

* Kept CSS Studio and its viewport resize handles below Bricks full-screen managers while retaining their position above ordinary builder controls.

= 1.1.1 =

* Restored space-aware placement for anchored tool panels so they open above or below based on available room.
* Kept constrained panels within the viewport with internal scrolling when neither side can show the full panel.
* Corrected popup stacking so Bricks controls and CSS Studio viewport resize handles no longer appear over tool panels.

= 1.1.0 =

* Added a bidirectional selected-element HTML view for supported tag, text, ID, global-class, attribute (including inline-style), link, and image changes.
* Added linked opening and closing tag renaming in the HTML editor.
* Added HTML syntax highlighting, line numbers, matching tags, contextual completion, and focused Emmet-style Tab expansion.
* Added in-place conversion from an empty Block to Basic Text when editable inner content is added.
* Added Command/Control + ] as the HTML apply shortcut.
* Added state-aware Reset draft and Apply to builder actions. Both enable only when the HTML draft differs from the current builder element, and applied changes still require a Bricks page save.
* Added direct switching between element CSS and assigned global classes in the CSS breadcrumbs.
* Classes typed in the HTML view create or attach Bricks global styling classes instead of writing to the raw class input.
* Protected Bricks child structure and builder-only settings, with validation for unsafe or unsupported markup.

= 1.0.0 =

* Initial public release.
* Native two-way editing of Bricks Custom CSS for elements, global classes, selectors, pseudo-states, and component variants.
* Docked and full-screen CodeMirror workspace with formatting, search, comments, outline navigation, declaration toggles, and optional numeric scrubbing.
* Context-aware flex, grid, alignment, state, color, shadow, gradient, easing, media-query, and container-query tools.
* Interactive color variables, color picker, angle dial, cubic-bezier editor, multi-layer shadows, and type-aware gradient controls.
* Property-aware completion, CSS math expansion, query-block completion, Bricks and ACSS variables, ACSS recipes, and per-user custom recipes.
* Global class and element ID assignment, native Theme Style stylesheet editing and clickable active-style indicators for global HTML selectors, a Bricks Style Manager shortcut, and Bricks structure breadcrumbs.
* Automatic native element labels for changed HTML tags without overwriting user-defined element names.
* Draggable tool panels, horizontally scrollable compact-screen controls, optional first-applied-class selection, optional canvas resize handles, remembered preferences, and live canvas updates.
* Protection against the empty `align-items: initial` declaration produced by Bricks CSS Sync.

Media and container query shortcuts always nest inside the base `%root%` rule, even when the cursor is outside it or inside another query. If needed, CSS Studio creates the root wrapper. With **Follow canvas width** enabled, click the media or container query icon to insert a mobile-first query at the current canvas width. Shift-click opens the registered Bricks breakpoint choices. When disabled, both icons open those Bricks choices directly.
