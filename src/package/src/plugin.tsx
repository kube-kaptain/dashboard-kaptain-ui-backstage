// SPDX-License-Identifier: MIT
// Copyright (c) 2025-2026 Kaptain contributors (Fred Cooke)
//
// The plugin for Backstage's frontend system: one page, at /dashboard-kaptain
// unless the app's config puts it elsewhere. The page has its own heading,
// so Backstage's is left off and the dashboard gets the whole space.

import { PageBlueprint, createFrontendPlugin, createRouteRef } from '@backstage/frontend-plugin-api';

export const rootRouteRef = createRouteRef();

const page = PageBlueprint.make({
  params: {
    path: '/dashboard-kaptain',
    title: 'Kaptain Dashboard',
    routeRef: rootRouteRef,
    noHeader: true,
    loader: () => import('./Page').then((module) => <module.DashboardKaptainPage />),
  },
});

export const dashboardKaptainPlugin = createFrontendPlugin({
  pluginId: 'dashboard-kaptain',
  extensions: [page],
  routes: { root: rootRouteRef },
});
