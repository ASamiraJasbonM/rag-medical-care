# White Screen Issue - Frontend Not Rendering

## Symptom

When running `npm run dev` inside the `frontend/` folder, the browser opens to a blank white page. The tab title and favicon (hospital icon 🏥) render correctly, but no UI content appears on the screen.

## Root Cause

**Missing `vite.config.js`** — The project has `@vitejs/plugin-react` listed as a devDependency but never configures it. Without this plugin, Vite uses esbuild's **classic JSX runtime** by default, which compiles JSX into `React.createElement(...)` calls. This requires `React` to be explicitly imported in every file that uses JSX.

`App.jsx` (line 1) only uses named imports:

```js
import { useState, useRef, useEffect } from "react";
```

It does **not** import `React` as a default import. At runtime, this causes a `React is not defined` error when the component tries to render its JSX, which crashes the entire React tree before anything reaches the DOM.

## Secondary Issues

1. **Duplicate/ambiguous entry points** — There are two `main.jsx` files:
   - `frontend/main.jsx` (root level) — the one loaded by `index.html`
   - `frontend/src/main.jsx` — imports `../App.jsx` (reaches into parent dir); never used

2. **Flat file structure** — `App.jsx` sits at the root of `frontend/` instead of inside `src/`, making the `src/` directory incomplete and the structure confusing.

## How to Fix

### Option A — Add `vite.config.js` (Recommended)

Create `frontend/vite.config.js`:

```js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
})
```

This enables the **automatic JSX runtime** (`react/jsx-runtime`), which injects the necessary React imports at compile time. No `import React from "react"` needed in any component.

### Option B — Add the missing React import

Add `import React from "react"` at the top of `App.jsx`:

```js
import React from "react";
import { useState, useRef, useEffect } from "react";
```

This makes the classic runtime happy, but you lose hot-module replacement (HMR) benefits that the plugin provides.

### Option C — Both (most robust)

1. Create `vite.config.js` with the React plugin.
2. Clean up the file structure: move `App.jsx` into `src/`, update `src/main.jsx` to import `./App.jsx` (relative path), delete the root-level `main.jsx` and `App.jsx`, and update `index.html` to reference `/src/main.jsx`.

This gives you proper HMR, the automatic JSX runtime, and a conventional project layout.