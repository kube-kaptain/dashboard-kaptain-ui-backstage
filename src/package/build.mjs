// SPDX-License-Identifier: MIT
// Copyright (c) 2025-2026 Kaptain contributors (Fred Cooke)
//
// build.mjs - Bundle the plugin into dist/.
//
// The plugin is one module. The dashboard's components and their stylesheet
// are inside it: they are this project's own and are published nowhere an
// app could install them from. React and Backstage's own packages are left
// out: the app brings those.
//
// The types are written separately, by tsc.

import { build } from 'esbuild';

await build({
  entryPoints: ['src/index.ts'],
  outfile: 'dist/index.js',
  bundle: true,
  format: 'esm',
  platform: 'browser',
  target: 'es2020',
  jsx: 'automatic',
  loader: { '.css': 'text' },
  external: ['react', 'react-dom', 'react/jsx-runtime', 'react-router-dom', '@backstage/*'],
  logLevel: 'info',
});
