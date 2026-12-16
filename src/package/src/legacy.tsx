// SPDX-License-Identifier: MIT
// Copyright (c) 2025-2026 Kaptain contributors (Fred Cooke)
//
// The same page for a Backstage app still on the earlier frontend system,
// where the app lists its routes itself:
//
//   <Route path="/dashboard-kaptain" element={<DashboardKaptainLegacyPage />} />

import { createPlugin, createRoutableExtension, createRouteRef } from '@backstage/core-plugin-api';

export const legacyRootRouteRef = createRouteRef({ id: 'dashboard-kaptain' });

export const dashboardKaptainLegacyPlugin = createPlugin({
  id: 'dashboard-kaptain',
  routes: { root: legacyRootRouteRef },
});

export const DashboardKaptainLegacyPage = dashboardKaptainLegacyPlugin.provide(
  createRoutableExtension({
    name: 'DashboardKaptainPage',
    component: () => import('./Page').then((module) => module.DashboardKaptainPage),
    mountPoint: legacyRootRouteRef,
  }),
);
