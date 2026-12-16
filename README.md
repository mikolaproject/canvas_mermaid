# Canvas Mermaid Diagrams

Renders standardized, theme-independent Mermaid flowcharts and diagrams in a
Google Material Blueprint style for **Drupal Canvas** (Single Directory
Components) and standard Drupal text fields.

## Engineering Philosophy

Diagrams are technical blueprints, not decorative theme elements. If a diagram
inherits arbitrary active theme colors, fonts, or spacing, contrast and
readability can break across different themes.

**Canvas Mermaid Diagrams** enforces a clean, high-contrast Material Blueprint
default style independent of the active site theme, with optional fullscreen
zoom controls and zero jQuery dependencies. Advanced users may still override
CSS variables (`--cm-surface`, `--cm-accent`, `--cm-border`) at their own
discretion; support is guaranteed only for the default standard style.

## Features

- **Native Drupal Canvas Component (`canvas_mermaid:diagram`):** Drag-and-drop
  component with live visual preview, optional title, caption, and fullscreen
  zoom toggle.
- **Standard Field Formatter (`Mermaid Diagram`):** Works on `string_long`,
  `text_long`, and `text_with_summary` fields without requiring Drupal Canvas.
- **Local Library Priority + CDN Fallback:** Automatically loads
  `/libraries/mermaid/dist/mermaid.min.js` when installed locally on your
  server (via `composer.libraries.json` or manually), falling back to jsDelivr
  CDN when no local copy is present.
- **Fullscreen Zoom Modal:** Expands complex diagrams into a zoomable modal
  (`-20%` / `100%` / `+20%`) and restores exact `window.scrollY` on close.
- **Strict Security:** Initializes Mermaid with `securityLevel: 'strict'`.

## Requirements

- Drupal 10.3+, 11, or 12

## Installation

```bash
composer require drupal/canvas_mermaid
drush en canvas_mermaid
```

To host `mermaid.min.js` locally without external CDN requests, place the
compiled file at `web/libraries/mermaid/dist/mermaid.min.js` (or enable
`composer.libraries.json` via `wikimedia/composer-merge-plugin`) and clear
caches (`drush cr`).

## Usage

- **In Drupal Canvas:** Drag the **Mermaid Diagram** component from the
  *Diagrams* group onto your layout and enter Mermaid syntax.
- **On Content Types / Fields:** Go to **Manage display** for any long text
  field and select **Mermaid Diagram (Material Blueprint)** as the formatter.
